# Sentry visual design system: value-level teardown

Captured 2026-12-08 from the getsentry/sentry repository, the production sentry.io bundle, and two screenshots of the user's own Sentry.

## 0. Sources and evidence labels

| Label | Meaning |
|---|---|
| **[REPO path@line]** | Read in getsentry/sentry at commit `5958e5a3` (master, 2026-12-08). Shorthands: `S/` = `static/packages/scraps/src/` (the Scraps design system package), `A/` = `static/app/`, `NAV/` = `static/app/views/navigation/`. |
| **[LIVE-COMPUTED]** | `getComputedStyle` in headless Chromium on the production sentry.io frontend bundle (release `frontend@dbb7a12a`), served against a local mock API. Viewport 1440x900 or 1860x965, light and dark. Styles are Sentry's; data is fake. No Sentry account or real API was used. |
| **[LIVE-THEME]** | Read from the live Emotion theme object in the same render. |
| **[BLOG url]** | Stated by Sentry in a public post or changelog. Not a spec: the main post names no hex, font or pixel value. |
| **[DOCS url]** | Sentry's public docs (docs.sentry.io, develop.sentry.dev). |
| **[DOC-REPO path]** | Guidance written in an in-repo `.mdx` design doc (Scraps "Stories"). |
| **[HTML]** | Saved DOM of the user's Feed and Issue pages. The Emotion style tags were empty, so this gives structure, inline styles and SVG attributes only. |
| **[SCREENSHOT]** | Pixel samples from the user's screenshots `feed-user.png` and `issue-user.png` (light theme). They were taken at about 0.9 browser zoom, so CSS px = screenshot px / 0.9. |
| **[INFERRED]** | My interpretation. |

Every value below was checked by a second, independent pass (66 visual claims, 49 behaviour claims) unless it is marked *single-pass*. Where the two passes disagreed, the corrected value is the one written here.

Three things to know before reading:

- **Where the code lives.** The theme moved out of `static/app/utils/theme/`. The tokens and components are now in the publishable package `@sentry/scraps` (`S/tokens/*`, `S/theme/*`, `S/<component>/*`). `static/app/components/core/*` mostly holds re-exports, snapshots and Figma links. Scraps is licensed FSL-1.1-Apache-2.0; this file holds values and short excerpts only.
- **Do not use the npm package's neutrals.** `@sentry/scraps@0.9.0` on npm ships an older, purple-tinted grey set (`#dad9de`, `#302e36`, `#6a6772`, `#f0f0f2`, shadow `#0000200f`). Master, the live app and the user's screenshots all use the near-neutral set in section 2. Use master.
- **Do not use colours sampled from the blog's images.** They are compressed marketing images. Each one is superseded by a token: `#553DB8` is really `#5827D6`, `#DFDBEF` is `#DADADC`, `#F7F6FB` is `#00002407`, `#8466FF` is `#7553FF`, `#6C02FF` is `#653DE9`.

A component-by-component catalogue of the same system sits next to this file in `sentry-scraps.md`. This file is the visual teardown.

---

## 1. Design intent [BLOG https://blog.sentry.io/sentry-has-a-bold-new-look/]

Post by Jesse Box, published 2025-11-17. The design language is called **S.C.R.A.P.S.** ("Standardized Collection of Reusable Assets & Patterns for Sentry"). In code it is `@sentry/scraps`. The internal nickname for the raised style is "chonk": token group `interactive.chonky.*`, a layering doc that says "Chonky borders", and a Figma file named "ChonkUI" [REPO S/theme/light.tsx@1180-1505; DOC-REPO A/components/core/principles/layering-and-elevation/layeringAndElevation.mdx@47,75,79]. The word does not appear in the blog.

The problem, verbatim:

- "For too long our product looked like boring enterprise software, while our brand screamed bold and irreverent."
- "These days, polish is the baseline. Every app looks good. So when we decided to redesign Sentry, we weren't chasing a sleeker UI – we were chasing something that felt like us again."
- "The result is something that's more vibrant, more tactile, and more Sentry."

The core principle, verbatim:

- "It's tactile without being flashy … **Not skeuomorphic, not minimal – something fun and interesting in between.**"
- "What would this look like if it existed inside a Sentry illustration?"

The rule that drives every control, verbatim:

- Raised things are things you press: "S.C.R.A.P.S. buttons stand taller than other elements and when pressed, recess to the surface of the page."
- Sunken things are things you type into: form elements "visually sink into the page rather than protrude. This resulted in a clear pattern where different elements have different styles based on what input they expect from the user."
- Hover: "They lift ever so slightly when hovered to greet your cursor. Real buttons don't do that, but it tells you that they're ready to be clicked."

Process: "a year and a half", a design-engineering team spun up for it, "hundreds of components", "tokens in Figma and components in code".

The in-repo layering doc gives the physical model [DOC-REPO layeringAndElevation.mdx@27-79]:

- A light source sits in front of the screen. Higher elevation means a lighter background, in light and dark mode.
- Chonky buttons are "keys protruding from a physical keyboard if you were looking at it from slightly below". Their bottom edge is a thicker bottom border.
- Four kinds of thing:
  - **Layers**: text, icons, dividers. They never get a fill, a chonky border or a shadow.
  - **Sheets**: tinted fills of negligible thickness.
  - **Slabs** (raised, thicker bottom edge) and **Wells** (sunken, thicker top edge): interactive elements. Larger buttons are thicker.
  - **Floating elements**: tooltips, overlays, modals, toasts. They cast a shadow and get no chonky border.

The two earlier changelogs set the structure:

- Navigation (2025-06-05): it "started to feel a bit cramped, especially on smaller screens … cleaner, more organized, and scalable" [BLOG https://sentry.io/changelog/new-nav-issue-views-ga/].
- Issue details (2025-02-06): "a strong information hierarchy and progressive disclosure … Sections are collapsible, while tags, breadcrumbs, and activity can expand into drawers" [BLOG https://sentry.io/changelog/new-issue-details-ui-now-available/].

The font is Rubik, which the Sentry design blog calls "our brand type" and describes as "slightly square-ish and has rounded corners" [BLOG https://sentry.design/blog/dammit-sans]. The redesign post itself names no font.

---

## 2. Colour tokens

### 2.1 Architecture [REPO S/tokens/color.tsx, S/theme/light.tsx, dark.tsx, variables.css]

1. **Primitives.** `color.<hue>.<light|dark>.<opaqueNNN|transparentNNN>`, 16 opaque and 16 transparent steps per hue, plus `color.categorical.<light|dark>.<name>`. The file is autogenerated by design engineering.
2. **Semantic tokens.** `tokens.{background, border, content, dataviz, elevation, focus, graphics, interactive, syntax}` plus `shadow.{low, medium, high}`.
3. **CSS custom properties.** The same tokens as `--scraps-*` in `S/theme/variables.css`, inside `@layer scraps.tokens`.
4. **Theme switch.** `data-color-scheme = light | dark | system` on a root element. Two extra dark variants: `data-theme-dark = ash` (lighter) or `midnight` (darker). The user's pages carry `class="theme-system"` [HTML].

Naming trap: Sentry's `blue` primitive family **is** the purple. There is no separate purple ramp. `accent` = `blue` = `#7553FF`.

Transparent tokens are 8-digit hex (RRGGBBAA). Most of Sentry's hover, selected and border tints are translucent, so they adapt to whatever sits under them.

### 2.2 Neutrals [REPO S/theme/light.tsx, dark.tsx; confirmed LIVE-THEME and SCREENSHOT]

| Token | Light | Dark (default) | Role |
|---|---|---|---|
| `background.primary` | `#FFFFFF` | `#2D2B30` | Cards, tables, the page body, the nav rail |
| `background.secondary` | `#F8F8F9` | `#232125` | Top bar, secondary nav, table header, issue event column |
| `background.tertiary` | `#F1F1F2` | `#1A191C` | Skeleton blocks, deepest layer |
| `background.overlay` | `#FFFFFF` | `#38363B` | Tooltips, menus, popovers |
| `background.backdrop` | `#00000C40` | `#03000D4F` | Modal and drawer scrim |
| `border.primary` | `#DADADC` | `#131215` | Every container border; also the neutral button ledge |
| `border.secondary` | `#E6E6E7` | `#1A191C` | Table row dividers, menu separators, filter tokens |
| `content.primary` | `#2F2E33` | `#E6E5E7` | Body text, icons, headings |
| `content.secondary` | `#69686E` | `#B4B1B6` | Muted text, labels, table headers, idle nav |
| `content.headings` | `#181225` | `#FFFFFF` | In practice: the label colour of raised buttons |
| `content.disabled` | `#86858B` | `#939097` | Disabled text |
| `interactive.link.neutral.rest / hover / active` | `#69686E` / `#5A595F` / `#4C4A50` | `#B4B1B6` / `#C3C1C6` / `#D4D3D6` | Nav links, tabs |

Notes:

- Headings use `content.primary` `#2F2E33`, not `content.headings` [REPO S/text/heading.tsx@96-101]. `#181225` shows up as button ink. The user's issue title "Error" samples `#2F2E33` [SCREENSHOT].
- The light neutrals are almost achromatic with a faint violet lean (`#2F2E33`, `#69686E`, `#DADADC`). [INFERRED]
- In dark mode, borders are **darker** than the surfaces they separate (`#131215` on `#2D2B30`). They read as grooves, not rims. [INFERRED from the table]

Primitive ramps, light, for building extra steps [REPO S/tokens/color.tsx@1498-1747, @280-528]:

| step | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 1000 | 1100 | 1200 | 1300 | 1400 | 1500 | 1600 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| neutral opaque | `#F8F8F9` | `#F1F1F2` | `#E6E6E7` | `#DADADC` | `#CDCCD0` | `#BFBFC2` | `#B1B0B4` | `#A1A0A5` | `#86858B` | `#78767C` | `#69686E` | `#5A595F` | `#4C4A50` | `#3D3C41` | `#2F2E33` | `#181225` |
| neutral transparent | `#00002407` | `#0000120E` | `#00000A19` | `#00000E25` | `#05001433` | `#00000C40` | `#03000D4F` | `#03000D5F` | `#02000D7A` | `#04000B89` | `#02000A97` | `#020009A6` | `#030008B5` | `#010007C3` | `#010006D1` | `#060014ED` |
| blue (accent) opaque | `#F7F7FF` | `#EDEEFF` | `#E2E2FF` | `#D4D3FF` | `#C5C3FF` | `#B7B2FF` | `#A79EFF` | `#988AFF` | `#7F66FF` | `#7553FF` | `#653DE9` | `#5827D6` | `#4C0FC0` | `#3F00A7` | `#31008B` | `#24006C` |
| blue transparent | `#0000F008` | `#0008F012` | `#1010F81F` | `#1008F82E` | `#5048F854` | `#1808F84F` | `#1800F861` | `#2000F875` | `#3008F89E` | `#4010F8B8` | `#6038E8F7` | `#4008D0E0` | `#4808C0FA` | `#3F00A7` | `#31008B` | `#200068FC` |

The opaque neutral ramp is the light text-and-border scale. The transparent neutral ramp is the hover-and-press scale. The opaque blue ramp is the accent; the transparent blue ramp is selection.

### 2.3 Accent and how it is rationed [REPO S/theme/light.tsx, dark.tsx]

One accent, **`#7553FF`** ("blurple"). It is the same in light and dark for fills.

| Role | Token | Light | Dark |
|---|---|---|---|
| Primary button face; vibrant callout blocks | `background.accent.vibrant` | `#7553FF` | `#7553FF` |
| Primary button ledge | `interactive.chonky.embossed.accent.chonk` | `#5827D6` | `#120539` |
| Accent text, links at rest | `content.accent`, `interactive.link.accent.rest` | `#653DE9` | `#ABA8F8` |
| Link hover / active | `interactive.link.accent.hover / .active` | `#5827D6` / `#4C0FC0` | `#BCBAFD` / `#CFCEFF` |
| Focus ring | `focus.default` | `#7553FF` | `#7553FF` |
| Accent borders | `border.accent.muted / moderate / vibrant` | `#D4D3FF` / `#B7B2FF` / `#7553FF` | `#4C39A5` / `#7553FF` / `#7553FF` |
| Tinted info fills (badges, alerts, toasts) | `background.transparent.accent.muted` | `#0008F012` | `#4828B894` |
| Selected nav item, selected tab, current rail tile | `interactive.transparent.accent.selected.background.rest / hover / active` | `#0000F008` / `#0008F012` / `#1010F81F` | `#5828F05E` / `#4828B894` / `#402898D1` |
| Hairline around a selected item | `border.transparent.accent.muted` | `#1008F82E` | `#6048D0C9` |
| Unread dots, first chart series | `graphics.accent.vibrant`, `dataviz.semantic.accent` | `#7553FF` | `#9A94F1` (graphics) / `#7553FF` (dataviz) |
| Syntax: function, operator, property | `syntax.*` = `content.accent` | `#653DE9` | `#ABA8F8` |

Where purple appears on the two screens the user likes [SCREENSHOT]:

- Feed: the "Save as" button, the unread dots, the current rail tile and "Feed" row tint, the `unresolved` value in the search token.
- Issue page: the "Resolve" button, the "Events (total)" stat label, the selected "Events" tab text and tint.

Everything else is grey. In a partial grep of the repo, neutral tokens are used about five times as often as accent tokens (`content.secondary` 258, `border.primary` 169 against `content.accent` 51) [REPO grep, *single-pass*, indicative only].

Note how selection is drawn: a 3% blue wash plus an 18% blue hairline (`#0000F008` + `#1008F82E`). On white that composites to `#F7F7FF` with a `#CDCBFE` edge; on `#F8F8F9` to `#F0F0F9` with `#C8C6F9` [SCREENSHOT, composites checked].

### 2.4 Status colours [REPO S/theme/light.tsx, dark.tsx]

Each status has four forms. The vibrant fills are fully saturated and carry a dark ledge when they are buttons.

| Status | Vibrant fill (light / dark) | Ledge (light / dark) | Text on fill | Muted tint (light / dark) | Text colour (light / dark) | Border moderate (light / dark) |
|---|---|---|---|---|---|---|
| accent | `#7553FF` / `#7553FF` | `#5827D6` / `#120539` | `#FFFFFF` | `#0008F012` / `#4828B894` | `#653DE9` / `#ABA8F8` | `#B7B2FF` / `#7553FF` |
| danger | `#FF002B` / `#FF002B` | `#C10000` / `#330000` | `#FFFFFF` | `#F828081C` / `#F8000033` | `#D50000` / `#F6938C` | `#FF978F` / `#FF002B` |
| warning | `#FFCE00` / `#FFCE00` | `#D59600` / `#260900` | `#000000` | `#E0B01030` / `#E8380029` | `#A45200` / `#FFCE00` | `#EDCA60` / `#CA9B00` |
| success | `#00F261` / `#00F261` | `#007800` / `#001F00` | `#000000` | `#00B8001C` / `#00F8001F` | `#008900` / `#5ECE73` | `#7CD88A` / `#00A719` |
| promotion | `#FC5CB4` / `#FF45A8` | `#B5006F` / `#2D0017` | `#000000` | `#F000901A` / `#F800782E` | `#C8007E` / `#EA95B9` | `#FF93CE` / `#C9598E` |

Rules visible in the tokens [INFERRED]:

- Text never uses the vibrant fill. There is a separate, darker text step (`#D50000`, `#A45200`, `#008900`).
- Yellow, green and pink fills take **black** text. Purple and red fills take white.
- Error level in lists is not red. It is categorical orange `#FF9838` (`theme.level.orange`). Fatal is `#C10000` [REPO A/components/events/errorLevel.tsx; S/theme/theme.tsx@797].

### 2.5 Interactive tints [REPO S/theme/light.tsx@1595-1781]

| Token | Light | Dark | Used for |
|---|---|---|---|
| `interactive.transparent.neutral.background.hover` | `#00002407` | `#EBD8FF0D` | Hover on nav tiles, nav rows, menu items, tabs |
| `interactive.transparent.neutral.background.active` | `#0000120E` | `#E7DBFF15` | Press on the same |
| `border.transparent.neutral.muted` | `#00000E25` | `#EFE4FF30` | Hairline that appears on hover |
| `interactive.transparent.accent.background.active` | `#0008F012` | `#402898D1` | Press on nav tiles and rows |
| Transparent button hover / press (`colors.gray100 / gray200`) | `#0000120E` / `#00000A19` | `#E7DBFF15` / `#EDE4FF1C` | "Give Feedback", collapse buttons |
| `interactive.disabled` | `0.6` | `0.6` | Disabled opacity |

Live, the transparent button hover is `rgba(0,0,18,0.055)` and press `rgba(0,0,10,0.098)` [LIVE-COMPUTED]. The dark-mode neutral tints are lavender-white, not grey.

### 2.6 Chart palette [REPO S/tokens/color.tsx@531-712, S/theme/theme.tsx@248-639]

Categorical primitives:

| name | light | dark |
|---|---|---|
| blurple | `#7553FF` | `#7553FF` |
| purple | `#5533B2` | `#5D3EB2` |
| indigo | `#3A1873` | `#50219C` |
| plum | `#7C2282` | `#7C2282` |
| magenta | `#B82D90` | `#B0009C` |
| pink | `#F0369A` | `#F0369A` |
| salmon | `#FA6769` | `#FA6769` |
| orange | `#FF9838` | `#FF9838` |
| yellow | `#FFD00E` | `#FFD00E` |
| lime | `#BACE05` | `#BACE05` |
| green | `#67C800` | `#67C800` |

Only indigo, purple and magenta change in dark mode.

Series order grows by insertion, so a series keeps its hue family as more series are added [REPO S/theme/theme.tsx@250-423]:

```
1:  blurple
2:  blurple indigo
3:  blurple indigo pink
4:  blurple indigo pink orange
5:  blurple indigo pink orange yellow
6:  blurple indigo pink orange yellow green
7:  blurple purple indigo pink orange yellow green
8:  blurple purple indigo plum pink orange yellow green
9:  blurple purple indigo plum magenta pink orange yellow green
10: blurple purple indigo plum magenta pink salmon orange yellow green
11: blurple purple indigo plum magenta pink salmon orange yellow lime green
12-18: the 11 repeat from blurple
```

`theme.chart.getColorPalette(n)` returns n+1 colours. The code flags this as a known off-by-one; newer widgets call it with `n - 1` [REPO S/theme/theme.tsx@612-634].

Semantic chart colours [REPO S/theme/light.tsx@833-890]:

| token | light | dark | use |
|---|---|---|---|
| `dataviz.semantic.neutral` | `#A1A0A5` | `#8C8397` | "Other" series, previous period |
| `dataviz.semantic.accent` | `#7553FF` | `#7553FF` | highlighted series |
| `dataviz.semantic.good` | `#58CD6F` | `#5ECE73` | good outcomes |
| `dataviz.semantic.meh` | `#FFCE00` | `#FFCE00` | less than ideal |
| `dataviz.semantic.bad` | `#C10000` | `#FF002B` | bad outcomes, annotations |
| `dataviz.semantic.release` | `#86858B` | `#A3A0A6` | release lines |
| `dataviz.semantic.other` | `#DADADC` | `#524F55` | aggregated remainder; grey bars |

Sequential "magma" scales for heatmaps [REPO S/theme/light.tsx@892-918, *single-pass*]:

- Light, 5 steps: `#F6E5B4 #FFD00E #FF9838 #F0369A #7553FF`.
- Light, 7 steps: `#F6E5B4 #FFD00E #FF9838 #FF615D #D9008D #7C2282 #3A1873`.
- Dark, 5 steps: `#402C91 #7C2282 #F0369A #FA6769 #FFD00E`. Light runs pale to dark; dark runs dark to bright, so the low end always sits near the background.

---

## 3. Typography

### 3.1 Families [REPO S/tokens/typography.tsx@10-14; LIVE-COMPUTED]

```css
--font-sans: Rubik, 'scraps-fallback-sans', 'Avenir Next', sans-serif;
--font-mono: 'Roboto Mono', 'scraps-fallback-mono', Monaco, Consolas, 'Courier New', monospace;
/* the live bundle adds "Helvetica Neue" before sans-serif and Menlo before Monaco */
```

- Both are self-hosted variable woff2 files (`rubik-variable.*.woff2`, `roboto-mono-variable.*.woff2`) [LIVE-COMPUTED].
- Rubik is declared with weight axis `400 600` "so semibold isn't synthesized", with `ascent-override: 93.5%; descent-override: 23%; line-gap-override: 0%` [REPO static/packages/scraps/fonts.css@1-12, *single-pass*].
- `scraps-fallback-sans` is a metric-matched Arial: `size-adjust` 103.18287% for 400-499 and 106.80257% for 500-599 [REPO fonts.css@152-184, *single-pass*].
- Body: Rubik 14px, line-height 1.4 (19.6px), weight 400, colour `#2F2E33`, antialiased [LIVE-COMPUTED; REPO static/packages/scraps/reset.css@17-26].

### 3.2 Scale and weights [REPO S/tokens/typography.tsx]

```
font.size      xs 11px  sm 12px  md 14px  lg 16px  xl 20px  2xl 24px  3xl 32px  4xl 40px
lineHeight     compressed 1   default 1.2   comfortable 1.4   fixed 1rem
weight sans    regular 400    medium 500        (no 600, no 700)
weight mono    regular 425    medium 500
```

- **Two weights only.** The `bold` prop on Text and Heading means 500 [REPO S/text/text.tsx@253-258].
- Monospace regular is 425, a hair heavier than 400, so code does not look thin next to Rubik.
- `Text` and `Heading` set `text-box-edge: text text; text-box-trim: trim-both`, so line boxes are trimmed and the gap between text blocks is pure gap [REPO S/text/text.tsx@268-269].

Heading defaults, all weight 500, colour `#2F2E33` [REPO S/text/heading.tsx@133-150]:

| as | size |
|---|---|
| h1 | 24px |
| h2 | 20px |
| h3 | 16px |
| h4 | 14px |
| h5 | 12px |
| h6 | 11px |

### 3.3 Sizes seen in the product [LIVE-COMPUTED unless tagged]

| Element | Size / weight | Colour |
|---|---|---|
| Body, table cells, counts | 14px / 400 | `#2F2E33` |
| Button labels md/sm | 14px / 500, line-height 16px | `#181225` (neutral), `#FFFFFF` (primary) |
| Button labels xs | 12px / 500 | same |
| Issue row title | 14px / 500 (the 16px on the wrapper is overridden by the inner `GroupTitle`) | `#2F2E33` |
| Issue row meta line | 12px / 400, line-height 14.4px | `#69686E` |
| Table header cells (stream) | 12px / 500 | `#69686E` |
| Table header cells (Scraps Table default) | 14px / 500 [REPO S/table/table.tsx@279-282] | `#69686E` |
| Rail labels | 11px / 500, letter-spacing -0.05em (-0.55px) | `#69686E` |
| Secondary nav header title "Issues" | 14px / 500 [REPO NAV/secondary/components.tsx@350-371] | `#2F2E33` |
| Secondary nav section title "Autofix" | 14px / 500 | `#2F2E33` |
| Issue page title "Error" | 16px / 500, line-height 1.4 [REPO A/components/core/entityHeader/entityHeaderTitle.tsx@155-160; LIVE 16px/22.4px] | `#2F2E33` |
| Issue header stat label "Events (total)" | 12px / 500 | `#653DE9` |
| Issue header stat value | 16px / 500, tabular-nums | `#2F2E33` |
| Fold-section titles ("Highlights", "Activity") | 16px / 500 [REPO A/views/issueDetails/foldSection.tsx@190-243] | `#2F2E33` |
| Side panel section headers | 14px / 500 | `#2F2E33` |
| Dashboard widget title | 16px / 500, line-height 1.2 | `#2F2E33` |
| Tooltip text | 12px, line-height 1.2 | `#2F2E33` |
| Chart legend labels | 11px / 400 | |
| Stack-frame code | 13px Roboto Mono, line-height 18.57px | |
| Keycaps | 12px Roboto Mono / 500 | `#69686E` (debossed) |

[INFERRED] 14px is the working size. Hierarchy comes from 500 vs 400 and from `#2F2E33` vs `#69686E`, not from large type. The biggest text inside the app chrome is 16px; 20px+ appears in empty states and dashboard big numbers.

Case: the repo moved to sentence case for "all headings, CTAs and labels (including chart titles, chart axes, chart legends, table titles, table column headers…)" and says to remove `text-transform: uppercase` [DOC-REPO A/components/core/principles/content-and-voice/contentAndVoice.mdx@91-97]. The lint rule for it is switched off until old Title Case copy is migrated [REPO decisionModelLinter.config.ts@720-721]. develop.sentry.dev still says Title Case [DOCS https://develop.sentry.dev/frontend/sentry-voice/]. The shipped UI mixes both ("Give Feedback", "Save as").

---

## 4. Spacing, radius, sizes

### 4.1 Scales [REPO S/tokens/size.tsx]

```
space      0 0   2xs 2px   xs 4px   sm 6px   md 8px   lg 12px   xl 16px   2xl 24px   3xl 32px
radius     0 0   2xs 3px   xs 4px   sm 5px   md 6px   lg 8px    xl 12px   2xl 16px   full 999px
border     md 1px   lg 1.5px   xl 2px   2xl 4px
elevation  sm 1px   md 2px   lg 4px   xl 6px          (shadow y-offsets)
size       2xs 48  xs 64  sm 80  md 128  lg 256  xl 512  2xl 640  3xl 768  4xl 960  5xl 1024  6xl 1280  7xl 1440
```

- The space scale stops at 32px. There is no 40, 48 or 64 token.
- The radius scale steps by 1px at the small end (3, 4, 5, 6, 8). Radius follows control height, so each size has its own corner.

### 4.2 Control sizes (`theme.form`) [REPO S/theme/theme.tsx@177-211]

| size | height | font | line-height | padding (v / h) | radius |
|---|---|---|---|---|---|
| md | 36px | 14px | 1rem | 12 / 16 | 8px |
| sm | 32px | 14px | 1rem | 8 / 12 | 6px |
| xs | 28px | 12px | 1rem | 6 / 8 | 5px |

Buttons add a fourth size, `zero` (24px, 12px font, padding `4px 6px`, radius 4px). Radius is about 20% of height at every size: 8/36, 6/32, 5/28, 4/24. Never a pill. [INFERRED from the table]

### 4.3 Breakpoints [REPO S/tokens/size.tsx@47-106]

```
viewport   2xs 0   xs 500   sm 800   md 992   lg 1200   xl 1440   2xl 2560
container  zero 0  3xs 320  2xs 384  xs 448  sm 512  md 576  lg 640  xl 768  2xl 896  3xl 1024  4xl 1152  5xl 1280
```

Most layout switches use **container queries** on `#main` (`containerType="inline-size"`), not the window width [REPO A/views/organizationLayout/index.tsx@120-136]. So page padding and table columns follow the content width, which changes when the side panels open or close.

### 4.4 Layout constants [REPO NAV/constants.tsx; A/views/issueDetails/groupDetailsLayout.tsx]

| Constant | Value |
|---|---|
| Primary rail width | 74px |
| Header height (rail, secondary nav, top bar) | 49px (48 + 1px border) |
| Secondary nav width | 190px default, resizable 150-450px |
| Issue side panel | 325px |
| Issue content inset `--issue-details-inset` | 16px |
| Page body padding | 12px from a 768px container, `12px 16px` from 1024px |
| Dashboard grid | 6 columns (2 below 800px), 120px rows, 16px gaps, max 30 widgets |
| Toast width | `min(400px, calc(100vw - 60px))` |
| Command palette | 608px wide [LIVE-COMPUTED] |

The user's screenshot measures the rail and header at about 69px and 44px in CSS terms, against 74px and 49px in the repo and the live render. Every other element in the screenshot fits 0.9 zoom exactly. The cause was not found. Use 74 / 49.

---

## 5. Borders, shadows and elevation

### 5.1 Borders

- One border width: 1px (`border.md`). Thicker values (1.5, 2, 4px) exist for special marks: the switch track's 2px top edge, the 4px accent highlight on the nav expand tab [REPO S/switch/switch.tsx@35-44; NAV/primary/components.tsx@415-453].
- Containers use `border.primary` `#DADADC`. Repeated rows inside a container use the lighter `border.secondary` `#E6E6E7`.
- Hover hairlines are translucent (`#00000E25`), so they read the same on white and on `#F8F8F9`.
- Nav links draw their border on an `::after` overlay (`inset: 0; border: 1px solid transparent; border-radius: inherit`), so a border appearing on hover never shifts layout [REPO NAV/secondary/components.tsx@1342-1387].

### 5.2 Shadow strings [REPO S/theme/variables.css@73-75, @342-344; LIVE-THEME]

**No Sentry shadow has blur.** Every one is a hard offset.

```css
/* light */
--shadow-low:    0px 1px 0px 0px #0000120E;
--shadow-medium: 0px 2px 0px 1px #00002407, 0px 1px 0px 0px #00002407;
--shadow-high:   0px 4px 0px 2px #00002407, 0px 1px 0px 1px #00002407;
/* dark (also ash, midnight) */
--shadow-low:    0px 1px 0px 0px #03000D5F;
--shadow-medium: 0px 2px 0px 1px #00000A19, 0px 1px 0px 0px #00000A19;
--shadow-high:   0px 4px 0px 2px #00000A19, 0px 1px 0px 1px #00000A19;
```

### 5.3 Who gets which depth

| Kind | Treatment | Examples | Source |
|---|---|---|---|
| Slab (raised) | Face lifted over a ledge in a darker shade (section 9) | Buttons, split buttons, select triggers, page filters, segmented-control segments, switch knob, pagination | [REPO S/button/styles.tsx@148-227] |
| Well (sunken) | Faint fill `#00002407`, 1px `#DADADC` border, `inset 0 1px 0 0 #DADADC` | Text input, search bar, textarea, comment box, switch track | [REPO S/input/inputStyles.tsx@20-57] |
| Chip | White, 1px `#DADADC`, `0 1px 0 0 #DADADC` (1px ledge, does not move) | Read-only query chips | [REPO S/chip/chip.tsx, *single-pass*] |
| Floating, small | `background.overlay`, 1px `#DADADC`, radius 6px, `box-shadow: 0 2px 0 #DADADC` | Tooltip, dropdown menu, select list | [REPO S/overlay.tsx@112-124] |
| Floating, large | `shadow.medium` or `shadow.high` + border | Toast (`medium`, radius 8px), command palette (`high`, radius `12px 12px 6px 6px`) | [REPO S/toast/toast.tsx; LIVE-COMPUTED] |
| Flat | Border only, no shadow | Tables, dashboard widgets, panels, cards, tags, badges, nav tiles | [REPO S/table/table.tsx@194-232; A/views/dashboards/widgets/widget/widget.tsx@154-184] |

Dark menus: bg `#38363B`, 1px `#131215`, `box-shadow: #131215 0 2px 0 0` [LIVE-COMPUTED].

[INFERRED] The floating drop is drawn in the border colour, so a menu looks like a thicker-bottomed card, not a glowing layer. A chart tooltip is the one place with a 3-layer stack (section 14.4).

---

## 6. Motion

Tokens [REPO S/theme/theme.tsx@26-68; LIVE-THEME]:

```css
--duration-fast: 120ms;  --duration-moderate: 160ms;  --duration-slow: 240ms;
--ease-smooth: cubic-bezier(0.72, 0, 0.16, 1);
--ease-snap:   cubic-bezier(0.8, -0.4, 0.5, 1);     /* negative y1: a small dip before the move */
--ease-enter:  cubic-bezier(0.24, 1, 0.32, 1);
--ease-exit:   cubic-bezier(0.64, 0, 0.8, 0);
/* springs (framer-motion): fast {stiffness 1400, damping 50}, moderate {1000, 50}, slow {600, 50} */
/* spring fast as CSS [LIVE-THEME]: 350ms linear(0, 0.4005, 0.8613, 1.0429, 1.0528, 1.0214, 1.0015, 0.9965, 0.9977, 0.9994, 1, 1) */
```

Where each is used:

| What | Transition | Source |
|---|---|---|
| Button press and hover lift | `transform 120ms cubic-bezier(0.8, -0.4, 0.5, 1)` on the face and label only | [REPO S/button/styles.tsx@183,201; LIVE-COMPUTED] |
| Input focus | `border 120ms smooth, box-shadow 120ms smooth` | [REPO S/input/inputStyles.tsx@32] |
| Radio dot | `all 160ms smooth`, grows from opacity 0 / scale 0.75 | [REPO S/radio/radio.tsx@8-17,50-59] |
| Switch track and knob | spring moderate; icons spring fast | [REPO S/switch/switch.tsx@45-60] |
| Tooltip | in: opacity 0→1, spring 0.2s; out: opacity 0, scale 0.95, delay 0.1s | [REPO S/overlay.tsx@38-43] |
| Footer popovers (What's New) | opacity 0, scale 0.98 → 1, `160ms enter` | [REPO NAV/primary/components.tsx@575-610, *single-pass*] |
| Secondary panel group switch | x −6 → 0, opacity 0 → 1, 60ms | [REPO NAV/secondary/components.tsx@184-192, *single-pass*] |
| Nav section collapse | spring, damping 50, stiffness 600, visualDuration 0.4 | [REPO NAV/secondary/components.tsx@773-819, *single-pass*] |
| Rail tiles | `transition: none` (instant) | [REPO NAV/primary/components.tsx@503] |
| Widget actions reveal | `opacity 0.1s` (hide is instant) | [REPO A/views/dashboards/widgets/widget/widget.tsx@150-151,175-181] |
| Issue action bar background on resolve | `background 0.3s ease-in-out` | [REPO A/views/issueDetails/header/groupActionBar.tsx@88] |

Guidance [DOC-REPO A/components/core/principles/motion/motion.mdx@33-39]: "think clacking keyboards, satisfying switches, and tactile toggles". Fast is for "stateful micro-interactions like movement (button press, switch toggle)". "Frequent interactions, such as keyboard interactions and repetitive daily workflows, should avoid animation all together."

Reduced motion is handled once, globally [REPO A/styles/global.tsx@283-294]:

```css
@media (prefers-reduced-motion) {
  *, ::before, ::after {
    animation-delay: -1ms !important; animation-duration: 0ms !important;
    animation-iteration-count: 1 !important; background-attachment: initial !important;
    scroll-behavior: auto !important; transition-duration: 0s !important; transition-delay: 0s !important;
  }
}
```

This covers the button's `::after` face. Under reduced motion the lift still changes on hover and press, but instantly [LIVE-COMPUTED]. Framer is wrapped in `<MotionConfig reducedMotion="user">` [REPO A/main.tsx@50].

---

## 7. Layering (z-index) [REPO S/theme/theme.tsx@144-175]

```js
{ initial:1, truncationFullValue:10, header:1000, dragHandle:1000, dropdown:1001, stickyHeader:1002,
  widgetBuilderDrawer:1016, sidebarPanel:1019, sidebar:1020, sentryErrorEmbed:1090,
  drawer:9999, modal:10000, toast:10001, hovercard:10002, tooltip:10003 }
```

The top bar sits at 1018 (`sidebarPanel - 1`), the nav at 1019 [REPO NAV/topBar.tsx; NAV/index.tsx@115-148].

---

## 8. Focus

One ring everywhere [REPO S/theme/theme.tsx@774-782]:

```ts
focusRing(baseShadow = `0 0 0 0 ${tokens.background.primary}`) => ({
  outline: 'none',
  boxShadow: `${baseShadow}, 0 0 0 2px ${tokens.focus.default}`,   // #7553FF, light and dark
})
```

- 2px, `#7553FF`, zero offset, drawn as a box-shadow. `:focus-visible` only for buttons, tabs, radios and nav. Inputs ring on plain `:focus` and `:focus-within` [REPO S/input/inputStyles.tsx@57].
- Inputs keep their inset line under the ring: `inset 0 1px 0 0 #DADADC, 0 0 0 2px #7553FF`.
- Neutral raised buttons trace the ring around face **and** ledge, as one outline: `0 var(--button-lift) 0 0 <chonk>, 0 var(--button-lift) 0 2px #7553FF, 0 0 0 2px #7553FF` on `::after` [REPO S/button/styles.tsx@118-128].
- Filled buttons (primary, danger) get a `2px dotted #FFFFFF` border inside the face. Warning gets `2px dotted #000000` [REPO S/button/styles.tsx@112-140].
- Tabs use an inset ring: `inset 0 0 0 2px #7553FF` [REPO S/tabs/tab.tsx].
- Menu items show keyboard focus by tint only (`#00002407` over white, about 1.06:1) [REPO S/menu/menu.tsx@244-255].
- Invalid fields use `focus.invalid` `#FF002B`.

Contrast (WCAG 2.x, recomputed by the second pass):

| Pair | Ratio |
|---|---|
| `#2F2E33` on `#FFFFFF` | 13.47 [INFERRED: computed by the critic pass] |
| `#69686E` on `#FFFFFF` / `#F8F8F9` | 5.52 / 5.20 |
| `#DADADC` (field and checkbox edge) on `#FFFFFF` | 1.40 (fails the 3:1 non-text minimum) [INFERRED: computed by the critic pass] |
| `#653DE9` on `#FFFFFF` | 6.18 |
| `#FFFFFF` on `#7553FF` | 4.73 |
| `#FFFFFF` on `#FF002B` | 3.97 (fails 4.5 for normal text) |
| Focus ring `#7553FF` on dark `#2D2B30` | 2.96 (just under the 3:1 non-text minimum) |
| `#B4B1B6` on dark `#2D2B30` | 6.60 |

---

## 9. The tactile button system

This is the thing the user calls "3D", "Duolingo" and "tactile". It is one mechanism, used by every raised control.

### 9.1 Construction [REPO S/button/styles.tsx@148-227; LIVE-COMPUTED; SCREENSHOT]

- The `<button>` itself is transparent: `border: none; background: none`. Its box never moves, so the hit area and layout stay put.
- **`::before` is the ledge** ("chonk"): it fills the whole box in the ledge colour. It never moves.
- **`::after` is the face**: background = face colour, `1px solid` border in the ledge colour, lifted by `transform: translateY(calc(-1 * var(--button-lift)))`.
- **The label** is the last child `<span>`, `z-index: 1`, lifted by the same transform. A bare text node would be painted under the face and vanish.
- At rest you see 3 CSS px of ledge under the face at md/sm: the 1px border plus the 2px lift. The screenshot shows exactly three rows of `#5827D6` under "Save as" and "Resolve" [SCREENSHOT].
- The face pokes `lift` px above the layout box. Leave room above a button row inside `overflow: hidden` parents. [INFERRED]

### 9.2 Sizes [REPO S/button/styles.tsx@296-338; LIVE-COMPUTED]

| size | height | font | padding | radius | rest lift | hover lift | icon | icon gap |
|---|---|---|---|---|---|---|---|---|
| md (default) | 36px | 14px / 500 / 16px | `8px 16px` | 8px | 2px | 3px | 14px | 8px |
| sm | 32px | 14px / 500 | `8px 12px` | 6px | 2px | 3px | 14px | 8px |
| xs | 28px | 12px / 500 | `6px 8px` | 5px | 1px | 2px | 12px | 6px |
| zero | 24px | 12px / 500 | `4px 6px` | 4px | 0px | 1px | 12px | 6px |

Icon-only buttons are square: `padding: 0; min-width: <height>` [REPO S/button/styles.tsx@154-160].

Which size goes where: page filters and the stream filter row use md; the issue action bar, the top bar and the rail footer use sm; bulk actions in the stream header and secondary toolbars ("Copy as", "Display", "Edit") use xs [REPO A/views/issueDetails/actions/index.tsx; A/views/issueList/actions/actionSet.tsx@226; LIVE-COMPUTED].

### 9.3 States [REPO S/button/styles.tsx@205-227; LIVE-COMPUTED]

| State | Selector | `--button-lift` | Notes |
|---|---|---|---|
| Rest | — | 2px (md/sm), 1px (xs), 0 (zero) | |
| Hover | `:hover` | rest + 1px | Geometry only. **No colour change.** Live: `translateY(-3px)` |
| Pressed | `:active` | 0 | Face sits flush on the ledge |
| Menu open | `[aria-expanded="true"]` | 0, `transition: none` | An open dropdown's trigger stays pressed in |
| Selected segment | `[aria-checked="true"]` | 0, `transition: none` | The chosen segment stays pressed in |
| Disabled | `:disabled`, `[aria-disabled="true"]` | 0 | `opacity: 0.6`, `cursor: not-allowed`. `aria-disabled` stays focusable for its tooltip |
| Busy | `[aria-busy="true"]` | 0 | Not dimmed. `cursor: progress`; label hidden, an indeterminate loader is centred over it |

[INFERRED] "Pressed" carries meaning: an open menu and a selected option look pushed in. The 3D is information, not decoration.

### 9.4 Variant colours [REPO S/theme/light.tsx@1260-1494, dark.tsx; LIVE-COMPUTED]

| Variant | Light face / ledge / label | Dark face / ledge / label |
|---|---|---|
| secondary (default) | `#FFFFFF` / `#DADADC` / `#181225` | `#2D2B30` / `#131215` / `#FFFFFF` |
| primary | `#7553FF` / `#5827D6` / `#FFFFFF` | `#7553FF` / `#120539` / `#FFFFFF` |
| danger | `#FF002B` / `#C10000` / `#FFFFFF` | `#FF002B` / `#330000` / `#FFFFFF` |
| warning | `#FFCE00` / `#D59600` / `#000000` | `#FFCE00` / `#260900` / `#000000` |

Ash and midnight dark variants, neutral pair: `#38363B` / `#1A191C` and `#232125` / `#000000`. Accent ledges `#190947` and `#0B022A` [REPO S/theme/ash.tsx, midnight.tsx, *single-pass*].

Tokens for success (`#00F261` / `#007800` / black) and promotion (`#FC5CB4` / `#B5006F` / black) exist, but the Button only maps primary, secondary, warning and danger.

Rules in the values [INFERRED]:

- The neutral ledge **is** the border token `#DADADC`. A default button reads as a box with a slightly thicker bottom border, not a new material.
- A filled ledge is the same hue, darker: `#7553FF` → `#5827D6`. A code comment elsewhere describes this as one fixed OKLCH lightness step (0.13) in light mode and a deep shade in dark mode [REPO A/components/core/avatarButton/avatarChonk.ts@5-35]. That rule was not re-verified; use the table values.
- In dark mode the face keeps its fill and the ledge goes almost black (`#120539`, `#330000`), so the edge reads as a shadow.

### 9.5 Flat variants [REPO S/button/styles.tsx@233-285]

| Variant | Rest | Hover | Press | Used for |
|---|---|---|---|---|
| transparent | no fill, text `#2F2E33` | `#0000120E` | `#00000A19` | "Give Feedback", collapse buttons, widget toolbar icons, edit-mode icons |
| link | text `#653DE9`, `padding: 0; height: auto` | no rule in Button (Link component uses `#5827D6`) | — | inline actions |

Dark transparent: hover `#E7DBFF15`, press `#EDE4FF1C`. No pseudo layers, no lift. Focus uses `focusRing()`.

"Give Feedback" is a `transparent`, `sm` button with a 14px `IconMegaphone` [REPO A/components/feedbackButton/feedbackButton.tsx@49-74]. It shows only its icon below 992px, because the nav switches to the mobile layout there [REPO NAV/primaryNavigationContext.tsx@123; NAV/useTopBarActionDisplay.tsx@7-15].

### 9.6 Joined groups [REPO S/button/buttonBar.tsx@14-157; A/components/pageFilters/pageFilterBar.tsx@36-116; LIVE-COMPUTED]

The env and date selectors ("My Projects | All Envs | 14D"), the Resolve split button and the rail footer are **one slab with hairline joints**, not separate bumps.

- Inner corners go to 0; only the outer ends keep the radius. `::before` and `::after` inherit the radius, so face and ledge both square off.
- Neighbours overlap by 1px so their two borders become one 1px line in the ledge colour. `ButtonBar` uses `margin-left: -1px`. `PageFilterBar` uses `transform: translateX(-n px)` on the nth child.
- The focused member is raised: `z-index: 3` in the filter bar, `.active { z-index: 2 }` in a ButtonBar.
- Vertical bars (rail footer) do the same with top/bottom radii and `margin-top: -1px`.
- The Resolve split: a primary "Resolve" plus a primary chevron button `32x32`, radius `6px 0 0 6px` and `0 6px 6px 0`. One `#5827D6` pixel column marks the join [SCREENSHOT].
- Groups sit `4px` apart in the issue action bar (`gap="xs"`) [REPO A/views/issueDetails/actions/index.tsx@574].

### 9.7 Dropdown triggers [REPO S/menu/dropdownButton.tsx]

- A trigger is a Button plus `aria-haspopup="true"` and `aria-expanded`, so it stays pressed while its menu is open.
- Chevron: `IconChevron`, muted (`#69686E`) on neutral buttons, 14px (12px at xs/zero), pointing up when open. It sits in a wrapper with `margin-left: auto; padding-left: 4px`.
- With a `prefix` (e.g. "Sort By"), the value drops to weight 400 and the prefix is 500 with a `:` after it.

### 9.8 Plain-CSS reproduction (faithful to `S/button/styles.tsx`)

```css
:root{
  --font-sans: Rubik, 'Avenir Next', sans-serif;
  --focus: #7553FF;
  --snap-fast: 120ms cubic-bezier(0.8, -0.4, 0.5, 1);
}
.btn{
  /* variant: secondary, light */
  --surface:#FFFFFF; --chonk:#DADADC; --content:#181225;
  /* size: md */
  --lift-rest:2px; height:36px; min-height:36px; padding:8px 16px; border-radius:8px; font-size:.875rem;

  --button-lift: var(--lift-rest);
  position:relative; display:inline-flex; align-items:center; justify-content:center; white-space:nowrap;
  font-family:var(--font-sans); font-weight:500; line-height:1rem;
  border:none; background:none; cursor:pointer; color:var(--content);
}
.btn.sm  {--lift-rest:2px; height:32px; min-height:32px; padding:8px 12px; border-radius:6px; font-size:.875rem}
.btn.xs  {--lift-rest:1px; height:28px; min-height:28px; padding:6px 8px;  border-radius:5px; font-size:.75rem}
.btn.zero{--lift-rest:0px; height:24px; min-height:24px; padding:4px 6px;  border-radius:4px; font-size:.75rem}

.btn.primary{--surface:#7553FF; --chonk:#5827D6; --content:#FFFFFF}
.btn.danger {--surface:#FF002B; --chonk:#C10000; --content:#FFFFFF}
.btn.warning{--surface:#FFCE00; --chonk:#D59600; --content:#000000}

/* ledge: static, fills the box (the original uses height/top/transform/box-shadow that resolve to this) */
.btn::before{ content:""; position:absolute; inset:0; background:var(--chonk); border-radius:inherit; }
/* face: floats above the layout box */
.btn::after{
  content:""; position:absolute; inset:0;
  background:var(--surface); border:1px solid var(--chonk); border-radius:inherit;
  transform:translateY(calc(-1 * var(--button-lift)));
  transition:transform var(--snap-fast);
}
/* label: markup is <button class="btn"><span>Label</span></button> */
.btn > span{
  position:relative; z-index:1; display:inherit; align-items:inherit; gap:inherit;
  overflow:hidden; white-space:nowrap;
  transform:translateY(calc(-1 * var(--button-lift)));
  transition:transform var(--snap-fast);
}
.btn:hover{--button-lift:calc(var(--lift-rest) + 1px)}
.btn:active, .btn[aria-expanded="true"], .btn[aria-checked="true"]{--button-lift:0px}
.btn[aria-expanded="true"]::after, .btn[aria-checked="true"]::after,
.btn[aria-expanded="true"] > span, .btn[aria-checked="true"] > span{transition:none}
.btn:disabled, .btn[aria-disabled="true"], .btn[aria-busy="true"]{--button-lift:0px}
.btn:disabled, .btn[aria-disabled="true"]{opacity:.6; cursor:not-allowed}
.btn[aria-busy="true"]{cursor:progress}

.btn:focus-visible{outline:none}
.btn:not(.primary):not(.danger):not(.warning):focus-visible::after{
  box-shadow:0 var(--button-lift) 0 0 var(--chonk), 0 var(--button-lift) 0 2px var(--focus), 0 0 0 2px var(--focus);
}
.btn.primary:focus-visible::after, .btn.danger:focus-visible::after{border:2px dotted #FFFFFF}
.btn.warning:focus-visible::after{border:2px dotted #000000}

/* flat variants */
.btn.transparent{color:#2F2E33}
.btn.transparent::before, .btn.transparent::after{display:none}
.btn.transparent > span{transform:none}
.btn.transparent:hover{background:#0000120E}
.btn.transparent:active{background:#00000A19}
.btn.transparent:focus-visible{box-shadow:0 0 0 0 #FFFFFF, 0 0 0 2px var(--focus)}

/* joined group */
.bar{display:inline-grid; grid-auto-flow:column; align-items:center; gap:0}
.bar > *{position:relative}
.bar > :first-child:not(:last-child){border-top-right-radius:0; border-bottom-right-radius:0}
.bar > :not(:first-child):not(:last-child){border-radius:0}
.bar > * + *{margin-left:-1px}
.bar > :last-child:not(:first-child){border-top-left-radius:0; border-bottom-left-radius:0}
.bar > :focus-visible{z-index:3}

/* dark */
[data-color-scheme=dark] .btn        {--surface:#2D2B30; --chonk:#131215; --content:#FFFFFF}
[data-color-scheme=dark] .btn.primary{--surface:#7553FF; --chonk:#120539}
[data-color-scheme=dark] .btn.danger {--surface:#FF002B; --chonk:#330000}
[data-color-scheme=dark] .btn.warning{--surface:#FFCE00; --chonk:#260900; --content:#000000}
[data-color-scheme=dark] .btn.transparent{color:#E6E5E7}
[data-color-scheme=dark] .btn.transparent:hover{background:#E7DBFF15}
[data-color-scheme=dark] .btn.transparent:active{background:#EDE4FF1C}

@media (prefers-reduced-motion){ .btn::after, .btn > span{transition-duration:0s} }
```

### 9.9 Why it reads as Duolingo, and why it stays professional

Duolingo's live button: a 50px pill-ish key, radius 12px, a solid `box-shadow: 0 4px 0` lip in a darker shade of the face (`#58CC02` on `#58A700`), 700 / 15px uppercase label, the whole element drops 4px on press, hover changes brightness [LIVE-COMPUTED duolingo.com, *partly re-verified*: the 50px height, 12px radius and `0 4px 0` lip were found in its CSS but not tied to one selector].

| Shared with Duolingo | Where Sentry stays calmer |
|---|---|
| Solid, unblurred ledge in a darker shade of the same hue | Ledge 2px on 32-36px (about 6% of height), not 4px on 50px (8%) |
| Press collapses the ledge | Only the face moves; the element box never moves |
| Fully saturated fills (`#7553FF`, `#FF002B`, `#FFCE00`) | The default button is white with a grey ledge; colour is kept for one action per group |
| White base, light grey edges | 500 weight, 14/12px, sentence case; no uppercase, no 700 |
| Rounded type (Rubik) | Hover moves the face 1px and never recolours |
| | Depth only on things you press; cards, rows, tags and nav tiles are flat |
| | Neighbours merge into one slab with 1px joints |

Sentry never names Duolingo in public writing. [INFERRED: no hit in the saved posts]

---

## 10. Component specs

Light values unless stated. Dark values follow the token table in section 2.

### 10.1 Input (the well) [REPO S/input/inputStyles.tsx@14-68; LIVE-COMPUTED]

```css
display:block; width:100%;
color:#2F2E33; background:#00002407;              /* composites to #F8F8F9 on white */
border:1px solid #DADADC; box-shadow:inset 0 1px 0 0 #DADADC;   /* thicker top edge = sunken */
font:400 14px/1rem Rubik;  height:36px; padding:12px 16px; border-radius:8px;   /* md; sm 32/6, xs 28/5 */
transition:border 120ms cubic-bezier(.72,0,.16,1), box-shadow 120ms cubic-bezier(.72,0,.16,1);
::placeholder{ color:#69686E }
:focus, :focus-visible, :focus-within { outline:none; box-shadow:inset 0 1px 0 0 #DADADC, 0 0 0 2px #7553FF }
:disabled{ color:#86858B; opacity:.6; cursor:not-allowed }
/* number inputs: font-variant-numeric:tabular-nums */
/* dark: background #05001433; border and inset #131215 */
```

- Leading and trailing items sit absolutely inside, `gap: 8px`, at `paddingLeft + 1px` from the edge [REPO S/input/inputGroup.tsx@27-81].
- The comment box on the issue page is the same well at radius 6px, 38px tall [LIVE-COMPUTED].
- Search fields inside menus are xs wells: 28px, 12px text, padding `6px 8px 6px 26px`, radius 5px [LIVE-COMPUTED].

### 10.2 Search bar and filter tokens [REPO A/components/searchQueryBuilder/*; LIVE-COMPUTED]

- The search bar is the input well rendered as a `div`: min-height 36px, 14px text, radius 8px. Search icon 14px `#69686E` at `left: 12px`.
- Token grid: `padding: 5px 6px 5px 32px`, `row-gap: 4px`, wraps.
- A filter token ("is unresolved ×") is **flat**: `height 24px; border: 1px solid #E6E6E7; border-radius: 5px`, no fill, no shadow.
  - Operator ("is"): text `#2F2E33`, padding `0 2px 0 4px`.
  - Value ("unresolved"): `#653DE9`, max-width 400px.
  - Delete: an 8px `IconClose` in `#69686E`, padding `0 6px 0 4px`.
  - Focused or selected token: bg `#0000120E`, border `#7553FF`. Invalid: border `#F8301030`, bg `#F828081C`.

### 10.3 Select trigger and CompactSelect [REPO S/compactSelect/*, S/menu/*]

- The trigger is a raised Button (section 9.7). Page filters are md; sort is md 36px, "Recommended", with a leading sort icon [LIVE-COMPUTED].
- The list is a floating overlay (10.12).

### 10.4 Segmented control [REPO S/segmentedControl/segmentedControl.tsx]

- Each segment reuses the button styles. Unselected: secondary, text `#69686E`. Selected: `aria-checked`, so it is pressed in (lift 0), text `#653DE9` (dark `#ABA8F8`), `z-index: 1`. With `priority="primary"` the selected segment is a filled primary.
- Padding: md `10px 16px`, sm `8px 12px`, xs `6px 8px`. Height from `theme.form`. Joined like a ButtonBar with `translateX(-i px)`.
- Focus: `&:has(input:focus-visible) { focusRing() }`.
- Use for 2-5 options that take effect at once [DOC-REPO S/segmentedControl/segmentedControl.mdx@308,311].

### 10.5 Switch [REPO S/switch/switch.tsx]

| Part | Off | On |
|---|---|---|
| Track (sm 36x20, lg 40x24, radius 5px) | bg `#00002407`; `border-top: 2px solid #DADADC`, other sides 1px | bg `#7553FF`; borders `#5827D6` (2px top) |
| Knob (sm 20x20, lg 24x24, radius 5px) | `#FFFFFF`, 1px `#DADADC`, `translateY(-1px)` | `#FFFFFF`, 1px `#5827D6`, slides +17px (sm) |
| Icon in knob | `IconClose`, muted | `IconCheckmark`, accent |

A square knob on a sunken track: the track is a well (thick top edge), the knob is a small slab. Disabled: opacity 0.6, knob drops to `translateY(0)`. Motion: spring moderate.

### 10.6 Checkbox and radio [REPO S/checkbox/checkbox.tsx, S/radio/radio.tsx]

- Checkbox sizes: xs 12px / radius 2px, **sm 16px / 4px** (default), md 22px / 6px. Unchecked: transparent, 1px `#DADADC`. Checked: fill `#7553FF`, white check, stroke width `1.4px + 4% of icon size`. Hover overlay: `currentColor` at 0.06 (0.085 when checked). Disabled 0.6.
- Radio sizes: xs 12 / dot 6, sm 20 / 10, md 24 / 12 (default). 1px `#DADADC`. Checked: fill `#7553FF`, border `#5827D6`, white dot grows in over 160ms.

### 10.7 Tabs [REPO S/tabs/tab.tsx; LIVE-COMPUTED; SCREENSHOT]

- List: grid, `gap: 4px`. Tab inner box: height from `theme.form`, radius 6px, gap 8px. Padding md `10px 16px`, sm `8px 12px`, xs `6px 8px`.
- Text: selected `#653DE9`, rest `#69686E`.
- **Floating variant** (issue page): selected tab bg `#0000F008` (hover `#0008F012`, press `#1010F81F`); unselected hover `#00002407`, press `#0000120E`. On `#F8F8F9` the selected tab samples `#F0F0F9` [SCREENSHOT].
- **Flat variant**: a 2px `#7553FF` bar under the selected tab, radius 1px.
- Focus: `inset 0 0 0 2px #7553FF`. Disabled 0.6. Unread dot on a tab: 6x6px.
- Count badges ride inside tabs ("Events 45K", "Replays 0"). The zero stays visible.
- Use 5-7 tabs at most; never for step-by-step flows [DOC-REPO S/tabs/tabs.mdx@641-642].

The issue page's event selector ("First / Latest / Recommended") is a smaller tab list: 28px, 12px / 400, padding `6px 8px`, radius 6px, selected `#653DE9` on `#0000F008` [LIVE-COMPUTED].

### 10.8 Badge [REPO S/badge/badge.tsx@23-94]

```css
display:inline-flex; align-items:center; height:20px; padding:4px; border-radius:5px;
font:500 12px Rubik; line-height:initial;   /* counts add font-variant-numeric:tabular-nums */
```

| Variant | Text on fill |
|---|---|
| muted (counts) | `#69686E` on `#0000120E` |
| info | `#653DE9` on `#0008F012` |
| danger / warning / success / promotion | `#D50000` on `#F828081C` / `#A45200` on `#E0B01030` / `#008900` on `#00B8001C` / `#C8007E` on `#F000901A` |
| alpha / beta / new | black on `#FC5CB4` / `#FFCE00` / `#00F261` |

### 10.9 Tag [REPO S/badge/tag.tsx@54-78]

```css
display:inline-flex; gap:4px; height:20px; padding:0 4px; border-radius:4px; font-size:12px;   /* weight inherits */
/* icon 12px; dismiss = zero-size link button with a 12px IconClose */
```

Variants: muted `#69686E` on `#0000120E`; info, danger, warning, success, promotion as for Badge. Example: the "In App" tag on stack frames, 43x20, `#653DE9` on `#0008F012` [LIVE-COMPUTED].

### 10.10 Priority and assignee pills [LIVE-COMPUTED; SCREENSHOT]

- **Priority** ("High", "Med", "Low"): a 0-lift raised button holding a pill. 34x24, radius 999px, 12px / 500, `#69686E` on `#0000120E`, with a 1px `#00000E25` border. On white it samples `#F1F1F2` with a `#CECED1` edge [SCREENSHOT]. A signal-bars icon and a chevron sit inside.
- **Assignee, unassigned**: 113x24, radius 20px, transparent, `1px dashed #DADADC`, 12px / 400 `#69686E`, a 16px `#F1F1F2` circle as the avatar placeholder.
- **Assignee, assigned**: 38x24, radius 20px, `#0000120E`.
- Both lift 1px on hover from a 0 rest lift [LIVE-COMPUTED].

### 10.11 Tooltip [REPO S/overlay.tsx@112-124, S/tooltip/tooltip.tsx@128-163, S/useHoverOverlay.tsx; LIVE-COMPUTED]

```css
background:#FFFFFF; border:1px solid #DADADC; border-radius:6px; box-shadow:0 2px 0 #DADADC;
padding:8px 12px; max-width:225px; color:#2F2E33; font-size:12px; line-height:1.2; text-align:center;
/* dark: #38363B, 1px #131215, 0 2px 0 #131215, text #E6E5E7 */
```

- Arrow: 16x8 SVG, outer `#DADADC`, inner white. 8px from the trigger.
- Timing: opens after 400ms, closes after 150ms. Within 600ms of another tooltip, the next opens at once. Resolve and Archive use 1000ms. Menu items use 500ms.
- Opens on focus too. Disabled triggers stay focusable.
- Text with a tooltip gets a dotted underline: `underline 0.75px dotted #69686E; text-underline-offset: 1.25px` [HTML, inline on "10min ago"].

### 10.12 Menu and dropdown list [REPO S/menu/menu.tsx, S/dropdownMenu/*, S/compactSelect/styles.tsx]

```css
/* container */ background:#FFFFFF; border:1px solid #DADADC; border-radius:6px; box-shadow:0 2px 0 #DADADC;
                padding:4px; max-height:80vh; overflow:auto; font-size:14px;
/* li */        padding:0 4px;
/* item box */  border-radius:6px; gap:4px; padding:4px 6px 4px 8px (md);  min label height 24px  → 32px row
                color:#2F2E33;   primary item #653DE9;   danger item #D50000;   disabled #69686E
/* focused */   background:#00002407 over #FFFFFF  (keyboard focus = tint only, no ring)
/* pressed / selected / expanded */ background:#0000120E over #FFFFFF
/* leading slot */ min-width:24px; gap:8px
/* details line */ font-size:12px; color:#69686E; line-height:1.4
/* separator */ 8px row, padding 0 12px 0 16px, 1px #E6E6E7
/* section label */ 14px / 500, padding 8px 16px, sentence case
/* footer */ border-top 1px #E6E6E7, padding 8px 12px
```

Menu items have a one-line explanation only where it matters. Example: Archive's "Until escalating — When events exceed their weekly forecast"; the other Archive options have none [REPO A/components/actions/archive.tsx@148-235].

### 10.13 Alert [REPO S/alert/alert.tsx@31-253]

- Grid `1fr auto min-content`, `gap: 12px`, `padding: 8px 12px`, `min-height: 44px`, radius 6px, 1px border.
- Icon: a **44px-wide solid vibrant strip** down the left, painted with a gradient (43px colour, 1px border colour, then the tint). A 20x20 icon sits at `top: 12px; left: 12px`. White icon on info and danger; black on warning and success.
- Text is always `#2F2E33`, line-height 1.4. Status lives in the strip, tint and border only.

| Variant | Tint | Strip | Border |
|---|---|---|---|
| info | `#0008F012` | `#7553FF` | `#B7B2FF` |
| danger | `#F828081C` | `#FF002B` | `#FF978F` |
| warning | `#E0B01030` | `#FFCE00` | `#EDCA60` |
| success | `#00B8001C` | `#00F261` | `#7CD88A` |
| muted | `#FFFFFF` | `#FFFFFF` | `#DADADC` |

Page-wide (`system`) alerts drop the radius and keep only a bottom border.

### 10.14 Toast [REPO S/toast/toaster.tsx, toast.tsx, types.tsx; LIVE-COMPUTED]

- Bottom-right, 30px from the edges, 400px wide, `gap: 12px`, at most 3 visible, 6000ms default.
- Outer: white, radius 8px, `1px solid border.<status>.moderate`, `shadow.medium`. Inner: the status tint.
- Icon block on the left: padding `12px 16px`, **vibrant status fill**, `border-right: 1px solid border.<status>.moderate`, 16px icon.
- Live "Issue resolved": 400x42, border `#7CD88A`, tint `rgba(0,184,0,0.11)`, icon block `#00F261`, 49px wide.
- Bulk actions in the issue list show a 4s success toast with "Undo" [REPO A/views/issueList/overview.tsx@792-815].
- Copy: success is a past-tense phrase ("Comment posted"); errors start "Unable to …".

### 10.15 Modal and command palette [REPO A/components/commandPalette/*; LIVE-COMPUTED]

- Backdrop `#00000C40` (dark `#03000D4F`). No blur.
- Plain modal: 640px wide (max 100%), an overlay surface with radius 6px, 1px border and `shadow.high`. Header with a bottom border and a 20px / 500 title; right-aligned footer with a top border. Enters at opacity 0 and scale 0.98 over 160ms `enter`, exits to scale 0.99 over 120ms `exit`. A dangerous Confirm focuses Cancel [REPO S/modal/index.tsx@205-290, S/confirm/index.tsx@84-88; copied from `sentry-scraps.md` §3.4.4; only the 640px width was re-verified].
- Command palette: 608x474, radius `12px 12px 6px 6px`, padding 4px, 1px `#DADADC`, `shadow.high`. Opens with `Mod+K` or `Mod+Shift+P`.
- Its search input is a 36px well with the focus ring always on. Results max-height `min(calc(100vh - 128px - 4rem), 400px)`.
- Footer: debossed keycaps with 11px muted labels ("Move", "Select", "New tab", "Toggle Command Palette").

### 10.16 Keycap [REPO S/hotkey/kbd.tsx; LIVE-COMPUTED]

```css
height:1.67em; padding:0 4px; border-radius:5px; font:500 12px 'Roboto Mono';
/* embossed (default): background:#FFFFFF; border:1px solid #DADADC; border-bottom-width:2px   → a raised key */
/* debossed:           background:#F8F8F9; color:#69686E; border:1px solid #DADADC; border-top-width:2px → a sunken key */
```

The same slab/well rule, applied to a 20px glyph.

### 10.17 Disclosure (collapsible section) [REPO S/disclosure/disclosure.tsx; A/views/issueDetails/foldSection.tsx]

- Title row: flex, gap 8px, radius 6px, `padding-right: 4px`. Hover `#00002407`, press `#0000120E`.
- The title is a transparent md button with `padding-left: 4px`. The chevron leads (right when closed, down when open).
- Content is indented `padding-left: 26px` so it lines up under the title text.
- On the issue page, string titles render at 16px / 500. After each section, a 1px `#DADADC` rule with 12px margin. Actions show only when the section is open. Open state is stored per section (not per issue) in localStorage.

### 10.18 Separator [REPO S/separator/separator.tsx@22-52]

A 1px `<hr>`: `border-bottom: 1px solid #DADADC` (menus and nav use `#E6E6E7`). `align-self: stretch; flex-shrink: 0; margin: 0`.

### 10.19 Avatars [REPO A/components/core/avatar/*; LIVE-COMPUTED]

- Round (50%) or square with a 3px radius. Letter avatars: an SVG with the initial in bold on a categorical colour chosen by a hash of the name (palette minus lime). White text on blurple, purple, indigo, plum, magenta, pink; black on salmon, orange, yellow, green.
- Stacked avatars: `2px solid #DADADC`, `margin-left: -8px`.
- `AvatarButton` (org logo, user menu) is a raised 32x32 key with radius 6px and a ledge tinted from the avatar's own colour (live: face `#7C2282`, ledge `#4F0055`) [LIVE-COMPUTED; derivation rule *single-pass*].

### 10.20 Empty state [REPO S/emptyState/emptyState.tsx; A/views/issueList/noGroupsHandler/*]

- Optional illustration, `Heading as="h3" size="lg"` (16px / 500), description 14px `#69686E`, `max-width: 48ch`, `text-wrap: balance`, then actions with `gap: 8px`.
- Centred without an illustration. With one: stacked when narrow, side by side and left-aligned from the `md` container (576px). Gap 16px, or 24px when wide.
- Tone is allowed to be playful here: "Get out there and write some broken code!", "Whoops… we couldn't find any results matching your search." [REPO].

### 10.21 Loading [REPO A/components/placeholder.tsx; S/spinner/spinner.tsx; S/loader/indeterminateLoader.tsx]

- Skeleton: a static `#F1F1F2` block, radius 6px, default 60px tall. **No shimmer, no pulse.**
- Spinner: a ring that turns once every 0.55s, linear; mini = 24px with a 2px border [*single-pass*].
- Indeterminate loader: an 8px-tall squiggle track in `#E6E6E7` with `#7553FF` bars. Used inside busy buttons (monochrome).

### 10.22 Link [REPO S/link/link.tsx@53-91]

`#653DE9`, no underline, radius 2px. Hover and focus `#5827D6`. Focus also gets the ring. Key/value table values use a dotted `#653DE9` underline [REPO A/components/tables/keyValueTable/value.tsx@37].

### 10.23 Icons [REPO static/packages/icons/src/svgIcon.tsx; *single-pass*]

- 16x16 viewBox, one **filled** path per icon (strokes pre-expanded), `fill: currentColor`. Effective line weight 1.5 units, round caps.
- Corners: outer radius 1.75, inner 0.25 on the 16 grid. Soft squares, not pills.
- Sizes: xs 12, sm 14, md 16 (default), lg 24, xl 32, 2xl 72px.
- Buttons pick the icon size for you: md and sm buttons get 14px, xs and zero get 12px. Tags get 12px. The nav rail forces 24px.
- Direction is a prop (`<IconChevron direction="down">`), not a separate icon.

---

## 11. Navigation shell

### 11.1 Frame [REPO A/views/organizationLayout/index.tsx@96-140; LIVE-COMPUTED]

```
| rail 74px  | secondary 190px (150-450) | #main ................................................ |
| hdr 49     | hdr 49: title + «         | top bar 49, sticky: breadcrumbs ......... Give Feedback |
| icon tiles | 32px rows                 | page body (white), padding 12px 16px                   |
| footer bar |                           |                                                         |
| avatar     |                           |                                                         |
```

- The three 49px headers line up, each with a 1px `#DADADC` bottom border.
- Fills: rail `#FFFFFF`; secondary nav `#F8F8F9`; top bar `#F8F8F9`; page body `#FFFFFF`. Dark: rail `#2D2B30`; secondary and top bar `#232125`; page `#2D2B30`.
- Every column is split by a 1px `#DADADC` line.
- Below 992px the layout is "mobile": a 49px header with a hamburger, and the nav opens as a fixed sheet up to 368px wide [REPO NAV/mobileNavigation.tsx@34-200; NAV/primaryNavigationContext.tsx@121-150].

### 11.2 Primary rail and the boxed icons [REPO NAV/primary/components.tsx@54-196, @487-550; LIVE-COMPUTED; SCREENSHOT]

- Rail: 74px wide, white, 1px `#DADADC` right border. The header (49px) holds the org avatar button.
- List: padding 4px, gap 0. Items: Issues, Explore, Dashboards, (Insights), Monitors, Settings, depending on flags.
- **Item link**: a vertical stack, `gap: 4px`, `padding: 4px 4px 8px 4px`, about 65x61px.
- **Icon tile**: 32x32, radius 6px, 1px border, holding a 24px icon (4px inset).
- **Label** under the tile: 11px / 500, letter-spacing -0.05em, `#69686E`.
- Tile states:

| State | Tile border | Tile fill | Icon colour | Label colour |
|---|---|---|---|---|
| Rest | transparent | none | `#69686E` | `#69686E` |
| Hover, or group panel shown | `#00000E25` | `#00002407` | `#5A595F` | stays `#69686E` |
| Pressed | `#1008F82E` | `#0008F012` | `#2F2E33` | stays `#69686E` |
| Current (`aria-current="location"`) | `#1008F82E` | `#0000F008` | `#2F2E33` | **stays `#69686E`** |
| Focus-visible | — | — | ring `0 0 0 2px #7553FF` on the tile | |

The current tile samples `#F7F7FF` with a `#CDCBFE` border [SCREENSHOT]. Only the icon darkens; the label keeps its muted colour in every state, because the label's `Text variant="muted"` sets its own colour, while the link colour (which the icon inherits) changes [REPO NAV/primary/components.tsx@192, @506-548; LIVE-COMPUTED for the current state; hover and pressed label colour read from code, not measured].

- No transition on tiles: state changes are instant.
- Unread marker: an 8x8 dot with radius 4px at the tile's top-right, `#7553FF`, with a 12x12 pulse halo [REPO S/statusIndicator/statusIndicator.tsx@97-178].
- **Footer**: a vertical ButtonBar of 32x32 raised icon buttons (Command Palette, What's New, Help "…"), joined with hairlines, 14px icons. Below it, the user's avatar button. `gap: 8px`, `padding-bottom: 8px`, pinned to the bottom.
- The tiles are flat, not raised. Depth in the rail lives only in the footer buttons and the avatars. [INFERRED from the table]

### 11.3 Secondary panel [REPO NAV/secondary/components.tsx; LIVE-COMPUTED; SCREENSHOT]

The user's org runs the newer ("v3") layout. The live render showed the older one because of how it was mocked. Values for both:

| | v3 (user's) | legacy |
|---|---|---|
| Panel padding | body `8px 4px` | section `8px 6px` |
| Row | grid `24px minmax(0,1fr)`, height 32px, `padding: 0 8px`, gap 4px, radius 6px | flex, height 32px, `padding: 8px 12px`, gap 6px, radius 6px |
| Row width at 190px | 181px | 177px |
| Header padding | `0 4px`; title row padding `0 8px` | `0 6px`; title padding `0 12px` |

- Panel: 190px, `#F8F8F9`, 1px `#DADADC` right border. A resize handle on the right edge shows a 4px `#7553FF` bar on hover. Double-click resets to 190px.
- Header: 49px, title "Issues" 14px / 500 `#2F2E33`, plus a transparent sm "Collapse" button (double chevron).
- Rows: gap 2px between rows. The 24px leading slot is always there (often empty), so every label lines up with the section titles. Labels inherit the size; measured 14px / 400 in the legacy render [LIVE-COMPUTED].
- Row states (border drawn on `::after`):

| State | Fill | Border | Text |
|---|---|---|---|
| Rest | none | transparent | `#69686E` |
| Hover | `#00002407` | `#00000E25` | `#5A595F` |
| Pressed | `#0008F012` | `#1008F82E` | `#2F2E33` |
| Current (`aria-current="page"`) | `#0000F008` (hover `#0008F012`) | `#1008F82E` | `#2F2E33` |

On `#F8F8F9`, the current "Feed" row samples `#F0F0F9` with a `#C8C6F9` border [SCREENSHOT]. **No bold, no left bar**: the current item is a faint violet wash, a faint violet hairline and dark text.

- Section titles ("Autofix"): the same 32px row, with a chevron in the leading slot, 500 weight `#2F2E33`, whole row is a transparent button with `aria-expanded`. Not uppercase.
- Separators: 1px `#E6E6E7`, starting at the label column, not at the panel edge.
- Content of the Issues panel [SCREENSHOT]: Feed | Errors & Outages, Breached Metrics, Warnings, Feedback | Autofix: Overview, Recently Run | All Views, then starred views. The top block is saved queries; the rest are ordinary pages.

### 11.4 Top bar [REPO NAV/topBar.tsx@63-148; LIVE-COMPUTED]

- 49px, `#F8F8F9`, 1px `#DADADC` bottom border, sticky, `gap: 6px`, padding `0 12px` from 800px and `0 16px` from 992px.
- Everything inside is sm (32px).
- Left: breadcrumbs. Parents are muted `#69686E` and truncate first. A slash icon separates crumbs. The page title is an `h1` at 14px with a bold (500) label [REPO A/components/core/breadcrumbList/*; LIVE 14px]. Below a 512px container, parents collapse into a "…" menu.
- Right: page actions (e.g. a raised icon button "Enable real-time updates" on the Feed), then "Give Feedback" (transparent).
- The top bar sets `--top-bar-height` so sticky table headers sit right under it.

---

## 12. Tables and lists

### 12.1 Scraps Table [REPO S/table/table.tsx, styles.tsx; LIVE-COMPUTED]

```css
/* frame */      display:grid; background:#FFFFFF; border:1px solid #DADADC; border-radius:6px; overflow:hidden;
/* header row */ background:#F8F8F9; border-bottom:1px solid #DADADC; border-radius:7px 7px 0 0; min-height:40px; /* 26px compressed */
/* head cell */  padding:0 16px; font-weight:500; color:#69686E; font-size:14px; /* 12px compressed; the stream uses 12px */
/* col divider */ a 1px vertical separator, 14px tall, centred, on each labelled head cell
/* body cell */  padding:12px 16px;  /* compressed 4px 8px, comfortable 16px */
/* row divider */ border-bottom:1px solid #E6E6E7  (not on the last row)
/* min column */ 90px
```

- Sticky header: `top: var(--top-bar-height)`, z-index 1000. When stuck, the header row squares off.
- Missing values in tables are a grey em dash [DOC-REPO A/components/core/patterns/numberFormatting.mdx@32].

### 12.2 Issue stream [REPO A/components/stream/*; A/views/issueList/*; LIVE-COMPUTED; SCREENSHOT]

Filter row above the table: page filters (md) | search (fills) | sort (md) | "Save as" (primary md). All 36px. One row from a 1152px container, `gap: 8px`, `margin-bottom: 16px` [REPO A/views/issueList/filters.tsx@24-75].

Columns, shown by **container** width [REPO A/components/stream/groupColumns.tsx@50-110; A/views/issueList/actions/utils.tsx@164-174]:

| Column | Width | Shown from | Align |
|---|---|---|---|
| select | 32px | always | left |
| Issue | `minmax(0, 1fr)` | always | left |
| Last Seen | 102px | 512px | right |
| Age | 90px | 896px | right |
| Trend | 191px | 768px | left |
| Events | 90px | 640px | right |
| Users | 90px | 896px | right |
| Priority | 90px | 1152px | right |
| Assignee | 100px | 512px | right |

Row anatomy:

- Height is content-driven, about 83-85px for three lines. Not a token.
- Select cell: checkbox (16px) and, under it, the **unread dot**: 8x8, round, `#7553FF`, gap 6px.
- **Line 1, title**: 14px / 500 `#2F2E33`. Row hover underlines it.
- **Line 2, message**: 14px / 400 `#2F2E33`, led by a **level bar**: 3px wide, `1em` tall, radius 3px. Error `#FF9838`, fatal `#C10000`, warning `#FFCE00`, info `#7553FF`, unknown `#DADADC`.
- **Line 3, meta**: 12px / 400 `#69686E`, line-height 1.2, `gap: 6px`. Short ID with a 12px project icon, "Unhandled", culprit, comment count, and so on. Items are split by a **1px x 10px `#E6E6E7` hairline drawn as a background image**, so empty items leave no stray divider.
- Row hover: a full-row `currentColor` layer at opacity 0.06; press or selected 0.09.
- The whole row is the link (the title's `::before` covers the row). Meta items sit above it with `z-index: 1`.
- Counts: 14px tabular, right-aligned. Times: dotted-underlined relative time ("10min ago").
- **Trend cell**: a mini bar chart 36px tall. Total bars `#DADADC`, matching bars `#7553FF`, top corners radius 1px. A dashed max line `[4, 3]` in `#00000C40` at 0.6 opacity, with a 10px Rubik label. Under it, status text "New / Ongoing / Regressed" 12px `#69686E`.
- Selecting rows swaps the "Issue" header label for the bulk action bar (xs buttons). Selecting the whole page offers "select all", capped at 1000.

### 12.3 Lists inside panels [REPO A/components/panels/*, *single-pass*]

Legacy `Panel`: white, 1px `#DADADC`, radius 6px, `margin-bottom: 16px`. Panel header: `#F8F8F9`, 12px / 500, uppercase (legacy, being removed). Items: 16px padding, `#E6E6E7` dividers.

---

## 13. Detail page layout (issue details) [REPO A/views/issueDetails/*; A/components/core/entityHeader/*; HTML; SCREENSHOT]

Top to bottom, at full width:

1. **Top bar** (49px, `#F8F8F9`): breadcrumbs "Issues / [icon] SHORT-ID".
2. **Entity header** (white, about 102px): `padding: 8px 16px`, bottom border.
   - Left: title 16px / 500; message line 14px with the level bar; metadata row 14px with 1x14px `#DADADC` dividers and `gap: 8px` ("Ongoing | POST /v2/…").
   - Right: stats `gap: 16px`. Label 12px / 500 (`#653DE9` when it is a link, e.g. "Events (total)"; `#69686E` otherwise), value 16px / 500 tabular. Events and Users always show, even at 0.
   - Row heights: title 22px, context row 24px, row 32px.
3. **Action bar** (white, bottom border): `padding: 8px var(--issue-details-inset)`, `gap: 8px`. Left: Resolve (primary split, sm) | Archive (secondary split, sm) | Subscribe | Share | "…" (sm icon buttons), `gap: 4px`. Right: "Priority" + pill, "Assignee" + pill, `gap: 16px`. Resolve is filled only on this page; the Feed preview uses a secondary Resolve. After resolving, the filled button becomes a plain "Unresolve" button and the bar's background fades over 0.3s (resulting colour not verified).
4. **Work area** (`#F8F8F9`), left column, padding `0 16px 24px 16px`:
   - Filter row about 60px: env and date filter (md) + search well + a raised "»" sidebar toggle attached to the side panel edge.
   - **Event chart card**: white, 1px `#DADADC`, radius 6px. On its left, "Events / Users" stat buttons (raised; the selected one is rendered disabled, so it sits flat at 0.6). A 100px bar chart with grey `#DADADC` bars, `#00000E25` bar edges and 0.3-opacity gridlines.
   - **Tag preview card** beside it: 8px bars with radius 3px, segments in the first three categorical colours at 80% alpha (`#7553FF`, `#3A1873`, `#F0369A`). 12px text.
   - **Tabs row** (sticky): floating tabs with count badges, then prev/next arrows, the "First / Latest / Recommended" selector and xs "Copy as".
   - **Event card**: fold sections (Highlights, Stack Trace, Breadcrumbs …) with 16px / 500 titles, 1px rules between them. Stack frames sit in a bordered panel, frame header 40px `#F8F8F9`, code 13px Roboto Mono.
5. **Side panel**: 325px, white, `padding: 12px 16px`, 1px `#DADADC` left border. Sections: First/Last seen, Seer Autofix, External Links, Activity, People, Similar Issues, Merged Issues. Sections are split by 1px `#DADADC` rules with 12px margins. Collapsible titles hang their chevron into the gutter (`margin-left: -10px`). Headers 14px / 500. A small right-aligned "View" text button: 12px `#69686E`, padding `2px 4px`, radius 4px.

Responsive: below a 1152px container, the side panel drops under the content with a top border [REPO A/views/issueDetails/groupDetailsLayout.tsx@36-40].

Activity: with 5 or more entries the panel shows 3, then "View N more" opens a drawer [REPO A/views/issueDetails/activitySection/index.tsx@161-205]. The user's screenshot shows 2 entries plus "Expand"; this was not reconciled.

[INFERRED] The page reads in two tones: white bands for "what this is and what you can do" (header, action bar, side panel) and a `#F8F8F9` work area for "the evidence". Cards inside the work area are white again.

---

## 14. Charts and dashboards

Sentry uses ECharts 6.1 [REPO A/package.json, *single-pass*].

### 14.1 Dashboard grid and page [REPO A/views/dashboards/dashboard.tsx@68-77, constants.tsx@8, types.tsx@30; LIVE-COMPUTED]

- react-grid-layout: **6 columns** from 800px, 2 below. **Row height 120px**, **16px gaps** both ways. A 2-row widget is `2 x 120 + 16 = 256px`. At most 30 widgets.
- Defaults: big number, details and text widgets are 1 row; others 2 rows. New widgets are 2 columns wide [*single-pass*].
- Controls row: "Add Widget" (primary sm, with a chevron menu) and "Edit" (secondary sm), `gap: 8px`, padding `12px 16px 16px`.
- Filters bar: page filters + releases select + more, all md 36px raised, padding `12px 16px 16px`, `gap: 12px`. It is sticky under the top bar.
- Two filled buttons can be on screen: "Add Widget" stays enabled while the filter bar shows a primary "Save" for unsaved filters [REPO A/views/dashboards/controls.tsx@196-209; filtersBar.tsx@402-420].

### 14.2 Widget card [REPO A/views/dashboards/widgets/widget/widget.tsx@142-210; LIVE-COMPUTED]

```css
/* frame */  background:#FFFFFF; border:1px solid #DADADC; border-radius:6px; box-shadow:none;
             min-height:96px; min-width:110px; display:flex; flex-direction:column;
/* header */ height:calc(26px + 12px); padding:12px 16px 0 16px; gap:6px; align-items:center;
/* title */  font:500 16px/1.2 Rubik; color:#2F2E33; one line, ellipsis, tooltip on overflow
/* actions*/ margin-left:auto; gap:4px; xs transparent icon buttons; hidden until :hover or :focus-within (fade in 0.1s)
/* body */   padding:0 16px 12px 16px; flex-grow:1
/* footer */ border-top:1px solid #DADADC; padding:8px 16px
/* dark */   background:#2D2B30; border-color:#131215
```

- No hover elevation. The frame never changes.
- Edit mode: a `#F8F8F9` overlay at 70% alpha over each card with xs transparent icons (drag, edit, duplicate, delete) top-right. Drag placeholder `#0008F012`, radius 6px. "Add widget" tile: 110px tall, `2px dashed #DADADC`, radius 6px.
- Table widget ("Top issues" in the mocked render): header row 40px on `#F8F8F9`, header cells 14px / 500 `#69686E`, padding `0 16px`; body rows 45px, cells 14px with padding `12px 16px`; the table's bottom corners `0 0 6px 6px`. Numbers right-aligned, the sorted column shows an arrow [LIVE-COMPUTED raw/live-render.md §2.10, *single-pass*; SCREENSHOT shots/live-dashboard-light.png].
- States: loading (a centred mini spinner over a white mask), no data ("No data to plot." / "Try adjusting the filters."), error (warning icon + `#69686E` text + "Retry").

### 14.3 Big number [REPO A/views/dashboards/widgets/bigNumberWidget/*; LIVE-COMPUTED]

- Rubik **400** (not bold), tabular-nums, `#2F2E33`, line-height 1, left-aligned. The size is fitted to the box by binary search (43.5px measured in a 371x120 widget). Padding `8px 24px 24px 24px`.
- Delta: an xs arrow plus the change, 14px rising to `clamp(14px, calc(10px + 4cqi), 30cqh)`. Green `#008900` when good, red `#D50000` when bad, `#69686E` when neutral. No colour when the metric has no preferred direction.
- Threshold dot before the number: a circle `clamp(12px, 20cqh, 50px)` in `#FF002B` / `#D59600` / `#009800`.
- Loading placeholder: an em dash in `#69686E` at 16px.

### 14.4 Axes, grid, legend, tooltip [REPO A/components/charts/*]

- **Gridlines**: horizontal only, `#00000E25` at 0.3 opacity (renders as `#F6F6F7` on white [SCREENSHOT]). No vertical gridlines.
- **X axis**: line and ticks `#69686E`; labels `#69686E` Rubik, `margin: 12`, first and last labels hidden, overlap hidden. Issue-page chart labels render at 12px [HTML]. **Y axis**: no line, no ticks, labels `#69686E`.
- **Axis pointer**: a solid 0.5px line, no label.
- **Legend** (HTML legend in widgets): one 28px row, items `gap: 8px`, 12x12 checkbox swatches with radius 3px filled in the series colour and a white check, 11px labels, max 180px, overflow into a "+N more" select. Hover: opacity 0.8.
- **Chart tooltip** (not the Scraps tooltip): bg `#FFFFFF`, no border, `box-shadow: 0 0 0 1px #00000E25, 0px 4px 0px 2px #00002407, 0px 1px 0px 1px #00002407`, no transition. Rows: label left (series name at **400**, `#2F2E33`), value right; 12px `#69686E` Rubik tabular; padding `8px 16px`. Footer: the date, `border-top: 1px solid #E6E6E7`. An 8px arrow. It sits 20px above the cursor.

### 14.5 Series [REPO A/components/charts/series/*, A/views/dashboards/widgets/timeSeriesWidget/plottables/*, *single-pass*]

- **Line**: no symbols until hover (6px), no hover recolour. Incomplete last bucket is dotted; low-confidence data at 0.45 opacity.
- **Area**: solid fills at opacity 1 with a 0.4px edge, always stacked. "Only use area charts if you want to plot multiple series and those series represent components of a total."
- **Bars**: no corner radius in widgets; hover darkens or lightens by 10%. Incomplete bucket at 0.5 alpha. "Use line charts when in doubt!"
- **Releases**: vertical lines in `#86858B` at 0.3 opacity, or "bubbles": 4px-tall square-cornered strips under the plot, `#7553FF` at an opacity proportional to release density.
- **Annotations**: `#C10000`, a dotted 1px vertical line with a 3px circle on top.
- **Previous period**: a dotted line in `dataviz.semantic.neutral`.
- **Thresholds**: background zones at 0.1 opacity in red, yellow, green.
- Missing values: "Visual display like a chart omits the value from display, rather than using a placeholder value." [DOC-REPO numberFormatting.mdx@32]

### 14.6 Boxed icons in the widget library [REPO A/views/dashboards/widgetBuilder/components/widgetTemplatesList.tsx@205-215, *single-pass*]

40x40, padding 8px, radius 6px, filled with the next categorical colour (blurple, indigo, pink, orange …), white icon. The same "big icon in a little box" idea as the rail, but filled.

### 14.7 Number formatting [DOC-REPO A/components/core/patterns/numberFormatting.mdx@24-108; doc still marked TODO]

Three significant digits, no trailing zeros, always the unit, abbreviated with the nearest multiplier ("17K", "7.2K"; `title` holds the exact value [HTML]). Percent change is green or red against the preferred direction. Never "m" for minute or month.

---

## 15. States, summarised

| State | Raised control | Flat control (nav, tab, menu row) | Input |
|---|---|---|---|
| Hover | face +1px, no colour change | `#00002407` wash (+ `#00000E25` hairline on nav) | — |
| Pressed | face flush (lift 0) | `#0000120E` (nav uses accent `#0008F012` + `#1008F82E`) | — |
| Selected / current | segment or open trigger stays pressed; selected segment text `#653DE9` | `#0000F008` + `#1008F82E`, text `#2F2E33` (tab text `#653DE9`) | — |
| Focus | 2px `#7553FF` around face and ledge; dotted white on filled | 2px ring (tabs inset); menus tint only | inset line + 2px ring |
| Disabled | flat, opacity 0.6 | opacity 0.6 | text `#86858B`, opacity 0.6 |
| Busy | flat, full opacity, loader over the label | — | spinner swaps in for the search icon |
| Loading content | — | static `#F1F1F2` skeleton, radius 6px | — |
| Empty | — | illustration + 16px title + muted line + one action | — |
| Error | — | Alert danger, "There was an error loading data." + Retry | invalid ring `#FF002B` |

Tenets that shape states [DOCS https://develop.sentry.dev/frontend/design-tenets/]: disable and explain rather than hide (about permissions); keep view state that changes the data in the URL; use placeholders, not spinners; keep the header and sidebar steady. Sentry breaks the first one itself: the dashboard Edit button is hidden without access.

---

## 16. Dark mode [REPO S/theme/dark.tsx, ash.tsx, midnight.tsx; LIVE-COMPUTED]

Layers get lighter as they rise, as in light mode.

| Layer | Light | Dark | Ash | Midnight |
|---|---|---|---|---|
| tertiary (lowest) | `#F1F1F2` | `#1A191C` | `#232125` | `#131215` |
| secondary (nav, top bar) | `#F8F8F9` | `#232125` | `#2D2B30` | `#1A191C` |
| primary (page, cards, rail) | `#FFFFFF` | `#2D2B30` | `#38363B` | `#232125` |
| overlay (tooltip, menu) | `#FFFFFF` | `#38363B` | `#444248` | `#2D2B30` |
| border.primary = neutral ledge | `#DADADC` | `#131215` | `#1A191C` | `#000000` |
| border.secondary | `#E6E6E7` | `#1A191C` | `#232125` | `#0C0B0D` |
| content.primary | `#2F2E33` | `#E6E5E7` | — | — |
| content.secondary | `#69686E` | `#B4B1B6` | `#C3C1C6` | `#A3A0A6` |
| content.accent | `#653DE9` | `#ABA8F8` | `#BCBAFD` | `#9A94F1` |

(— = inherits dark.)

How depth adapts:

- The neutral button face equals the page (`#2D2B30`); the ledge is near-black `#131215`. The edge reads as a cut or shadow, not a light rim.
- Vibrant faces keep their light-mode colour. Only the ledge goes very dark: `#5827D6` → `#120539`, `#C10000` → `#330000`, `#D59600` → `#260900`.
- Wells: fill `#05001433` (darker, translucent), inset line `#131215`.
- Floating elements step up to `#38363B` and keep the hard `0 2px 0 #131215` drop.
- Neutral tints turn lavender-white: hover `#EBD8FF0D`, press `#E7DBFF15`, hairline `#EFE4FF30`.
- Selection gets much stronger: `#5828F05E` fill and `#6048D0C9` border (against 3% and 18% in light).
- Chart palette: indigo `#50219C`, purple `#5D3EB2`, magenta `#B0009C`; the rest is unchanged.
- The focus ring stays `#7553FF`, which is 2.96:1 on `#2D2B30`, just under the 3:1 minimum.

---

## 17. What makes it feel like Sentry

Each item is backed by values above.

1. **One rule for depth: press = raised, type = sunken, read = flat.** Buttons, triggers, filters and segments are slabs. Inputs, search, switch tracks and debossed keycaps are wells. Everything else is flat (5.3).
2. **Depth is a hard ledge, never a blur.** A 2px lift over a solid ledge, 3px visible. No shadow token anywhere has blur (5.2, 9.1).
3. **The default button is white with a grey ledge.** The ledge is the border colour `#DADADC`, so most buttons look like boxes with a heavier bottom edge (9.4).
4. **One saturated accent, rationed.** `#7553FF` fills one action per group: "Save as" on the Feed, "Resolve" on the issue page. Elsewhere purple appears only as 3% selection washes, accent text `#653DE9`, unread dots and the first chart series (2.3).
5. **Hover moves, press sinks, nothing recolours.** +1px on hover, 0 on press, 120ms on a curve that dips first (`0.8, -0.4, 0.5, 1`) (6, 9.3).
6. **Pressed means "on".** Open dropdown triggers and selected segments stay pushed in (9.3).
7. **Neighbours fuse into one slab.** Env/date filters, split buttons and the rail footer share 1px joints and round only at the ends (9.6).
8. **Rounded, friendly type at a small, even size.** Rubik, 14px for almost everything, two weights (400 and 500), mono at 425. Hierarchy comes from weight and grey, not size (3).
9. **Radius follows height.** About 20% of control height: 8, 6, 5, 4px. Never a pill for a button; pills are kept for priority and assignee chips (4.2, 10.10).
10. **Big icons in little boxes.** 24px icons in 32x32, radius-6 tiles that are invisible at rest, grey-tinted on hover and violet-tinted when current. Labels stay small and muted underneath (11.2).
11. **Selection is a wash plus a hairline.** No bold, no left bar: `#0000F008` fill, `#1008F82E` border, dark text (11.3).
12. **Two-tone surfaces.** White for content and the rail, `#F8F8F9` for the secondary nav, top bar and the issue work area. 1px `#DADADC` lines split every column (11.1, 13).
13. **Floating things keep the same hard language.** Tooltips and menus are white cards with a `0 2px 0 #DADADC` drop and radius 6px (5.3, 10.11).
14. **Status is loud in small doses.** Neon fills (`#00F261`, `#FFCE00`, `#FF002B`) appear as 44px alert strips, toast icon blocks and the 3px level bar; text uses darker, readable steps (2.4, 10.13).
15. **Charts are calm and purple-first.** Grey bars with purple highlights, horizontal-only gridlines at 0.3 opacity, a palette that grows by insertion from blurple (2.6, 14).
16. **Playful copy, plain controls.** Empty states and errors joke; labels and buttons stay literal (10.20).

---

## 18. What they deliberately do not do

Each item restates a value from the sections above; none is a new claim.

- **No blur.** No shadow token has a blur radius; floating surfaces use a hard `0 2px 0` drop in the border colour (5.2, 5.3).
- **No weight above 500.** Two sans weights, 400 and 500; `bold` means 500 (3.2).
- **No pill buttons.** Button radius is about 20% of height (8/6/5/4px). Pills exist only for the priority and assignee chips (4.2, 10.10).
- **No colour change on hover** for raised buttons: hover only adds 1px of lift (9.3).
- **No depth on things you cannot press.** Cards, tables, widgets, tags, badges and nav tiles are flat; widget cards have no hover elevation (5.3, 14.2).
- **No bold and no left bar for the current nav item.** It is a 3% violet wash plus an 18% violet hairline (11.3).
- **No transition on rail tiles.** Their states change instantly (6, 11.2).
- **No shimmer or pulse on skeletons.** A static `#F1F1F2` block (10.21).
- **No uppercase** in new UI. The rule is sentence case; only the legacy Panel header is still uppercase (3.3, 12.3).
- **No vertical gridlines and no rounded bars** in dashboard charts (14.4, 14.5).
- **No backdrop blur** behind modals: a flat `#00000C40` scrim (10.15).
- **No 13px token.** The scale jumps from 12 to 14; only stack-frame code renders at 13px Roboto Mono (3.2, 3.3).
- **No second accent.** The `blue` primitive is the violet; there is no separate purple ramp, and status colours never stand in for the accent (2.1, 2.3).

---

## 19. Not reachable or not verified

- **No real Sentry account was used.** [LIVE-COMPUTED] values come from the production bundle rendered against a mock API. Data, counts and chart shapes are fake; styles are Sentry's. Plan-gated and flag-gated UI may be missing.
- **Repo master may be newer than the sentry.io build the user sees.** The user's screenshot matches master on every checked value except the rail and header size (69/44 vs 74/49 CSS px, cause unknown).
- **Not re-verified by the second pass:** the OKLCH ledge rule (`avatarChonk.ts`), Duolingo's per-selector button values, ash and midnight values beyond the neutral pair, the magma scales, icon geometry, dashboard default widget widths, the 0.55s spinner, the legend's 12px swatches, legacy Panel styles, and the old (pre-2025) theme.
- **Canvas and ECharts defaults:** axis label size in widgets, default line width and default bar width are ECharts defaults and are not set in Sentry's code.
- **Exact `spring()` CSS strings** for moderate and slow springs were not computed. The fast one is from the live theme.
- **The resolved action bar's colour** after "Resolve" (only the 0.3s transition was checked).
- **The issue title size** fits 16px within ±1px in the screenshot; the repo and live render say 16px.
- **Secondary nav label size in v3** inherits from its parent; 14px was measured only on the legacy layout.
- **Retina rendering** was not measured. All live values are at DPR 1; the user's screenshot is at about 0.9 zoom.
- **The activity list count** (3 of 5+ in the repo vs 2 plus "Expand" in the screenshot) was not reconciled.
- **Mobile layout** values come from code only; nothing was rendered below 1440px.
