// End-to-end check of skills/clear-ui/assets/components.html in Chromium.
// Run: npm i --no-save playwright@1.65.2 && npx playwright install chromium && node test/components.e2e.mjs [shots-dir]
// CI runs the same in .github/workflows/test.yml. With playwright installed elsewhere: PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs
// Checks, in every mode it can emulate (light, dark, OS dark, Increase Contrast, forced colours,
// large text, iOS text sizes, touch): text contrast, the visibility of states (active rows, empty
// controls, the selected segment), clipped or overflowing text, page overflow and touch targets.
const { chromium, devices } = await import(process.env.PLAYWRIGHT ?? 'playwright');
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const pageUrl = new URL('../skills/clear-ui/assets/components.html', import.meta.url).href;
// Chromium never applies tokens.css's iOS @supports block, so the iOS runs inject its :root overrides by hand.
const iosTokens = readFileSync(new URL('../skills/clear-ui/assets/tokens.css', import.meta.url), 'utf8').match(/@supports \(font: -apple-system-body\)[\s\S]*?(:root \{[^}]*\})/)[1];
const outDir = process.argv[2] ?? 'test/shots'; mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
let failures = 0;
const fail = (m) => { failures++; console.log('FAIL', m); };

// Coverage: every class tokens.css defines has an instance in the gallery, so every check below measures it.
{
  const css = readFileSync(new URL('../skills/clear-ui/assets/tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
  const html = readFileSync(new URL('../skills/clear-ui/assets/components.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const used = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)));
  const missing = [...new Set([...css.matchAll(/\.([a-z][a-z0-9-]*)/g)].map(m => m[1]))].filter(c => !used.has(c));
  if (missing.length) fail(`classes in tokens.css with no instance in components.html: ${missing.join(' ')}`);
}

// Inter comes from rsms.me. Fetch each file once per run, with retries, instead of once per page (about 70 pages):
// a slow or rate-limited host then costs one retry, not a run measured in a fallback font. If it stays down, the font check below still fails.
const fontCache = new Map();
const fetchFont = async (url) => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url); if (!r.ok) throw new Error(`HTTP ${r.status}`); return { status: 200, headers: { 'content-type': r.headers.get('content-type') ?? '', 'access-control-allow-origin': '*' }, body: Buffer.from(await r.arrayBuffer()) }; }
    catch (e) { if (i === 3) { console.log(`font fetch failed: ${url} (${e.message})`); return null; } await new Promise(res => setTimeout(res, 2000 * (i + 1))); }
  }
};
const newContext = async (opts) => {
  const ctx = await browser.newContext(opts);
  await ctx.route('https://rsms.me/**', async route => {
    const url = route.request().url(); if (!fontCache.has(url)) fontCache.set(url, fetchFont(url));
    const res = await fontCache.get(url); if (res) await route.fulfill(res); else await route.abort(); // a failure is kept too: one wait per run, not one per page
  });
  return ctx;
};

// In the page: colour parsing and WCAG contrast over the real, composited background.
const helpers = () => {
  const parse = (c) => {
    let m = c.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
    m = c.match(/color\(srgb ([^)]+)\)/); if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; } // color-mix() results
    m = c.match(/oklab\(([^)]+)\)/); if (m) { // mid-transition colours
      const [L, A, B, al] = m[1].split(/[ /]+/).filter(Boolean).map(Number);
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, mm = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, ss = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      const enc = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
      return [enc(4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * ss), enc(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * ss), enc(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * ss), al ?? 1];
    }
    return null;
  };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const L = (c) => { const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
    let bg = [255, 255, 255, 1]; if (layers.length && layers[layers.length - 1][3] === 1) bg = layers.pop();
    for (const l of layers.reverse()) bg = over(l, bg); return bg;
  };
  const visible = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  window.__h = { parse, over, cr, bgOf, visible };
  // A Delete row with a shortcut, active, so its key cap is measured too.
  document.querySelector('.menu').insertAdjacentHTML('afterend', '<div class="menu" role="menu" aria-label="Test" style="width:220px"><button class="menu-item menu-item-danger" role="menuitem" data-active>Delete <span class="kbd">⌫</span></button></div>'
    + '<div class="menu" role="menu" aria-label="Test hover" style="width:220px"><button class="menu-item" role="menuitem">Duplicate</button><button class="menu-item" role="menuitem" aria-disabled="true" data-test="off">Paste <span class="kbd">⌘V</span></button><button class="menu-item menu-item-danger" role="menuitem">Delete</button></div>'
    + '<div class="menu" role="menu" aria-label="Test disabled active" style="width:220px"><button class="menu-item" role="menuitem" aria-disabled="true" data-active>Paste <span class="kbd">⌘V</span></button></div>');
};

// Fields: the typed value always passes; the placeholder only has to pass with Increase Contrast on (by design).
async function fieldContrast(page, label, placeholderToo) {
  const r = await page.evaluate(() => { const { parse, over, cr, bgOf } = window.__h; const i = document.querySelector('#client'); const bg = bgOf(i);
    const ph = Math.min(...[...document.querySelectorAll('textarea[placeholder], input[placeholder]')].map(t => cr(over(parse(getComputedStyle(t, '::placeholder').color), bgOf(t)), bgOf(t))));
    return { value: cr(over(parse(getComputedStyle(i).color), bg), bg), placeholder: ph }; });
  if (r.value < 4.5) fail(`${label} field text ${r.value.toFixed(2)} < 4.5`);
  if (placeholderToo && r.placeholder < 4.5) fail(`${label} placeholder ${r.placeholder.toFixed(2)} < 4.5 with Increase Contrast`);
}

// Focusing a field shows it: a 3:1 ring outside it, or a border that changes to one that is 3:1 against the page.
async function fieldFocus(page, label) {
  for (const sel of ['#client', '#email', '#note']) {
    const r = await page.evaluate(s => { const { parse, over, cr, bgOf } = window.__h; const e = document.querySelector(s); const bg = bgOf(e.parentElement);
      const look = () => { const c = getComputedStyle(e); return { border: c.borderTopColor, ring: c.outlineStyle !== 'none' ? cr(over(parse(c.outlineColor), bg), bg) : 0 }; };
      const settle = () => e.getAnimations().forEach(a => a.finish()); // headless doesn't advance transitions
      e.blur(); settle(); const before = look(); e.focus(); settle(); const after = look(); e.blur();
      const border = after.border !== before.border ? cr(over(parse(after.border), bg), bg) : 0; return Math.max(after.ring, border); }, sel);
    if (r < 3) fail(`${label} focusing ${sel} shows no 3:1 change (${r.toFixed(2)})`);
  }
}

async function textContrast(page, label) {
  const bad = await page.evaluate(() => {
    const { parse, over, cr, bgOf } = window.__h; const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (!n.textContent.trim()) continue; const el = n.parentElement; const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || el.closest('[disabled], [aria-disabled="true"]') || !el.getClientRects().length) continue; // disabled text is exempt
      let fg = parse(cs.color); const bg = bgOf(el); fg = over([...fg.slice(0, 3), fg[3] * Number(cs.opacity)], bg);
      const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700; const need = (size >= 24 || (bold && size >= 18.66)) ? 3 : 4.5;
      const r = cr(fg, bg); if (r < need) out.push(`${r.toFixed(2)} "${n.textContent.trim().slice(0, 30)}" <${el.className || el.tagName}>`);
    }
    return out;
  });
  bad.forEach(b => fail(`${label} text ${b}`));
}

// States that must reach 3:1 against what is around them.
async function stateContrast(page, label) {
  const res = await page.evaluate(() => {
    const { parse, over, cr, bgOf } = window.__h; const out = {};
    const rowVsMenu = (sel) => { const el = document.querySelector(sel); return cr(bgOf(el), bgOf(el.parentElement.closest('.menu,.command'))); };
    out.menuActive = rowVsMenu('.menu-item[data-active]');
    out.commandActive = rowVsMenu('.command-item[aria-selected="true"]');
    for (const surface of ['--bg', '--bg-subtle', '--bg-soft', '--bg-soft-hover']) { // empty controls on every surface they sit on
      const box = document.createElement('div'); box.style.background = `var(${surface})`;
      box.innerHTML = '<input type="checkbox" class="checkbox"><input type="checkbox" class="switch" role="switch">';
      document.querySelector('.content').append(box);
      const [cb, sw] = box.children; const bg = bgOf(box);
      out[`checkbox on ${surface}`] = cr(over(parse(getComputedStyle(cb).borderTopColor), bgOf(cb)), bg); // the border pixel sits over the box's own fill
      out[`switch off on ${surface}`] = cr(bgOf(sw), bg);
      if (surface === '--bg') { // the knob against its own track, and the mixed checkbox
        const track = bgOf(sw); out['switch knob on off track'] = cr(parse(getComputedStyle(sw, '::after').backgroundColor), track);
        cb.indeterminate = true; const s = getComputedStyle(cb);
        out['mixed checkbox is ink with a dash'] = cr(parse(s.backgroundColor), bg) > 3 && s.backgroundImage.includes('M4.5') ? 99 : 0;
      }
      box.remove();
    }
    for (const sel of ['#client', '#note', '.composer']) { const e = document.querySelector(sel); const bg = bgOf(e.parentElement); // an empty field's edge
      out[`field edge ${sel}`] = cr(over(parse(getComputedStyle(e).borderTopColor), bg), bg); }
    const seg = document.querySelector('.segmented button[aria-pressed="true"]');
    const ring = getComputedStyle(seg).boxShadow.match(/(rgba?\([^)]+\)|color\([^)]+\))/)[0]; const track = bgOf(seg.parentElement);
    out.segmentRing = cr(over(parse(ring), track), track);
    return out;
  });
  for (const [k, v] of Object.entries(res)) if (v < 3) fail(`${label} ${k} ${v.toFixed(2)} < 3`);
}

// Text past its own box (clipped or overlapping), and text past the card it sits in.
async function clipping(page, label) {
  const bad = await page.evaluate(() => {
    const { visible } = window.__h; const out = [];
    for (const e of document.querySelectorAll('.btn,.menu-item,.nav-item,.tab,.badge,.kbd,.command-item,.select,.segmented button,.topbar,.avatar,.toast,.tooltip,.command-group,.tabbar-item,.stat-value,.stat-label')) {
      if (!visible(e)) continue;
      const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(), b = e.getBoundingClientRect();
      if (e.scrollHeight > e.clientHeight + 1 || (t.width > 0 && (t.right > b.right + 1 || t.left < b.left - 1)))
        out.push(`${e.className} "${e.textContent.trim().slice(0, 25)}" text ${Math.round(t.width)}x${Math.round(t.height)} in ${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    const scrolls = (el, stop) => { for (let a = el; a && a !== stop.parentElement; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX)) return true; return false; };
    for (const card of document.querySelectorAll('.card, .widget, .dialog, .menu, .command, .toast')) {
      if (!visible(card)) continue; const c = card.getBoundingClientRect();
      const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) {
        if (!n.textContent.trim() || scrolls(n.parentElement, card)) continue;
        const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect();
        if (t.width && (t.right > c.right + 1 || t.left < c.left - 1)) { out.push(`"${n.textContent.trim().slice(0, 25)}" runs out of its ${card.className}`); break; }
      }
    }
    for (const e of document.querySelectorAll('.select')) { if (!visible(e)) continue; // the label never runs under the chevron
      const a = getComputedStyle(e, '::after'), b = e.getBoundingClientRect(), chevron = b.right - parseFloat(a.right) - parseFloat(a.width);
      const rg = document.createRange(); rg.selectNodeContents(e); if ([...rg.getClientRects()].some(x => x.right > chevron + 0.5)) out.push(`select "${e.textContent.trim()}" label under its chevron`); }
    for (const t of document.querySelectorAll('.tabbar-item')) { if (!visible(t)) continue; const r = t.getBoundingClientRect(); if (r.left < -0.5 || r.right > innerWidth + 0.5) { out.push(`tab "${t.textContent.trim()}" off the screen (${Math.round(r.left)}-${Math.round(r.right)} of ${innerWidth})`); break; } }
    for (const bar of document.querySelectorAll('.bar-list .bar')) if (visible(bar) && bar.parentElement.getBoundingClientRect().width < 40) { out.push('bar-list track narrower than 40px'); break; }
    return out;
  });
  bad.forEach(b => fail(`${label} ${b}`));
}

// Hovered states keep their text readable (hover fills appear at once: transition 0s).
async function hoverContrast(page, label) {
  // A command list with no active row, so its hover fill shows, and its meta text is measured.
  await page.evaluate(() => { const l = document.querySelector('.command-list').cloneNode(true); l.id = 'hover-list'; l.querySelectorAll('[aria-selected]').forEach(e => e.setAttribute('aria-selected', 'false')); l.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); document.querySelector('.command').after(l); });
  for (const sel of ['[aria-label="Test hover"] .menu-item-danger', '[aria-label="Test hover"] .menu-item', 'a.nav-item:not([aria-current])', '.btn-ghost', '.btn-secondary', '.btn-danger', '#hover-list .command-item', '.table tbody tr']) {
    const el = page.locator(`${sel}:visible`).first(); if (!await el.count()) { fail(`${label} nothing visible to hover for ${sel}`); continue; }
    await el.hover(); await page.waitForTimeout(50);
    const r = await el.evaluate(root => { const { parse, over, cr, bgOf } = window.__h; let worst = 99;
      for (const e of [root, ...root.querySelectorAll('*')]) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const bg = bgOf(e); worst = Math.min(worst, cr(over(parse(getComputedStyle(e).color), bg), bg)); }
      return worst; });
    if (r < 4.5) fail(`${label} hovered ${sel} text ${r.toFixed(2)} < 4.5`);
  }
  await page.evaluate(() => document.getElementById('hover-list').remove());
  await page.mouse.move(0, 0);
  // An unavailable menu item looks dimmed and doesn't answer the pointer.
  const off = page.locator('[data-test="off"]'); // in a menu with no active row, so a hover fill would show
  if (await off.count()) {
    const on = await page.locator('[aria-label="Test hover"] .menu-item').first().evaluate(e => getComputedStyle(e).color);
    await off.hover(); await page.waitForTimeout(50);
    const [color, bg] = await off.evaluate(e => [getComputedStyle(e).color, getComputedStyle(e).backgroundColor]);
    if (color === on) fail(`${label} a disabled menu item looks like an enabled one`);
    if (bg !== 'rgba(0, 0, 0, 0)') fail(`${label} a disabled menu item takes the hover fill`);
    await page.mouse.move(0, 0);
    const act = await page.locator('[aria-label="Test disabled active"] .menu-item').evaluate(e => [getComputedStyle(e).color, getComputedStyle(e).backgroundColor, getComputedStyle(e.querySelector('.kbd')).color]);
    if (act[1] !== 'rgba(0, 0, 0, 0)' || act[0] === on || act[2] === on) fail(`${label} an active disabled menu item looks available (${act})`);
  } else fail(`${label} no disabled menu item to check`);
}

// No word inside a control, badge, ID or header breaks across lines ("Und/o", "INV-/0139") when it would fit on one.
async function brokenWords(page, label) {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll('.btn, .badge, .kbd, .tab, .tabbar-item, .segmented button, .command-id, .command-meta, .nav-item, .table th, .toast, .stat-label')) {
      if (!window.__h.visible(e)) continue;
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) for (const m of n.textContent.matchAll(/\S+/g)) {
        const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const rects = [...rg.getClientRects()]; if (new Set(rects.map(x => Math.round(x.top))).size < 2) continue;
        const room = (e.closest('.toast') ?? e.parentElement.closest('.command-item, .card, .menu, .topbar, .tabbar, .sidebar, .content') ?? document.body).clientWidth;
        if (rects.reduce((w, x) => w + x.width, 0) <= room - 40) out.push(`"${m[0]}" in ${e.className || e.tagName}`); // 40: the region's padding
      }
    }
    return [...new Set(out)].slice(0, 6);
  });
  bad.forEach(b => fail(`${label} word broken across lines: ${b}`));
}

// Every keyboard stop: its focus ring is not cut by a scrolling ancestor or the screen edge, and does not cover its own label.
async function focusRings(page, label) {
  const rings = await page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll('a[href], button, input, textarea, [tabindex="0"]')) {
      if (!window.__h.visible(e) || e.disabled) continue; e.focus({ focusVisible: true }); if (document.activeElement !== e) continue;
      const cs = getComputedStyle(e); if (cs.outlineStyle === 'none') continue;
      const reach = parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth); const r = e.getBoundingClientRect();
      if (r.top - reach < -0.5 || r.left - reach < -0.5 || r.right + reach > innerWidth + 0.5) out.push(`${e.className || e.tagName} "${e.textContent.trim().slice(0, 15)}" ring off the screen edge`);
      for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
        const o = getComputedStyle(a); if (!/auto|scroll|hidden|clip/.test(o.overflowX + o.overflowY)) continue;
        const c = a.getBoundingClientRect(); const bl = parseFloat(o.borderLeftWidth), bt = parseFloat(o.borderTopWidth);
        if (r.top - reach < c.top + bt - 0.5 || r.bottom + reach > c.bottom - parseFloat(o.borderBottomWidth) + 0.5 || r.left - reach < c.left + bl - 0.5 || r.right + reach > c.right - parseFloat(o.borderRightWidth) + 0.5) { out.push(`${e.className || e.tagName} "${e.textContent.trim().slice(0, 15)}" ring cut by ${a.className}`); break; }
      }
      const offset = parseFloat(cs.outlineOffset);
      if (offset < 0) { const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(); const inset = -offset; // a ring drawn inside reaches this far in
        if (t.width && (t.left < r.left + inset + 0.5 || t.right > r.right - inset - 0.5)) out.push(`${e.className} "${e.textContent.trim().slice(0, 15)}" ring covers its label`); }
    }
    document.activeElement?.blur(); return [...new Set(out)].slice(0, 6);
  });
  rings.forEach(b => fail(`${label} focus: ${b}`));
}

async function pageOverflow(page, label) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (o > 0) fail(`${label} page scrolls sideways by ${o}px`);
}

// The first tab's real hit area, found by probing elementFromPoint across the gap.
async function tabHitWidth(page, label, need) {
  const w = await page.evaluate(() => {
    // elementFromPoint sees only the viewport, so bring the tab into it first
    const t = document.querySelector('.tab'); t.scrollIntoView({ block: 'center' }); const r = t.getBoundingClientRect(); let x0 = r.left, x1 = r.right; const y = r.top + r.height / 2;
    while (document.elementFromPoint(x0 - 1, y)?.closest('.tab') === t) x0--; while (document.elementFromPoint(x1 + 1, y)?.closest('.tab') === t) x1++; return x1 - x0;
  });
  if (w < need) fail(`${label} first tab hit area ${w}px wide < ${need}`);
}

async function targets(page, label) {
  const bad = await page.evaluate(() => [...document.querySelectorAll('.btn,.menu-item,.nav-item,.tab,.command-item,.input,.select,.segmented button,.composer textarea,.tabbar-item,label:has(> .checkbox, > .switch)')]
    .filter(window.__h.visible).map(e => [e, e.getBoundingClientRect()])
    .filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([e, r]) => `${e.className || e.tagName} "${e.textContent.trim().slice(0, 20)}" ${r.width.toFixed(0)}x${r.height.toFixed(1)}`));
  bad.forEach(b => fail(`${label} target ${b}`));
}

async function open(ctxOpts, media, theme, rootFontSize, ios) {
  const ctx = await newContext({ viewport: { width: 1440, height: 1100 }, ...ctxOpts });
  const page = await ctx.newPage();
  if (media) await page.emulateMedia(media);
  // Set the theme as <html> is parsed, so there is no theme transition to wait on (<html> doesn't exist yet when init scripts run).
  if (theme) await page.addInitScript(t => new MutationObserver((_, o) => { if (document.documentElement) { document.documentElement.dataset.theme = t; o.disconnect(); } }).observe(document, { childList: true }), theme);
  await page.goto(pageUrl); await page.evaluate(helpers);
  if (theme && await page.evaluate(() => document.documentElement.dataset.theme) !== theme) fail(`theme ${theme} not applied`);
  if (rootFontSize) await page.evaluate(s => { document.documentElement.style.fontSize = s; }, rootFontSize);
  if (ios) await page.addStyleTag({ content: iosTokens });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  if (!await page.evaluate(() => [...document.fonts].some(f => f.family.includes('Inter') && f.status === 'loaded'))) fail('Inter did not load (rsms.me unreachable after retries?): sizes below are measured in a fallback font');
  return { ctx, page };
}
const shot = (page, name) => page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });

// The dialog class on a real, modal <dialog>: no browser border, the system's text colour.
for (const theme of ['light', 'dark']) {
  const { ctx, page } = await open({}, null, theme);
  const d = await page.evaluate(() => { const d = document.createElement('dialog'); d.className = 'dialog'; d.textContent = 'Delete?'; document.body.append(d); d.showModal(); const c = getComputedStyle(d); const t = getComputedStyle(document.body).color; const r = [c.borderTopWidth, c.color === t]; d.close(); return r; });
  if (d[0] !== '0px' || !d[1]) fail(`${theme}: a modal <dialog class="dialog"> keeps the browser's border or text colour (${d})`);
  await ctx.close();
}

// Colour modes at desktop width.
for (const [name, media, theme] of [
  ['light', null, 'light'], ['dark', null, 'dark'], ['dark-os', { colorScheme: 'dark' }, null],
  ['contrast-light', { contrast: 'more' }, 'light'], ['contrast-os', { contrast: 'more' }, null], ['contrast-dark-os', { contrast: 'more', colorScheme: 'dark' }, null],
]) {
  const { ctx, page } = await open({}, media, theme);
  await fieldContrast(page, name, name.startsWith('contrast')); await fieldFocus(page, name); await textContrast(page, name); await stateContrast(page, name); await hoverContrast(page, name); await clipping(page, name); await tabHitWidth(page, name, 28);
  if (name === 'contrast-dark-os' && !/a3a3a3/i.test(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--text-3')))) fail('Increase Contrast did not raise --text-3 in dark');
  await shot(page, name); await ctx.close();
}

// Large text: 200% of the default at the widths where layouts break, and the iOS Dynamic Type body sizes on a phone.
for (const [name, opts, size, ios] of [
  ['text200-1024', { viewport: { width: 1024, height: 900 } }, '200%'], ['text200-1280', { viewport: { width: 1280, height: 900 } }, '200%'],
  ['text200-1440', {}, '200%'], ['text200-phone', { viewport: { width: 390, height: 844 } }, '200%'],
  ['text200-320', { viewport: { width: 320, height: 640 } }, '200%'], ['window-390', { viewport: { width: 390, height: 700 } }, null],
  ['ios-large', devices['iPhone 13'], '17px', true], ['phone-375', { ...devices['iPhone 13'], viewport: { width: 375, height: 667 } }, '17px', true], ['phone-430', { ...devices['iPhone 13'], viewport: { width: 430, height: 932 } }, '17px', true], ['ios-ax3', devices['iPhone 13'], '40px', true], ['ios-ax5', devices['iPhone 13'], '53px', true],
  ['ios-ax5-320', devices['iPhone SE'], '53px', true], // iPhone SE is 320 wide
  ['ipad-mini', devices['iPad Mini'], '17px', true], ['ipad-mini-6', { ...devices['iPad Mini'], viewport: { width: 744, height: 1133 } }, '17px', true], ['ipad-landscape-ax1', devices['iPad Pro 11 landscape'], '28px', true], ['ipad-landscape-ax3', devices['iPad Pro 11 landscape'], '40px', true], ['ipad-mini-landscape-ax1', devices['iPad Mini landscape'], '28px', true], ['ipad-large', devices['iPad Pro 11'], '17px', true], ['ipad-ax3', devices['iPad Pro 11'], '40px', true], ['ipad-ax5', devices['iPad Pro 11'], '53px', true],
]) {
  const { ctx, page } = await open(opts, null, 'light', size, ios);
  await clipping(page, name); await pageOverflow(page, name); await brokenWords(page, name);
  const inverted = await page.evaluate(() => { const l = document.querySelector('.stat-label'), v = document.querySelector('.stat-value'); return parseFloat(getComputedStyle(l).fontSize) >= parseFloat(getComputedStyle(v).fontSize); });
  if (inverted) fail(`${name} stat label is as large as its value`);
  // The top bar scrolls with the page, but the page's own content must start on the first screen.
  const start = await page.evaluate(() => { scrollTo(0, 0); return document.querySelector('.content').getBoundingClientRect().top / innerHeight; });
  if (start > 0.8) fail(`${name} content starts ${(start * 100).toFixed(0)}% down the first screen`);
  const split = await page.evaluate(() => [...document.querySelectorAll('.stat-value, .bar-list .num')].filter(window.__h.visible).filter(e => { const rg = document.createRange(); rg.selectNodeContents(e); return new Set([...rg.getClientRects()].map(r => Math.round(r.top))).size > 1; }).map(e => e.textContent.trim()));
  if (split.length) fail(`${name} amount broken across lines: ${split.join(', ')}`);
  const pinned = await page.evaluate(() => { const bar = document.querySelector('.tabbar'); if (getComputedStyle(bar).display === 'none') return true; scrollTo(0, 0); const b = bar.getBoundingClientRect(); return Math.abs(b.bottom - innerHeight) < 1 || b.top === 0; });
  if (!pinned) fail(`${name} tab bar is pinned to neither edge of the screen`);
  if (name.startsWith('ipad-large') && !await page.locator('.sidebar').isVisible()) fail(`${name}: a portrait iPad at the default text size lost its sidebar`);
  if (['ios-large', 'phone-375', 'phone-430'].includes(name) && await page.evaluate(() => document.querySelector('.topbar').getBoundingClientRect().height) > 64) fail(`${name}: the top bar wraps to two rows on a phone`);
  if (name === 'ipad-mini-6' && await page.locator('.sidebar').isVisible()) fail('ipad-mini-6: portrait iPad mini (744) should get the top tab bar');
  if (name.startsWith('ipad') && await page.evaluate(() => { const b = document.querySelector('.tabbar'); return getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().top !== 0; })) fail(`${name}: tab bar not at the top, as iPadOS puts it`);
  const covered = await page.evaluate(() => { // at the end of the page, nothing sits under the tab bar
    const bar = document.querySelector('.tabbar'); if (getComputedStyle(bar).display === 'none') return 0;
    scrollTo(0, 0); if (bar.getBoundingClientRect().top === 0) return bar.getBoundingClientRect().bottom - document.querySelector('main').getBoundingClientRect().top; // bar at the top (mouse)
    scrollTo(0, document.documentElement.scrollHeight); return document.querySelector('main').getBoundingClientRect().bottom - bar.getBoundingClientRect().top; });
  if (covered > 0.5) fail(`${name} tab bar covers ${covered.toFixed(1)}px of the page`);
  await shot(page, name); await ctx.close();
}

// Phone at default text, and touch.
{ const { ctx, page } = await open({ viewport: { width: 390, height: 844 } }, null, 'light'); await pageOverflow(page, 'phone'); await ctx.close(); }
// The command menu as a real modal on touch: full screen on a phone either way up, and a visible way out.
for (const [name, device] of [['command-phone', devices['iPhone 13']], ['command-landscape', { ...devices['iPhone 13 landscape'], viewport: { width: 844, height: 340 } }], ['command-ipad', devices['iPad Pro 11']]]) {
  const { ctx, page } = await open(device, null, 'light', '17px', true);
  await page.evaluate(() => { const d = document.createElement('dialog'); d.className = 'command'; d.id = 'command-menu'; d.innerHTML = document.querySelector('div.command').innerHTML; document.body.append(d); d.showModal(); });
  const cancel = page.locator('dialog.command .command-cancel');
  if (!await cancel.isVisible()) fail(`${name}: no visible way to close the command menu on touch`);
  else { await cancel.tap(); if (await page.evaluate(() => document.querySelector('dialog.command').open)) fail(`${name}: Cancel does not close the command menu`); }
  if (name !== 'command-ipad') {
    await page.evaluate(() => document.querySelector('dialog.command').showModal());
    const full = await page.evaluate(() => { const r = document.querySelector('dialog.command').getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1; });
    if (!full) fail(`${name}: the command menu does not fill the phone screen`);
  }
  await ctx.close();
}
{ // colour checks at phone width too, where the tab bar and the top bar's icon buttons show
  for (const [name, media, theme] of [['phone-light', null, 'light'], ['phone-dark', null, 'dark']]) { const { ctx, page } = await open({ ...devices['iPhone 13'] }, media, theme, '17px', true); await textContrast(page, name); await ctx.close(); }
  const { ctx, page } = await open({ ...devices['iPhone 13'] }, { forcedColors: 'active' }, null);
  if (!await page.evaluate(() => getComputedStyle(document.querySelector('.tabbar-item[aria-current]')).textDecorationLine.includes('underline'))) fail('forced colours on a phone: the current tab has no mark');
  await ctx.close();
}
{
  const { ctx, page } = await open({ ...devices['iPhone 13'] }, null, 'light');
  if (!await page.locator('.tabbar').isVisible()) fail('touch: no tab bar on a phone');
  if (await page.locator('.sidebar').isVisible()) fail('touch: sidebar still shown on a phone');
  if (!await page.locator('.topbar [aria-label="Search"]').isVisible()) fail('touch: search not reachable on a phone');
  await targets(page, 'touch'); await clipping(page, 'touch'); await brokenWords(page, 'touch');
  const ghost = page.locator('.btn-ghost:visible').first(); await ghost.tap(); await page.waitForTimeout(250);
  const fill = await ghost.evaluate(e => getComputedStyle(e).backgroundColor);
  if (fill !== 'rgba(0, 0, 0, 0)') fail(`touch: a tapped ghost button keeps a hover fill (${fill})`); await tabHitWidth(page, 'touch', 44); await pageOverflow(page, 'touch');
  await shot(page, 'touch'); await ctx.close();
}
{
  { // a narrow desktop window: the bar goes to the top, never the window's bottom edge
    const { ctx, page } = await open({ viewport: { width: 720, height: 800 } }, null, 'light');
    const top = await page.evaluate(() => { const b = document.querySelector('.tabbar'); return getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().top === 0 && document.querySelector('.topbar').getBoundingClientRect().top >= b.getBoundingClientRect().bottom - 0.5; });
    if (!top) fail('narrow desktop window: tab bar is not at the top, above the top bar');
    await pageOverflow(page, 'narrow desktop'); await clipping(page, 'narrow desktop'); await focusRings(page, 'narrow desktop');
    await page.reload(); await page.evaluate(helpers); await page.waitForTimeout(200);
    await page.keyboard.press('Tab'); // fresh page: the first stop must be the tab bar
    if (!await page.evaluate(() => !!document.activeElement.closest('.tabbar'))) fail('narrow desktop: the tab bar is not the first thing the keyboard reaches');
    let hidden = 0;
    for (let i = 0; i < 80; i++) { // walk the whole tab order: nothing focused may sit under the fixed bar
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => { const e = document.activeElement, bar = document.querySelector('.tabbar'); if (!e || bar.contains(e) || e === document.body) return false; return e.getBoundingClientRect().top < bar.getBoundingClientRect().bottom - 0.5; })) hidden++;
    }
    if (hidden) fail(`narrow desktop: ${hidden} focused controls under the tab bar`);
    await ctx.close();
  }
  const { ctx, page } = await open({}, null, 'light');
  if (await page.locator('.tabbar').isVisible()) fail('desktop: tab bar shown');
  const stays = await page.evaluate(() => { scrollTo(0, 1200); const r = document.querySelector('.nav-item[aria-current]').getBoundingClientRect(); scrollTo(0, 0); return r.top >= 0 && r.bottom <= innerHeight; });
  if (!stays) fail('desktop: the sidebar scrolls away with the page');
  const small = await page.evaluate(() => [...document.querySelectorAll('label:has(> .checkbox, > .switch)')].filter(window.__h.visible).map(e => e.getBoundingClientRect().height).filter(h => h < 24));
  if (small.length) fail(`desktop: checkbox or switch label ${small[0]}px high < 24`);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.row')].filter(window.__h.visible).map(e => e.getBoundingClientRect().height).filter(h => h < 43.5));
  if (rows.length) fail(`desktop: a list row is ${rows[0]}px high, not 44`);
  await focusRings(page, 'desktop');
  // Every kind of control answers the mouse: something about it changes on hover.
  for (const sel of ['.btn:not(.btn-ghost, .btn-secondary, .btn-soft, .btn-danger, .btn-danger-solid)', '.btn-secondary', '.btn-soft', '.btn-ghost', '.btn-danger', '[aria-label="Test hover"] .menu-item', 'a.nav-item:not([aria-current])', '.nav-search', '.tab[aria-selected="false"]', '.segmented button[aria-pressed="false"]', '.select', '.input', '.table tbody tr']) {
    const el = page.locator(`${sel}:visible`).first(); if (!await el.count()) { fail(`desktop: nothing visible for ${sel}`); continue; }
    const look = () => el.evaluate(e => { const s = getComputedStyle(e.matches('tr') ? e.querySelector('td') : e); return [s.backgroundColor, s.color, s.borderTopColor, s.textDecorationColor].join('|'); });
    await page.mouse.move(0, 0); await page.waitForTimeout(200); const before = await look(); await el.hover(); await page.waitForTimeout(50);
    if (await look() === before) fail(`desktop: ${sel} shows no change on hover`);
  }
  await page.mouse.move(0, 0);
  await ctx.close();
}
{ // a touch tablet: wide enough for the desktop layout, still no key hints
  const { ctx, page } = await open({ ...devices['iPad Pro 11'] }, null, 'light');
  if (await page.locator('.command-foot').isVisible()) fail('tablet touch: command key hints shown');
  await targets(page, 'tablet touch'); await ctx.close();
}

// Safe areas: Chromium reports none, so load a copy of the tokens with the insets of a real device written in.
{
  const dir = mkdtempSync(join(tmpdir(), 'clear-ui-insets-')); const assets = new URL('../skills/clear-ui/assets/', import.meta.url);
  const copy = (name, insets) => { const d = join(dir, name); mkdirSync(d); copyFileSync(new URL('components.html', assets), join(d, 'components.html'));
    let css = readFileSync(new URL('tokens.css', assets), 'utf8'); for (const [edge, v] of Object.entries(insets)) css = css.replaceAll(`env(safe-area-inset-${edge})`, `${v}px`);
    writeFileSync(join(d, 'tokens.css'), css); return pathToFileURL(join(d, 'components.html')).href; };
  for (const [name, device, insets, size] of [
    ['inset-iphone', devices['iPhone 13'], { top: 47, bottom: 34, left: 0, right: 0 }, '17px'],
    // With viewport-fit=cover (the only way iOS reports insets) a landscape iPhone 13 is the full 844 wide.
    ['inset-iphone-landscape', { ...devices['iPhone 13 landscape'], viewport: { width: 844, height: 340 } }, { top: 0, bottom: 21, left: 47, right: 47 }, '17px'],
    ['inset-ipad-mini', devices['iPad Mini'], { top: 24, bottom: 20, left: 0, right: 0 }, '17px'],
    ['inset-ipad', devices['iPad Pro 11'], { top: 24, bottom: 20, left: 0, right: 0 }, '17px'],
  ]) {
    const ctx = await newContext(device); const page = await ctx.newPage(); await page.goto(copy(name, insets));
    await page.evaluate(s => { document.documentElement.style.fontSize = s; }, size); await page.addStyleTag({ content: iosTokens }); await page.waitForTimeout(300);
    const bad = await page.evaluate(({ top, bottom, left, right }) => {
      const out = [], W = innerWidth, H = innerHeight; scrollTo(0, 0);
      const firstInk = [...document.querySelectorAll('.tabbar-item, .nav-item, .topbar > *, .content > * , .sidebar > *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
      for (const e of firstInk) { const r = e.getBoundingClientRect(); if (r.width === 0) continue;
        if (r.top < top - 0.5 && r.bottom > 0) out.push(`${e.className || e.tagName} top ${Math.round(r.top)} < ${top}`);
        if (r.left < left - 0.5) out.push(`${e.className || e.tagName} left ${Math.round(r.left)} < ${left}`);
        if (r.right > W - right + 0.5) out.push(`${e.className || e.tagName} right ${Math.round(r.right)} > ${W - right}`);
        if (e.closest('.tabbar') && r.bottom > H - bottom + 0.5) out.push(`${e.className} bottom ${Math.round(r.bottom)} > ${H - bottom}`); }
      return [...new Set(out)].slice(0, 4); }, insets);
    bad.forEach(b => fail(`${name} under the safe area: ${b}`));
    const probe = await page.evaluate(({ bottom }) => { // a toast fixed at var(--bottom-bar-h) clears the home indicator and the bar
      document.body.insertAdjacentHTML('beforeend', '<div id="probe" style="position:fixed;left:0;right:0;height:10px;bottom:var(--bottom-bar-h)"></div>');
      const p = document.getElementById('probe').getBoundingClientRect(), bar = document.querySelector('.tabbar'), b = bar.getBoundingClientRect();
      const barAtBottom = getComputedStyle(bar).display !== 'none' && b.top > 0;
      return p.bottom <= innerHeight - bottom + 0.5 && (!barAtBottom || p.bottom <= b.top + 0.5); }, insets);
    if (!probe) fail(`${name}: a toast at var(--bottom-bar-h) sits under the home indicator or the tab bar`);
    if (insets.top) { // a fixed band of page colour under the status bar (elementFromPoint can't see ::before, so read its style)
      const covered = await page.evaluate(top => { const s = getComputedStyle(document.body, '::before'); return s.position === 'fixed' && parseFloat(s.height) >= top - 0.5 && Number(s.zIndex) > 10; }, insets.top);
      if (!covered) fail(`${name}: nothing backs the status bar when the page scrolls`); }
    if (name === 'inset-iphone-landscape' && !await page.locator('.tabbar').isVisible()) fail('a landscape iPhone (844 wide) gets the sidebar, not the tab bar');
    await ctx.close();
  }
  rmSync(dir, { recursive: true, force: true });
}

// Forced colours when the page forces a theme the system palette doesn't match: tick and knob still take HighlightText.
for (const [theme, scheme] of [['dark', 'light'], ['light', 'dark']]) {
  const { ctx, page } = await open({}, { forcedColors: 'active', colorScheme: scheme }, theme);
  const r = await page.evaluate(() => { const box = document.createElement('div'); box.innerHTML = '<input type="checkbox" class="checkbox" checked><input type="checkbox" class="switch" checked>'; document.querySelector('.content').append(box);
    const [cb, sw] = box.children; const hl = getComputedStyle(document.querySelector('.menu-item[data-active]')).color;
    return { tick: getComputedStyle(cb, '::after').backgroundColor, knob: getComputedStyle(sw, '::after').backgroundColor, hl }; });
  if (r.tick !== r.hl || r.knob !== r.hl) fail(`forced colours, page ${theme} on a ${scheme} palette: tick or knob is not HighlightText (${JSON.stringify(r)})`);
  await ctx.close();
}

// Forced colours, light and dark: edges and states drawn with shadows or fills must be replaced.
for (const [scheme, contrast] of [['light', 'no-preference'], ['dark', 'no-preference'], ['light', 'more'], ['dark', 'more']]) {
  const { ctx, page } = await open({}, { forcedColors: 'active', colorScheme: scheme, contrast }, null);
  await page.focus('#client');
  const r = await page.evaluate(() => {
    const q = s => getComputedStyle(document.querySelector(s)); const row = document.querySelector('.menu-item[data-active]');
    return {
      menuOutline: q('.menu').outlineStyle, navOutline: q('.nav-item[aria-current]').outlineStyle, focusOutline: getComputedStyle(document.activeElement).outlineStyle,
      tabUnderline: q('.tab[aria-selected="true"]').textDecorationLine.includes('underline'),
      rowColor: getComputedStyle(row).color, rowBg: getComputedStyle(row).backgroundColor, kbdColor: getComputedStyle(row.querySelector('.kbd')).color,
      cmdMetaColor: q('.command-item[aria-selected="true"] .command-meta').color, cmdColor: q('.command-item[aria-selected="true"]').color,
      knob: (() => { const sw = document.createElement('input'); sw.type = 'checkbox'; sw.className = 'switch'; document.querySelector('.content').append(sw); const k = getComputedStyle(sw, '::after').backgroundColor, t = getComputedStyle(sw).backgroundColor; sw.remove(); return [k, t]; })(),
    };
  });
  const label = `forced-${scheme}${contrast === 'more' ? '-contrast' : ''}`;
  if (r.menuOutline !== 'solid' || r.navOutline !== 'solid' || r.focusOutline !== 'solid' || !r.tabUnderline) fail(`${label} edges missing ${JSON.stringify(r)}`);
  if (r.rowBg === r.rowColor) fail(`${label} active row text equals its fill`);
  if (r.kbdColor !== r.rowColor || r.cmdMetaColor !== r.cmdColor) fail(`${label} text inside the active row is not HighlightText`);
  if (r.knob[0] === r.knob[1]) fail(`${label} unchecked switch knob is the colour of its track`);
  await shot(page, label); await ctx.close();
}

await browser.close();
console.log(failures ? `${failures} failures` : 'ALL PASS'); process.exit(failures ? 1 : 0);
