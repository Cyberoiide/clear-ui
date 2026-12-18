# Part 2: UI

Apply this once the structure from Part 1 is agreed. The system is black ink on white, with hairline
borders, one filled button per screen, and colour used only to report status or to tell chart
categories apart. Every colour, size and component value below is in
`assets/tokens.css` as a CSS variable and a reference class (motion and behaviour are described here
for the implementation to follow); `assets/components.html` shows them all
on one page, in light and dark.

Where the values come from: measured CSS of Linear, ChatGPT, Mistral and Alan. The rules for
numbers, stat states, widgets and term definitions come from Sentry's design system docs. The
evidence is summarised in `sources.md`, with the full teardowns in `research/ui/`.

This file is the default style. When the user chose Sentry mode, the visual values come from
Sentry's own components instead (`sentry/README.md`); the rules here on numbers, states, widgets
and container queries still hold.

## Contents

1. The idea in seven rules
2. Colour
3. Typography
4. Spacing and layout
5. Radius
6. Borders and shadows
7. Buttons
8. Form controls
9. Other components
10. Motion
11. Icons and imagery
12. Dark mode
13. Using it with Tailwind and shadcn/ui
14. What makes a screen look generated
15. Check before shipping

## 1. The idea in seven rules

1. **White page, near-black ink.** Hierarchy comes from three text greys, size and weight.
2. **One filled button per screen**, and it is ink-coloured. Everything else is outlined, soft or ghost.
3. **Colour means status.** Green, amber, red and blue appear only to say success, warning, error
   or information, in small amounts. The one other use is telling categories apart inside a chart.
4. **Hairline borders for things that sit on the page; shadows only for things that float** above it.
5. **Generous, fixed sizes.** Controls have fixed heights on a 4px grid, with radius about a third
   of their height.
6. **Nothing decorative.** If an element carries no information and triggers no action, remove it.
7. **Every state can be seen.** The active row, an empty checkbox and a focused field stay visible
   at large text sizes, with Increase Contrast, in forced colours and in both themes.

## 2. Colour

### Light theme

| Role | Token | Value | Use |
|---|---|---|---|
| Page | `--bg` | `#ffffff` | The default background |
| Subtle surface | `--bg-subtle` | `#fafafa` | Sidebar, alternate page section, table row hover |
| Soft fill | `--bg-soft` | `#f4f4f4` | Hover, soft button, badge, user chat bubble |
| Soft fill, stronger | `--bg-soft-hover` | `#ececec` | Pressed, selected navigation item |
| Raised surface | `--bg-raised` | `#ffffff` | Inputs, menus, dialogs |
| Ink | `--ink` | `#0d0d0d` | Primary button, checked controls, focus outline |
| Ink hover / pressed | `--ink-hover` / `--ink-active` | `#303030` / `#414141` | The primary button gets lighter on hover |
| Text | `--text` | `#0d0d0d` | Titles, body, values |
| Text, secondary | `--text-2` | `#5d5d5d` | Descriptions, column headers, inactive navigation |
| Text, tertiary | `--text-3` | `#6e6e6e` | Meta, timestamps, counts |
| Placeholder | `--text-placeholder` | `#8f8f8f` | Placeholders and disabled text only |
| Border | `--border` | ink at 8% | Dividers, cards, table rules |
| Border, strong | `--border-strong` | ink at 16% | Outlined buttons |
| Control outline | `--border-control` | `#858585` | Field, composer, checkbox and switch outlines (3.1:1 or more on every light surface), so an empty control can be seen |
| Meta on ink | `--on-ink-2` | `#c4c4c4` | Shortcuts and meta inside an ink row (11:1) |

Ink is `#0d0d0d` and not `#000000` because pure black on pure white is harsh at text sizes. Borders
are ink at low opacity, not fixed greys, so the same token works on white, on `--bg-subtle` and in
dark mode.

`--text-3` (5.1:1 on white, 4.6:1 on the soft fill) is the lightest grey allowed for text someone needs to read.
It drops to 4.3:1 on `--bg-soft-hover`, so text on that fill (a count in the selected navigation row) uses `--text-2`.
`--text-placeholder` fails that test on purpose and is only for placeholders and disabled states.

### Increase Contrast and forced colours

Both are system settings, and the tokens answer both; build with the tokens and they come for free.

- **Increase Contrast** (`prefers-contrast: more`, set on macOS and iOS): status text gets one step
  darker in light, borders go to ink at 24%,
  outlined buttons take the control outline, fields a darker one, `--text-3` becomes `--text-2`, the soft fills darken, floating
  surfaces get a visible ring and chart marks get an edge.
- **Forced colours** (Windows high contrast): the system removes shadows and replaces colours.
  Anything whose edge or state is drawn with a shadow or a pale fill gets an outline or a system
  colour instead: menus and dialogs, a focused field, the selected tab, segment and navigation
  row, the active menu row, separators, checkboxes and switches. Chart marks keep their fills and
  get an outline.

A new component that draws an edge or a state only with `box-shadow` or a fill needs the same
answer in the `forced-colors` block of `tokens.css`.

### Status colours

| Meaning | Text / dot | Soft background |
|---|---|---|
| Success | `#15803d` | `#edf7f0` |
| Warning | `#b45309` | `#fdf4e7` |
| Danger | `#cf2a1e` | `#fdeeed` |
| Information | `#2563eb` | `#edf2fe` |

Use them in badges, inline validation, a 6px status dot, a positive or negative delta. Never as the
fill of a navigation item, a card, an icon tile or a section background. A status colour always
comes with a word or icon, since colour alone is invisible to some users.

### Data colours

A chart is grey by default: marks in `--data-neutral`, and the one mark the user should look at
(today, the current period, the selected row) in `--ink`. That covers any chart with one series, including a
funnel, where the ink mark is the stage with the biggest loss.

When marks belong to different categories and the user has to tell them apart, such as projects on
a timeline, use the five tints, in this order:

| Token | Light | Reads as |
|---|---|---|
| `--data-1` | `#dbe7fe` | Blue |
| `--data-2` | `#fde6cc` | Peach |
| `--data-3` | `#fbd8ee` | Pink |
| `--data-4` | `#e5dcfb` | Violet |
| `--data-5` | `#cdf0dc` | Green |

- A category keeps its tint everywhere on the screen: its interval on the timeline, its bar, and an
  8px square (`.swatch`) before its name in the rows below. This is how a row is tied to its mark.
- Give each category its tint by its name or key (a map from name to tint), never by its position
  in the current result. By position, a filter that removes one series repaints all the others.
- Text on a tint is `--text`. The tints are too pale to be read on their own, so every mark carries
  its name and value in text, and adjacent marks are separated by a 2px gap.
- More than five categories: keep the four largest and group the rest as "Other" in
  `--data-neutral`. Rank them over the whole chart, not the selected period, so a category
  keeps its tint when the period changes. When the user must also find every category by name,
  such as accounts or environments they filter by, add a bar list of all of them beside the
  chart, sorted by size: each bar takes its category's tint, and the folded ones are neutral.
- Stacked by category, the selected period can no longer be the ink mark. Mark it with a
  `--bg-soft` band behind its column and its axis label and total in `--text` at weight 600.
- Tints fill chart marks and swatches only. Not cards, badges, navigation, icons or buttons.
- Do not use a status colour as a category: a red bar reads as a problem.

### Brand colour

The default has no accent: the primary action is ink. When a product has a brand colour, treat it the
way Mistral treats its orange: the logo, and small state signals such as a progress fill, an unread
dot, a text selection or a chart's highlighted series. Keep buttons ink. If the user insists on a
brand-coloured primary button, change `--ink`, `--ink-hover`, `--ink-active` and `--on-ink` together
and check that the label passes 4.5:1.

Links in running text are ink with an underline. A blue link colour is acceptable inside long
generated or user-written content, where links must be found quickly.

### One thing of its own

A black-and-white system makes products look alike. Give each product one thing that belongs to it,
chosen from the product and not from this list's order: its own typeface in place of Inter (still one
family), its brand colour in the state signals above, or its real content shown large (a document,
a map, a photo, a chart). One, not all three; everything around it stays quiet.

## 3. Typography

**Typeface.** Inter, loaded as a variable font, falling back to the system stack. Two acceptable
swaps: the plain system stack (what ChatGPT ships, and the right choice when load time matters or
the product should feel native), and a single warmer face such as Alan Sans or Geist for consumer
products. One family per product. Use the monospace stack only for code, IDs and keyboard keys.
In an app shipped in a native shell on Apple platforms (Tauri, Electron, Capacitor), put the system
stack first: it gets the system's optical sizes and tracking for free.

**Sizes are in rem.** Type, line heights and control heights are in `rem`, so they follow the
reader's text-size setting (on touch screens a control is 44 high, or one line of its text plus 12
when that is taller, so large text grows the label and not the padding); the pixel values in this file are what they come to at the default
16px. Controls have a minimum height, not a fixed one, and their labels wrap instead of clipping.
On iOS, `tokens.css` starts `rem` from the Dynamic Type body size, so the system text size reaches
the page, and sets body and controls to 1rem: 17px at the default setting, Apple's default, with
secondary text at 15 and headings at 19. Phone rows are a little denser for it.

**Weights.** 400 for text, 500 for labels, buttons, navigation, headings and the top bar's page title,
600 for in-page titles and large numbers. Nothing heavier. Emphasis in a sentence is 500, not bold.

**Scale.** Product screens use the first seven steps; marketing pages add the last two.

| Token | Size / line-height | Weight | Tracking | Use |
|---|---|---|---|---|
| `--text-xs` | 12 / 16 | 400 or 500 | 0 | Meta, badges, tooltips |
| `--text-sm` | 13 / 20 | 400 or 500 | 0 | Secondary text, labels, table headers, dense lists |
| `--text-base` | 14 / 20 | 400 | 0 | Default for product UI and controls |
| `--text-md` | 16 / 24 | 400 or 500 | -0.01em | Long-form reading, section headings, marketing body |
| `--text-lg` | 20 / 28 | 500 | -0.01em | Dialog and card titles, marketing lead paragraph |
| `--text-xl` | 24 / 32 | 600 | -0.02em | In-page title (a record's name), key numbers |
| `--text-2xl` | 32 / 40 | 600 | -0.02em | Marketing section heading, mobile hero |
| `--text-3xl` | 40 / 48 | 600 | -0.02em | Marketing heading |
| `--text-4xl` | 56 / 60 | 600 | -0.02em | Marketing hero on desktop |

Rules:

- A product screen uses at most five sizes from the scale: usually 12, 13, 14 and 16, plus 20 or 24
  for titles and key numbers. Meta, badges, key caps and avatars share 12. If a sixth appears, merge
  two.
- Tracking tightens as size grows and is zero at 14px and below. Never add positive tracking.
- Sentence case everywhere, including buttons, headings and table headers. No uppercase labels.
  One exception: the native menu bar and native context menus of a Mac app (drawn by macOS in Tauri
  or Electron) use title case ("Save As…"), as every Mac app does. The web content stays sentence
  case; that difference is the price of one voice across web and desktop.
- Body lines stay under about 75 characters; set a `max-width` in `ch` on paragraphs.
- Numbers in tables and stats use `font-variant-numeric: tabular-nums` and align right.
- Headings use `text-wrap: balance`; paragraphs `text-wrap: pretty`.
- A hero heading drops from 56 to 32 on phones. The rest of the scale stays the same.

### Numbers

A dashboard is mostly numbers, and the same value written two ways reads as two values. These rules
apply to every number in a stat, a table, a chart axis, a tooltip and a widget.

- **Three significant digits** where space is short or values span orders of magnitude: chart
  axes and labels, dense table columns. "1.24s", "12.3M", "0.0412%". A headline stat that fits wins: "1,284 req/min".
- **In full** where the exact value is the point: a headline money or count stat that fits
  ("€48,230", "1,312 orders"), money on a bill, a quantity the user acts on exactly, and IDs.
- **A rate near its limit keeps the digits where it moves:** "99.62%" crash-free, never "99.6%",
  which hides a 0.1-point drop.
- **No trailing zeros:** "1.2", not "1.20". Money keeps its currency's two decimals.
- **The nearest multiplier, with no space:** "12.3K", "4.5M", "1.2B".
- **The unit is always there** when it is known, abbreviated in rows and stats ("340ms"), in full
  in a detail panel ("340 milliseconds"). Zero keeps its unit too: "0ms".
- **Zero is "0"**, with no decimals. A value that is small but not zero is never rounded to 0 and
  never written "~0" or "<0.001": keep its significant digits ("0.000012/min").
- **Missing is not zero.** In text and tables a missing value is an em dash in `--text-3` with an
  accessible name ("No data"), so a screen reader does not say "dash". In a chart the point is left
  out: a gap, never a 0.
- **Duration units:** ns, μs, ms, s, min, hr, d, wk, mo, yr. Never "m" alone, which reads as
  million: "11.3 min", not "11.3m".
- **An elapsed time** (a build, a run, a wait) is written in two units, as a clock reads it:
  "11m 20s", "1h 2m". Next to "s" or "h", "m" reads as minutes. Never round it to "11.3 min". A
  whole number of minutes stands alone as "42 min", never "42m".
- **Sizes** in bytes, never bits: B, KiB, MiB, GiB, after a space ("1.5 MiB", "11 B"), so bytes
  never read as the billions multiplier ("11B").
- **A percent change is signed and coloured by its good direction**: lower is good for a duration
  or a cost, higher is good for visitors or revenue. The good direction is green, the bad one red,
  and exactly 0 has no colour. The sign and the word or arrow stay, so the colour is never alone.
- **A score** (0 to 100) is a whole number and its axis is fixed at 0 to 100.
- **Time:** a relative time ("5 min ago") where recency matters, with the exact time in its
  tooltip; a date ("Jun 8") on axes and in tables.
- **A rate** says its period ("/s", "/min", "/hr"), chosen by what it measures, not by its size.
- Format with the user's locale (`Intl.NumberFormat`), and the same function everywhere, so a
  number in a tooltip matches the one in the row.

## 4. Spacing and layout

**Scale (4px grid):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 112. Inside one control, 2, 6 and 10
are allowed too (label to field, a toast's padding).

Space shows what belongs together: related things are close, unrelated things are far. Use a bigger
gap before reaching for a divider or a box.

| Between | Gap |
|---|---|
| Icon and its label | 8 (4 in 28px controls) |
| Label and its input | 6 |
| Input and its hint | 6 |
| Two fields in a form | 16 to 20 |
| Two buttons side by side | 8 in product (12 on touch), 16 on marketing pages |
| Text block and the buttons under it | 24 in product, 40 on marketing pages |
| Card padding | 20 (16 dense, 32 for large marketing cards) |
| Cards in a grid | 16 |
| Sections of a product page | 40 |
| Sections of a marketing page | 80 to 112 on desktop, 64 on phones |
| Page padding | 24 on desktop, 16 on phones |

**Widths.** Sidebar 248. Top bar 56 high. Reading column and conversation 768. Forms and settings
640. Dialogs 480. A side panel beside a list 400 to 500 (`clamp(400px, 36vw, 500px)`). Marketing container 1120 to 1280 with 24px gutters. Product content can run full
width for tables and lists, but text and forms inside it keep their own maximum.

**Breakpoints.** 640, 752, 1120, 1440 at the default text size, written as container queries on
`<body>` (the container named `page`) in `rem` (40rem, 47rem, 70rem, 90rem), so a larger text setting reaches them sooner. (On
iOS 1rem is 17px: 47rem is 799, so a portrait iPad of 810 or wider keeps its sidebar, and an iPad
mini in portrait, or any iPad at large text, gets the tab bar at the top, as iPadOS does.) A
media query in `em` would not do: it always counts the browser's 16px and never sees iOS Dynamic
Type. Below 47rem (`tokens.css` does this for `.shell`): the sidebar becomes a `.tabbar` at the
bottom,
grids become one column, button pairs stack full width with 8px between (12 on touch), wide tables scroll inside
their own container or become stacked rows. A scroll container gets `tabindex="0"`, `role="region"`
and an `aria-label`, so the keyboard can reach and scroll it in Safari, which never focuses one by
itself.

**Widgets reflow by their own width.** The breakpoints above decide the shell. Inside the page, a
widget, a card or a side panel responds to the room it has, not to the window, so the same widget
works in a wide column, a narrow column and a side panel:

- The widget is the container: `container-type: inline-size` on it (`.widget` has it), and the
  rules for what is inside it query it. An element cannot query its own size, so a rule that
  changes the widget's own layout targets its children. Use `inline-size`, not `size`, which needs
  a fixed height.
- Shell rules name their container (`@container page (…)`); widget rules leave it unnamed, so they
  ask the nearest container. Inside a widget, a bar list then puts its names on their own line by
  the widget's width, not the window's.
- Write the conditions in `rem`, like the shell's, so large text reaches them sooner. Choose each
  breakpoint from the widget's real width; do not reuse the window's numbers.
- Keep `@media` for what is not layout: `prefers-*`, `hover`, `pointer`, `forced-colors`, `print`.

**Nothing scrolls sideways.** A page, a side panel or a card scrolls down only, at every width,
not just on phones. Long text with no space in it (a file path, a URL, a branch name, inline code)
breaks onto the next line:

- `overflow-wrap: break-word` on `body` (in `tokens.css`) reaches it, unless a rule sets
  `white-space: nowrap`. Never put `nowrap` on inline code or on a cell that can hold a path.
- A code block in a panel gets `white-space: pre-wrap`.
- A grid track that holds text is `minmax(0, 1fr)`. A bare `1fr` or `auto` grows to its longest word.
- In label and value rows, the label column is as wide as the longest label:
  `grid-template-columns: fit-content(8rem) minmax(0, 1fr)` on the list and `subgrid` on each row.
  A fixed guess such as 140px takes the value's room in a narrow panel.

Only a wide table may scroll sideways, inside its own container (see Breakpoints).

**Alignment.** Left-align product UI. Centre only short, self-contained moments: an empty state, a
login card, a marketing hero. Never centre a paragraph longer than three lines.

## 5. Radius

Radius grows with the size of the element, so small things stay crisp and large things feel soft.

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | 4 | Checkbox, key cap |
| `--radius-sm` | 6 | Tooltip, small highlight |
| `--radius-md` | 8 | 28px controls, menu items, navigation rows |
| `--radius-lg` | 10 | 32px controls |
| `--radius-xl` | 12 | 40px controls, menus, popovers, toasts |
| `--radius-2xl` | 16 | 48px controls, cards |
| `--radius-3xl` | 20 | 56px controls, dialogs, chat composer and bubbles |
| `--radius-4xl` | 24 | Large panels, marketing cards |
| `--radius-full` | 999 | Badges, avatars, switches, the chat send button |

For controls the rule is **radius ≈ height ÷ 3** (on touch, where small buttons grow to 44, they take
12). That gives a clearly rounded rectangle that never
becomes a pill, which is the shape taken from Alan's buttons. When one rounded element sits inside
another, inner radius = outer radius − the padding between them (never below 4).

## 6. Borders and shadows

- **On the page** (cards, tables, inputs, sidebars, sections): a 1px border in `--border` or
  `--border-strong`, and no shadow.
- **Above the page** (menus, popovers, dialogs, toasts): `--shadow-float` or `--shadow-dialog`, and
  no border. Each shadow already contains a 1px ring that does the border's job.
- Never give a static card a drop shadow, and never combine a border with a shadow.
- Prefer no container at all. Group with space and a heading first; add a border when the content
  is a distinct object (a record, a table, a form); avoid cards inside cards.
- Dividers are 1px in `--border`. Use one between rows of a list; skip them between sections that
  space already separates.

## 7. Buttons

A minimum height (the label wraps rather than clips at large text sizes), weight 500, a 1px border
on every variant (transparent unless the variant is outlined) so all variants are exactly the same
size. On a touch screen every size below 48 becomes 44, Apple's default target.

| Size | Height | Padding-x | Radius | Label | Icon gap | Use |
|---|---|---|---|---|---|---|
| `btn-xs` | 28 | 10 | 8 | 13 | 4 | Inline in rows, toolbars, toasts |
| default | 32 | 12 | 10 | 14 | 8 | Product screens |
| `btn-md` | 40 | 16 | 12 | 14 | 8 | Forms, dialogs on touch, empty states |
| `btn-lg` | 48 | 20 | 16 | 16 | 8 | Marketing pages, primary action on phones |
| `btn-xl` | 56 | 28 | 20 | 20 | 12 | Marketing hero only |

| Variant | Look | Use |
|---|---|---|
| Primary | Ink fill, white label | The one main action of the screen |
| Secondary | White fill, `--border-strong` outline | The alternative to the primary |
| Soft | `--bg-soft` fill, no border | Repeated or low-emphasis actions |
| Ghost | No fill until hover | Toolbars, Cancel, navigation-like actions |
| Danger | Red label, outlined | Starting a destructive action |
| Danger solid | Red fill | Only the confirm button inside a destructive dialog |

States:

- **Hover:** the fill changes at once (0ms) and fades back over 150ms when the pointer leaves. Only
  where the device can hover (`@media (hover: hover)`): on a touch screen a tapped button would keep it.
  Primary gets lighter (`#303030`); the others gain a soft fill.
- **Pressed:** `transform: scale(0.98)` and the next fill step.
- **Keyboard focus:** a 2px ink outline, 2px away from the button. Only on `:focus-visible`.
- **Disabled:** 45% opacity, `not-allowed` cursor. Prefer keeping the button enabled and explaining
  on click what is missing. A form's submit button is never disabled for being invalid or
  unchanged: it stays enabled, and a click shows each error next to its field. Whether an
  unavailable action is dimmed or hidden is decided by the table in `ux.md` section 6, "What can I
  do".
- **Loading:** keep the width, swap the icon for a spinner, keep the label.

Rules:

- One primary per screen. In a dialog, the primary is on the right and Cancel is a ghost button to
  its left. When a list is empty, the empty state's button is the screen's primary; drop the top-bar
  primary if it does the same thing.
- In a destructive dialog, focus starts on Cancel and Return does not delete: the red button needs a
  click, or Tab then Space.
- The label says what happens: "Send invoice", "Add a client". No arrows or icons added for
  decoration; an icon is there only if it helps recognition.
- Icon-only buttons are square (`btn-icon`) and carry an `aria-label` and a tooltip.
- Pointer hit areas are at least 24px. In a native shell (`data-shell="native"` on `<html>`),
  controls take the arrow pointer, as Mac apps do; the pointing hand stays on links. On touch screens every target is at least 44: `tokens.css`
  raises buttons, menu, navigation and command rows, tabs and small inputs under `pointer: coarse`.
- On phones, a pair of buttons stacks full width, primary first.
- **Split button.** When the main action has variants ("Resolve" now, in the next release, at a
  commit), the button does the safe, common one and a chevron button joined to its right opens the
  variants in the product's menu. Both halves have the same variant and height, the inner corners
  are square, and a 1px divider in the label's colour at 30% separates them. The chevron has its own
  `aria-label` ("More resolve options"). A split primary still counts as the one filled button.

## 8. Form controls

**Text input.** The same shell as the button of the same size: 40 high, 12px radius, 12px
horizontal padding, 14px text, a `--border-control` edge (3.7:1, so an empty field can be seen). Use 32 (`input-sm`) in toolbars and filters, 48
(`input-lg`) on marketing pages and phones. On touch devices the text is 16px so iOS does not zoom.

- **Label:** 13px, weight 500, above the field, 6px gap. Always visible; a placeholder is not a label.
- **Hint:** 13px in `--text-2`, below the field, 6px gap.
- **Hover:** border darkens to `--text-3`.
- **Focus:** border becomes ink plus a 3px halo in `--ring`. On an invalid field the border stays red
  and the 2px ink focus ring shows outside it.
- **Error:** red border, and the hint is replaced by a red message that says how to fix it.
- **Disabled:** `--bg-soft` fill and placeholder-coloured text.

**Checkbox** 16px, 4px radius, a `--border-control` outline, ink with a tick when checked, ink with
a dash when mixed (`:indeterminate`), 45% opacity when disabled. **Switch** 32×20, a
`--border-control` track when off, ink when on, with `role="switch"` so it is announced as one. Wrap either in its `<label>`: the label is the hit
area, 44 high on touch. Use a switch for settings
that apply immediately, and a checkbox for choices submitted with a form. **Segmented control** for
two to four mutually exclusive views: a soft track with the selected segment raised in white
(`--bg-selected`, lighter than the track in dark too) inside a `--border-control` ring, so the
choice is seen at 3:1.
**Select** is a button that looks like the input (or a ghost button, in a toolbar) with a chevron in
`--text-3` (its label wraps rather than truncates),
and opens the product's own menu (section 9) with a tick on the current choice. Do not use a native
`<select>`: styling reaches only its closed state, and the browser draws its open list in system
grey with square corners, next to menus that follow these rules. With more than about eight options,
add a search field at the top of the same menu.

Forms are one column, at most 640 wide, labels above fields. Mark optional fields, not required
ones. Validate when the user leaves a field, not on every keystroke.

## 9. Other components

**Sidebar.** 248 wide, `--bg-subtle`, a hairline on its right edge, 12px padding, and it stays in view
while the page scrolls (sticky, scrolling on its own when it is taller than the window). Order: workspace
or account, search field with its shortcut, navigation, then secondary groups under a 12px label in
`--text-3` (sentence case). Rows are 32 high, 8px radius, 16px icon, 14px label in `--text-2`. The
current row has a `--bg-soft-hover` fill, `--text` colour and weight 500. No coloured bar, no
accent. Every row is a link or a button, so the keyboard reaches it.

**Tab bar** (`.tabbar`, placed before `.shell` so the keyboard reaches it first). The sidebar on a phone: three to five destinations fixed at the bottom (at the top on an iPad at regular width and in a narrow window with a mouse),
each a 24px icon over a 12px label (beside it when the bar is at the top, at regular width), at least 52 high, with the bottom safe area added below. The
current one is `--text` with a 2px ink mark along the edge facing the content (top when the bar is at
the bottom, bottom when it is at the top); the others are `--text-2`. Sections
past five go in the last tab's page, not in a "More" tab. Nothing the sidebar offered goes missing:
search and the workspace switcher move into the top bar as `.narrow-only` icon buttons, and Settings
becomes a tab or a row on the last tab's page. With a mouse or trackpad (a narrow desktop window)
the bar sits at the top instead, since a window's bottom edge can be off screen. `.shell` adds the bar's height (`--tabbar-h`) to its
bottom padding, so the bar never covers the end of the page; a toast or composer fixed at the bottom
sits `var(--bottom-bar-h)` up: the bar plus the bottom safe area while the bar is at the bottom, the
safe area otherwise. A phone on its side counts as a phone, whatever its width. With `viewport-fit=cover` (which iOS needs
before it reports safe areas), the sidebar, top bar, content, tab bar and full-screen command menu
already keep clear of the notch and home indicator on every edge, and a band of page colour stays
under the status bar while the page scrolls.

**Top bar.** 56 high, hairline below. Page title at 16/500 on the left, actions on the right with
the primary last. On a phone it stays one row: the title, then at most three icon buttons (search,
More, and the primary as its icon with its name in `aria-label`); every other action goes in More.
`.narrow-only` and `.wide-only` swap them.

**Card.** `--bg`, 1px `--border`, 16px radius, 20px padding, no shadow. A clickable card darkens its
border on hover; it does not lift. Cards in a grid do not need to be identical: let content decide.
A grid of cards uses `repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`, so columns drop as the window
narrows or the text grows, and numbers never run into the next card.

**Widget** (`.widget`, `.widget-head`, `.widget-body`). Every block on a dashboard (a stat group, a
chart, a table, a generated block) uses one widget card, so the dashboard reads as one system. It
is the card above plus a fixed header:

- **Left:** the title (16/500, naming what it shows), and under it the period or freshness in
  `--text-3` ("Last 14 days", "Updated 5 min ago") when it differs from the page's.
- **Right:** an optional count badge ("12 rows"), then at most one link that names its destination
  ("View all issues"), never the widget's own title again, then a "more" menu for the rest.
- A link's label, target and icon come together or not at all, so no label points nowhere.
- Leave `.widget-body` out when the content draws its own row dividers (a table). Wrap the table in
  `.widget-table` instead, so a wide table scrolls inside the widget, not the page.
- A tall or slow widget may start folded: its header becomes the toggle (`aria-expanded`), and the
  folded body uses `hidden="until-found"`, so find-in-page still reaches it.
- Never wrap a block in a second bordered box inside the widget. A new need becomes a slot in the
  widget (a badge, a menu item), not a second card. This is "avoid cards inside cards" (section 6).

A widget has four states, and each is designed, not left to chance:

| State | Shows |
|---|---|
| Loading | Skeletons in the shape of the content (bars, rows, the value), with the header in place |
| Error | The body as `role="alert"`: "Couldn't load <title>." in one sentence and a "Try again" button |
| Empty | The axis or the column headers kept, and one sentence in `--text-2` saying what will appear ("No deploys in the last 14 days.") |
| Loaded | The content |

A preview of a long list inside a widget shows a fixed number of rows (five) and then "View all
1,234": the total comes from the data source, not from the rows shown. When the source caps its
count, say so ("1,000+").

**Table.** Header row 36 high, 13px, weight 500, `--text-2`, sentence case. Body rows 44 high with
hairlines between them and none after the last. Numbers right-aligned in tabular figures. Row hover
is `--bg-subtle`. At most two row actions visible; the rest in a "more" menu at the row's end.
A missing cell is the em dash from "Numbers" (section 3). When the table shows part of a longer
list, a footer line in `--text-3` gives the real total: "Showing 25 of 1,234". Rows that share a
header and three or more columns are a `<table>`, not a grid of `<div>`s; label and value rows
(section 4) have no header and stay a list.

**List row.** 44 high, hairline below, 12px gaps: leading icon or avatar, title, meta in `--text-3`,
trailing status or action.

**Badge.** 22 high, pill, 12px, weight 500, `--bg-soft` fill with `--text-2` text. Status badges use
the status colour on its soft background, with an optional 6px dot.

**Stat.** A 13px label in `--text-2` and the value at 24/600 with tabular figures (capped at 11vw on
phones, so an amount never breaks across lines). The label names what is counted and over which
period ("Events (total)", "Cost (last 30 days)"), and the value follows "Numbers" in section 3. A
delta, when there is one, is a small signed number next to it, coloured by its good direction (green
when it moves the way the user wants, red when it does not, no colour at exactly 0). Use stats
when the numbers are what the user came for, not as a default page header.

A stat has four cases that look alike and must not:

| Case | Shows |
|---|---|
| No data (never collected, and will not arrive) | An em dash in `--text-3`, announced "No data" |
| Zero (a real measurement) | "0" with its unit |
| Loading | A skeleton the size of the value, not a dash |
| Does not apply here | Nothing: leave the stat out |

Never type "—", "-" or "N/A" as the bare value: a screen reader reads it aloud. Give the dash a
name: `<span class="no-data" role="img" aria-label="No data">—</span>`. The loading case is a
`.skeleton`. A stat whose
count is a core fact (events, users) shows even at 0; an optional fact (attachments, replays) shows
only above 0.

**Chart.** Sits directly on the page or in a card, under a 16/500 title that names what it shows.
Axis labels are in `--text-3` with tabular figures, formatted as in "Numbers" (section 3), at the
smallest text size already on the screen (12 or 13px), so a chart adds no new size; the baseline is a `--border-strong`
hairline, gridlines are `--border` and dashed, and there are at most four of them. No chart border,
no background fill, no shadow, no gradient under a line, no 3D. Marks have 4 to 6px radius. A value
label sits on or beside its mark at that same size. Hovering a mark shows a tooltip with the exact
value and gives its row below the hover fill; the other marks keep their colour. Draw simple charts in HTML and CSS or inline SVG; add a chart
library only when the chart needs zoom, many series or live data.

- **Bar list** (`.bar-list`): rows of name, bar, number. Bars are 24 high and their width is the
  share of the largest value. Below 40rem, or at large text, the name takes its own line and the bar
  and number share the line under it; at the very largest sizes each gets its own line. Use it for amounts per category and for funnel stages.
- **Timeline** (`.timeline`): a 40 high track with intervals positioned by start and length, an
  axis of evenly spaced labels below (`.timeline-axis`), and a 1px ink line for now. An interval too
  narrow for its label shows it in the tooltip and in the rows below, since touch has no hover; the
  track's `aria-label` lists every interval with its times. Wrap the track and its axis in `.timeline-wrap`:
  below 24rem wide (a phone, or large text) they scroll sideways together.
- **Columns:** bars from a zero baseline, 4px radius on the top corners, at most about 31 of them,
  the current one in ink.
- **Line:** 1.5px in ink, no dots except on the last point and the hovered one.

**Chart drawn with a library.** When the project already uses one (Chart.js, Recharts, ECharts),
configure it to these rules instead of keeping its defaults:

- Canvas charts cannot read `var(--…)`. Read each token with `getComputedStyle` when the chart is
  drawn, and redraw when the theme changes (`prefers-color-scheme`, or `data-theme` on `<html>`),
  or dark mode keeps the light colours.
- Turn off the entry animation: libraries animate on load by default, and nothing animates on load.
- The library tooltip becomes the tooltip component: ink background, 12px text, 6px radius, no
  colour boxes for a single series.
- No legend for a single series; dashed `--border` gridlines, at most four ticks, no axis line
  except the baseline.
- Value labels on the marks need a small draw hook (a Chart.js plugin, a Recharts `LabelList`).
  Skipping them because the library does not draw them by default breaks "every mark has its
  name and value in text".

**Tabs.** 40 high, 14px, weight 500, labels 20px apart (4px padding, 12px gap, so the focus ring
clears the label), on a hairline. The selected tab is `--text` with a
2px ink underline. A tab over a list shows its count after the label, in `--text-3` with tabular
figures ("Events 45K", "Replays 0"). A tab that applies but is empty shows "0" and stays; a tab that
does not apply to this item is left out.

**Menu and popover.** `--bg-raised`, 12px radius, 4px padding, `--shadow-float`. Items 32 high, 8px
radius, 8px padding. The row the arrow keys are on (`data-active`) is
filled with ink and its text turns white, the way macOS fills it with the accent: a soft fill is
1.1:1 on white and cannot be seen. Shortcuts sit at the right in key caps. An item that asks for
more before it acts (opens a dialog or a form) ends with an ellipsis: "Rename…". Destructive items
(`.menu-item-danger`) are red and last, after a separator; their active row is filled red.
An unavailable item stays in place, dimmed to `--text-placeholder` with its shortcut, and the arrow
keys and the pointer skip it, as in macOS. That covers an item whose input is missing right now
(Paste with an empty clipboard). An item that is one of a pair (Resolve and Unresolve) shows only
the one that applies, and a feature that is off leaves its items out: see the table in `ux.md`
section 6, "What can I do".
Moving the pointer moves `data-active` too, so there is one highlight, as in macOS; the soft hover
fill shows only while no row is active.

**Command menu** (`.command`). One search box over the page, opened by Cmd/Ctrl K from anywhere and
by a "Search" row with its key cap at the top of the sidebar (an icon button in the phone top bar).
A modal dialog 13vh from the top, up to 640 wide and 480 high, `--bg-raised`, 12px radius,
`--shadow-dialog`, over a lighter backdrop than a dialog (black at 20%) so the page stays readable.
The input is 48 high with no border, 16px text and a hairline below; results sit under 12px group
headings in `--text-3` ("Your tickets", "Everyone · from Linear"). Rows are 40 high, 8px radius:
icon, an ID column (`.command-id`, tabular figures, as wide as the ID) in `--text-3`, the label, and at the right one fact in `--text-3`
that answers the question the user brings, usually where the item lives ("Sprint 12 · Next",
"Alex Doe · Todo"). The caret stays in the box: arrows move the active row (`aria-selected`, ink
fill like a menu's), Enter opens it, Esc closes. On touch a Cancel button (`.command-cancel`) sits at
the end of the input: `command="close" commandfor="<the dialog's id>"` needs no script, and where a
browser lacks invoker commands, a click handler calling `dialog.close()` does the same. Tapping
outside a floating menu closes it (`closedby="any"` on the `<dialog>`, or a backdrop click handler). The input is a `role="combobox"` whose
`aria-activedescendant` names the active `role="option"` inside a `role="listbox"`, each heading
labelling a `role="group"`; without that a screen reader hears nothing as the arrows move. A footer
with key caps teaches the keys; drop it on touch. With nothing typed, show what moved last instead of an empty box. Results that need the server appear
under their own heading with "Searching…" while they load, so local results never wait. On a phone
it fills the screen, inside the safe areas, with 48-high rows. Opening a result shows it beside the current page (see
"Command menu" in `ux.md` section 8) instead of navigating away.

**Picker menu.** A menu whose items are choices, not commands: each item is
`role="menuitemradio"` with `aria-checked`, and the current one shows a 16px tick at the right. The
button names the current choice ("Any team", "Core"). Open it below the button, or above when the
button sits in the lower half of the viewport (a composer pinned to the bottom of a phone screen);
limit its height to the space on that side and let it scroll.

**Dialog.** Up to 480 wide, 20px radius, 24px padding, `--shadow-dialog`, over a backdrop of black
at 40%. A title that names the decision, one or two sentences, and buttons at the bottom right; on
a phone they stack full width, primary on top.
Use dialogs for decisions that must interrupt; use a side panel or a page for editing.

**Toast.** `--bg-raised`, 12px radius, `--shadow-float`. On touch, bottom centre, `var(--bottom-bar-h)`
up; with a mouse or trackpad, top right under the top bar, since a window's bottom edge can be off
screen. One line, with an Undo action when the action can be reversed. It is a
`role="status"` region, so screen readers announce it. A toast with an action (Undo) stays until
the user does something else or closes it, since a timer would take Undo away from someone still
reaching for it; one without stays at least 6 seconds and waits while the pointer or focus is on it.
Cmd/Ctrl Z does the same Undo where there is a keyboard.

**Tooltip.** Ink background, 12px text, 6px radius, 4×8 padding. For naming icon buttons, showing
shortcuts, and three more jobs:

- **The definition of a visible term** (p95, apdex, "Breached metrics"). The term gets a dotted
  underline in `--text-3` (`text-decoration: underline dotted`), is focusable (`tabindex="0"`), and
  shows the definition on hover and on focus; the tooltip stays while the pointer is over it, and
  Esc closes it. A label or heading can carry an info icon instead,
  an icon button with `aria-label="More information"`. The definition also lives somewhere the
  user can reach without hovering (docs, a help link), since touch has no hover.
- **The full text of something cut off**, only when it is actually cut off, with no underline.
- **The exact value of a rounded number or a relative time** ("12.3K" shows "12,341").

A tooltip still never holds a value the user needs that is not on screen, a status or an action.

**Empty state.** Centred in the area it fills: a 16/500 heading, one sentence of up to about 44
characters per line, and a 40px primary button. No illustration needed.

**Conversation.** A 768 column (the answer's lines stop at 37.5rem, under about 75 characters). The user's turn is a right-aligned bubble (`--bg-soft`, 20px radius,
10×16 padding, at most 70% wide). The answer has no bubble and reads as page text at 16/26. 32px
between turns. The composer is fixed at the bottom of the column, above the bottom safe area: `--bg-raised`, `--border-control`,
20px radius, 10px padding, with secondary controls on the left and a round 32px ink send button on
the right.

**Key cap.** 20 high, 12px, 4px radius, hairline border, `--bg-subtle`.

**Loading.** Skeleton blocks in `--bg-soft` that match the final layout, or a 16px spinner inside the
control that triggered the wait. No full-page spinners after the first load. A loading value is a
skeleton, never a dash: the dash means "no data" (see Stat).

### One component per job

Each job has one component, and every screen that needs the job uses it: one menu, one popover
position and flip, one dialog, one toast, one tick for "current choice". A product where the
workspace switcher opens a rounded menu and the team filter opens the browser's grey list looks
assembled from parts, even if each part follows the tokens.

Before building a control:

1. Search the code for one that does the job (`menu`, `popover`, `role="menu"`, `dialog`, the
   reference classes in `tokens.css`).
2. If it exists, use it. If its name ties it to its first use, rename it to a general name and keep
   one copy. Its positioning, keyboard handling and "pause background redraws while open" logic come
   along for free.
3. If it does not exist, build it once from `.menu` / `.dialog` in `tokens.css`, with a general name,
   so the next control can reuse it.

**Example: Docket's Home pickers.** The sidebar's workspace switcher was a popover menu (`.ws-menu`,
`positionWorkspaceMenu()`). The Team and Project pickers under the Home box were built later as
native `<select>`s styled to match. Closed, they looked right; open, they showed the operating
system's list. The fix deleted the second primitive instead of styling it harder: `.ws-menu` became
`.pop-menu`, `positionWorkspaceMenu()` became `positionMenu(menu)` (which also learned to open
upward on the phone), and both pickers became a button plus the same menu with `menuitemradio`
items. One menu now serves the switcher and both pickers, and the next picker costs one function call.

## 10. Motion

- **Default:** 150ms with `cubic-bezier(0.4, 0, 0.2, 1)`, for colour, border and opacity.
- **Hover:** appears instantly, fades out over 150ms. This is what makes an interface feel fast.
- **Press:** scale to 0.98 over 100ms.
- **Menus, popovers, dialogs:** fade in while scaling from 0.97, over 150 to 200ms; leave in 100ms.
- Motion answers something the user did. Nothing animates on page load or on scroll, nothing loops,
  nothing bounces.
- Under `prefers-reduced-motion`, transitions are removed.

## 11. Icons and imagery

- One outline family, Lucide by default. Stroke 1.5. Size 16 in controls and navigation, 20 for
  standalone icons. `currentColor`, so icons take the colour of their text.
- Icons support a label; they rarely replace one. Icon-only is fine for universal actions (close,
  search, more) with a tooltip.
- No icons in coloured or tinted tiles, no emoji as icons, no decorative illustrations or 3D
  characters. On a marketing page the product itself, shown in a real screenshot or a live piece of
  UI, is the image.
- Avatars are circles: 24 in rows, 32 in headers, with initials on `--bg-soft-hover` as fallback.

## 12. Dark mode

The dark values are in `assets/tokens.css`. The rules that differ from light:

- Surfaces get **lighter** as they rise: page `#111111`, subtle `#161616`, raised `#1c1c1c`,
  soft fill `#1f1f1f`.
- Text is `#f2f2f2`, not pure white, with `#a3a3a3` and `#8a8a8a` below it.
- Borders are white at 9% and 18%.
- The primary button inverts: light fill, dark label. So does the active menu row.
- Shadows barely show on dark, so floating surfaces rely on their 1px ring and lighter fill.
- Status colours switch to lighter tints (`#4ade80`, `#fbbf24`, `#f87171`, `#7aa7ff`) on 12% fills.

Build with the tokens only and both themes come for free. Hard-coded hex values in components are
what breaks dark mode.

The theme follows the system. `data-theme` on `<html>` forces one for previews, screenshots and
tests; do not ship an in-app light/dark switch unless the user asks for one, since people expect the
app to follow the setting they already chose.

## 13. Using it with Tailwind and shadcn/ui

Keep the project's existing stack and conventions; map the tokens onto them.

- **Plain CSS or any framework:** import `assets/tokens.css` and use the variables and classes.
- **shadcn/ui:** set its theme variables from these tokens. `--background` → `--bg`, `--foreground`
  → `--text`, `--primary` → `--ink`, `--primary-foreground` → `--on-ink`, `--secondary` and
  `--muted` and `--accent` → `--bg-soft`, `--muted-foreground` → `--text-2`, `--border` →
  `--border`, `--input` → `--border-control`, `--ring` → `--focus`, `--destructive` → `--danger`,
  `--card` and `--popover` → `--bg` and `--bg-raised`. Then adjust the component files: button
  heights and radii to the table in section 7, remove `shadow-sm` from Card and Input, give the
  popover and dialog the two shadow tokens. Check the variable names and colour format against the
  shadcn and Tailwind versions installed in the project before editing.
- **Tailwind:** expose the tokens through the theme so classes such as `bg-soft`, `text-2` and
  `rounded-2xl` resolve to the variables. Avoid Tailwind's default `shadow-*` utilities on static
  elements and its default colour palette (`blue-500`, `purple-600`, and so on) outside status.

When working in an existing product that has its own design system, its components win. Apply the
rules of this file (one primary, status-only colour, borders versus shadows, spacing) through that
system's tokens instead of importing these.

## 14. What makes a screen look generated

Each of these shows up in machine-made pages regardless of the subject, and none of the four
reference products do them. Leave them out unless the user asks for one by name.

- Gradients on backgrounds, buttons or text; glows; blurred glass panels.
- A purple, indigo or blue accent used because a page "needs" a colour.
- Several accent colours, or pastel tints behind cards and icons.
- Emoji used as icons or bullets; sparkle icons to signal AI.
- Small uppercase, letter-spaced labels above headings.
- One word of a headline in a different colour, weight or italic.
- A row of identical cards with an icon tile, a title and two lines of text.
- The same soft drop shadow under every card; a border and a shadow on the same element.
- An arrow appended to button and link labels.
- Elements that fade and slide up as the page scrolls; cards that lift on hover.
- Everything centred, including long paragraphs.
- Big numbers with small labels as the opening of every page.
- A donut or pie chart; a chart with a rainbow of saturated series; a sparkline beside every number.
- Numbered markers (01, 02, 03) on content that is not a sequence.
- Monospace type for labels or numbers as decoration.
- Vague copy: "Unlock the power of", "Seamless", "Supercharge", "Get started today".
- Placeholder content: "Lorem ipsum", "John Doe", "Acme" where the real subject is known.

## 15. Check before shipping

Look at a screenshot of the result, at desktop and phone width, in light and dark.

1. Is there at most one filled button on the screen, and is it the thing the user most likely wants?
   A screen that is only read, such as a dashboard, has none: do not invent an action to fill the slot.
2. Covering every status colour and chart mark, is the screen only black, white and grey?
3. Do static surfaces have borders without shadows, and floating ones shadows without borders?
4. Are there five text sizes or fewer, all from the scale, weights 400/500/600 only, no uppercase
   labels?
5. Are all gaps on the 4px grid (2, 6, 10 only inside a control), and do related things sit closer
   than unrelated ones?
6. Do controls have the fixed heights and matching radii from the tables?
7. Can everything be reached and seen with the keyboard, with a visible focus outline?
8. Does readable text pass 4.5:1, in both themes? Do empty fields, checkboxes and switches and the active
   menu row pass 3:1 against what is around them?
9. Does it work at 390px wide with nothing clipped and touch targets of at least 44px? At every
   width, with a long path or URL in the content, does every page and panel scroll down only?
10. With the browser's text size at 200%, does every label still show in full? With Increase
    Contrast and with forced colours on, can every edge, selected row and control state still be
    seen?
11. Do empty, loading and error states exist and say what to do next? Does every widget show all
    four states (loading, error, empty, loaded)?
12. Where the data has a shape (time, amounts, stages), is it drawn, and does every mark have its
    name and value in text? Does every number have its unit, three significant digits only where space is short, a missing
    value a dash and not 0, and a change coloured by its good direction?
13. Open every dropdown, picker and menu. Do they all use the same menu component, with the same
    radius, shadow, item height and tick? Is any of them the browser's native list?
14. Is every item in section 14 absent?
15. Could this screen belong to another product? Name the one thing that belongs to this one
    (section 2, "One thing of its own").
16. Then remove one more thing.
