// Run: npm i --no-save playwright && npx playwright install chromium && node test/components.e2e.mjs
// Screenshots land in test/shots (ignored).
// E2E check of clear-ui components.html: contrast, active rows, control outlines, 200% text, touch, contrast modes.
const { chromium, devices } = await import(process.env.PLAYWRIGHT ?? 'playwright');
import { mkdirSync } from 'node:fs';
const page_url = new URL('../skills/clear-ui/assets/components.html', import.meta.url).href;
const outDir = process.argv[2] ?? 'test/shots'; mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
let failures = 0;
const fail = (m) => { failures++; console.log('FAIL', m); };

// Runs in the page: contrast helpers.
const helpers = () => {
  const parse = (c) => {
    let m = c.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
    m = c.match(/color\(srgb ([^)]+)\)/); if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; } // color-mix() results
    return null;
  };
  const over = (f, b) => [0,1,2].map(i => f[i]*f[3] + b[i]*(1-f[3])).concat(1);
  const L = (c) => { const [r,g,b] = c.slice(0,3).map(v => { v /= 255; return v <= 0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4; }); return 0.2126*r + 0.7152*g + 0.0722*b; };
  const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
  const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] === 1) break; } } let bg = [255,255,255,1]; if (layers.length && layers[layers.length-1][3] === 1) bg = layers.pop(); for (const l of layers.reverse()) bg = over(l, bg); return bg; };
  window.__h = { parse, over, cr, bgOf };
};

async function textContrast(page, label) {
  const bad = await page.evaluate(() => {
    const { parse, over, cr, bgOf } = window.__h; const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (!n.textContent.trim()) continue; const el = n.parentElement; const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || el.closest('[disabled],.tooltip-demo') || !el.getClientRects().length) continue;
      let fg = parse(cs.color); const bg = bgOf(el); fg = over([...fg.slice(0,3), fg[3] * Number(cs.opacity)], bg);
      const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700; const need = (size >= 24 || (bold && size >= 18.66)) ? 3 : 4.5;
      const r = cr(fg, bg); if (r < need) out.push(`${r.toFixed(2)} "${n.textContent.trim().slice(0,30)}" <${el.className || el.tagName}>`);
    }
    return out;
  });
  bad.forEach(b => fail(`${label} text ${b}`));
}

async function stateContrast(page, label) {
  const res = await page.evaluate(() => {
    const { parse, over, cr, bgOf } = window.__h; const out = {};
    const rowVsMenu = (sel) => { const el = document.querySelector(sel); return cr(bgOf(el), bgOf(el.parentElement.closest('.menu,.command'))); };
    out.menuActive = rowVsMenu('.menu-item[data-active]');
    out.commandActive = rowVsMenu('.command-item[aria-selected="true"]');
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'checkbox'; document.querySelector('.content').append(cb);
    { const bg = bgOf(cb.parentElement); out.checkboxOutline = cr(over(parse(getComputedStyle(cb).borderTopColor), bg), bg); }
    const sw = document.createElement('input'); sw.type = 'checkbox'; sw.className = 'switch'; document.querySelector('.content').append(sw);
    out.switchOffTrack = cr(bgOf(sw), bgOf(sw.parentElement));
    const seg = document.querySelector('.segmented button[aria-pressed="true"]'); const ring = getComputedStyle(seg).boxShadow.match(/(rgba?\([^)]+\)|color\([^)]+\))/)[0];
    { const track = bgOf(seg.parentElement); out.segmentRing = cr(over(parse(ring), track), track); }
    cb.indeterminate = true; out.indeterminateDiffers = getComputedStyle(cb).backgroundColor !== getComputedStyle(sw).backgroundColor ? 99 : 0; // dash on ink, not empty
    cb.remove(); sw.remove();
    return out;
  });
  for (const [k, v] of Object.entries(res)) { console.log(`${label} ${k} ${v.toFixed(2)}`); if (v < 3) fail(`${label} ${k} ${v.toFixed(2)} < 3`); }
}

async function clipping(page, label) {
  const bad = await page.evaluate(() => [...document.querySelectorAll('.btn,.menu-item,.nav-item,.tab,.badge,.kbd,.command-item,.input,.select,.segmented button,.topbar,.avatar,.toast,.tooltip,.command-group,.command-input,.tabbar-item')]
    .filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
    .filter(e => { // text box past the element's box = clipped or overlapping; scrollWidth would count hit-area pseudo-elements
      if (e.scrollHeight > e.clientHeight + 1) return true;
      if (e.matches('.command-input,.input')) return false;
      const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(), b = e.getBoundingClientRect();
      return t.width > 0 && (t.right > b.right + 1 || t.left < b.left - 1); })
    .map(e => `${e.className} "${e.textContent.trim().slice(0,25)}" ${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`));
  bad.forEach(b => fail(`${label} clipped ${b}`));
}

async function targets(page, label) {
  const bad = await page.evaluate(() => [...document.querySelectorAll('.btn,.menu-item,.nav-item,.tab,.command-item,.input,.select,.segmented button,.composer textarea,.tabbar-item,label:has(> .checkbox, > .switch)')]
    .filter(e => e.getClientRects().length).map(e => [e, e.getBoundingClientRect()])
    .filter(([, r]) => r.height < 43.5).map(([e, r]) => `${e.className || e.tagName} "${e.textContent.trim().slice(0,20)}" ${r.height.toFixed(1)}px`));
  bad.forEach(b => fail(`${label} target ${b}`));
}

async function tabHitWidth(page, label) {
  const w = await page.evaluate(() => { const t = document.querySelector('.tab'); const r = t.getBoundingClientRect(); let x0 = r.left, x1 = r.right; const y = r.top + r.height / 2;
    while (document.elementFromPoint(x0 - 1, y)?.closest('.tab') === t) x0--; while (document.elementFromPoint(x1 + 1, y)?.closest('.tab') === t) x1++; return x1 - x0; });
  if (w < 28) fail(`${label} first tab hit area ${w}px wide < 28`);
}

async function pageOverflow(page, label) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (o > 0) fail(`${label} page scrolls sideways by ${o}px`);
}

async function open(ctxOpts, media, theme, setup) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1100 }, ...ctxOpts });
  const page = await ctx.newPage();
  if (media) await page.emulateMedia(media);
  // Set the theme as <html> is parsed, so there is no theme transition to wait on (<html> doesn't exist yet when init scripts run).
  if (theme) await page.addInitScript(t => new MutationObserver((_, o) => { if (document.documentElement) { document.documentElement.dataset.theme = t; o.disconnect(); } }).observe(document, { childList: true }), theme);
  await page.goto(page_url); await page.evaluate(helpers);
  if (theme && await page.evaluate(() => document.documentElement.dataset.theme) !== theme) fail(`theme ${theme} not applied`);
  if (setup) await page.evaluate(setup);
  await page.waitForTimeout(400); // let the 150ms colour transitions settle after a theme switch
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

const runs = [
  ['light', {}, null, 'light'],
  ['dark', {}, null, 'dark'],
  ['dark-os', {}, { colorScheme: 'dark' }, null],
  ['contrast-light', {}, { contrast: 'more' }, 'light'],
  ['contrast-dark-os', {}, { contrast: 'more', colorScheme: 'dark' }, null],
];
for (const [name, ctxOpts, media, theme] of runs) {
  const { ctx, page } = await open(ctxOpts, media, theme);
  await textContrast(page, name); await stateContrast(page, name); await clipping(page, name); await tabHitWidth(page, name);
  await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true }); await ctx.close();
}
{ // Contrast mode really changes tokens
  const { ctx, page } = await open({}, { contrast: 'more', colorScheme: 'dark' }, null);
  const v = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--text-3').trim());
  if (!/a3a3a3/i.test(v)) fail(`contrast-dark --text-3 is ${v}, expected #a3a3a3`); await ctx.close();
}
{ // 200% text, desktop and phone
  for (const [name, opts] of [['text200', {}], ['text200-phone', { viewport: { width: 390, height: 844 } }]]) {
    const { ctx, page } = await open(opts, null, 'light', () => { document.documentElement.style.fontSize = '200%'; });
    await clipping(page, name); await pageOverflow(page, name); await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true }); await ctx.close();
  }
  const { ctx, page } = await open({ viewport: { width: 390, height: 844 } }, null, 'light'); await pageOverflow(page, 'phone'); await ctx.close();
}
{ // touch
  const { ctx, page } = await open({ ...devices['iPhone 13'] }, null, 'light');
  if (!await page.locator('.tabbar').isVisible()) fail('touch: no tab bar on a phone');
  await targets(page, 'touch'); await clipping(page, 'touch'); await tabHitWidth(page, 'touch'); await pageOverflow(page, 'touch'); await page.screenshot({ path: `${outDir}/touch.png`, fullPage: true }); await ctx.close();
}
{ // forced colours
  const { ctx, page } = await open({}, { forcedColors: 'active' }, 'light');
  const r = await page.evaluate(() => {
    const q = s => getComputedStyle(document.querySelector(s));
    return { menuOutline: q('.menu').outlineStyle, activeBg: q('.menu-item[data-active]').backgroundColor, tabDeco: q('.tab[aria-selected="true"]').textDecorationLine, navOutline: q('.nav-item[aria-current]').outlineStyle };
  });
  await page.focus('#client'); r.focusOutline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  console.log('forced', JSON.stringify(r));
  if (r.menuOutline !== 'solid' || r.navOutline !== 'solid' || r.focusOutline !== 'solid' || !r.tabDeco.includes('underline')) fail('forced-colors edges missing');
  await page.screenshot({ path: `${outDir}/forced.png`, fullPage: true }); await ctx.close();
}
await browser.close();
console.log(failures ? `${failures} failures` : 'ALL PASS'); process.exit(failures ? 1 : 0);
