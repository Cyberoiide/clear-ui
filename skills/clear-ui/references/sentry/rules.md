# Sentry mode: rules

Read this after `README.md` (setup and the override block) and before writing UI in Sentry mode.
Scraps components already draw most of what follows. These rules cover what the components leave
to you: which variant, which size, how many, which colour, which words. They replace
`../ui.md` for the look. The UX rules in `../ux.md` still hold, and the page patterns are in
`ux.md` in this folder.

Each rule ends with its source. Tags:

| Tag | Points to |
|---|---|
| [UI §n] | `../research/ui/sentry.md`, the measured visual teardown |
| [UX §n] | `../research/ux/sentry.md`, the behaviour teardown |
| [SC §n] | `../research/ui/sentry-scraps.md`, the Scraps catalogue and its design docs |
| [0.9.0] | the type definitions of the published `@sentry/scraps@0.9.0` package |
| [floor] | a contrast ratio computed for this file (WCAG 2.x) |

Each rule is also marked against default clear-ui:

- **Same:** default clear-ui has the same rule.
- **Differs:** Sentry's way replaces the default rule in this mode.
- **Floor:** our contrast or access floor overrides Sentry's value. The CSS for every floor is in
  `README.md`. If this file and `README.md` disagree on a value, `README.md` wins; fix this file.

## Contents

1. What changes from default clear-ui
2. Depth: raised, sunken, flat, floating
3. Components and tokens, never raw values
4. Buttons
5. Colour
6. Type and density
7. Words
8. Numbers and missing values
9. Motion
10. Dark mode
11. Contrast floor
12. Check before shipping

## 1. What changes from default clear-ui

| Topic | Default clear-ui | Sentry mode |
|---|---|---|
| Components | `assets/tokens.css` classes | Scraps components, never re-drawn |
| Primary action | Ink button, one per screen | Violet `#7553FF` raised button, one per action group, usually one per screen |
| Accent | None | One violet, in fixed slots only (section 5) |
| Depth | Borders on the page, soft shadows above it | Raised controls, sunken fields, flat content, hard shadows with no blur |
| Corners | About a third of the height | About a fifth: 8, 6, 5, 4px |
| Type | Inter, weights 400/500/600, 13px exists | Rubik, weights 400/500 only, no 13px |
| Charts | Grey plus one ink mark, five pale tints | Grey plus violet, then a saturated palette by series |
| Dark borders | White at 9% and 18% | Darker than the surface: grooves |
| Selection bar | One floating bar | The table header becomes the toolbar |
| Unchanged | Sentence case, one component per job, rows carry facts, undo over confirm, container queries, reduced motion, the number rules | |

## 2. Depth: raised, sunken, flat, floating

What a thing looks like says what it expects from the user. **Differs** from default clear-ui,
which has no raised or sunken controls.

| Kind | Gets it | How it looks | Source |
|---|---|---|---|
| Raised | Things you press: buttons, split buttons, select and menu triggers, scope bar triggers, segments, the switch knob, pagination | A face lifted over a ledge in a darker shade. Lift 2px at md and sm, 1px at xs, 0 at zero. 3px of ledge shows at rest | [UI §9.1, §9.2] |
| Sunken | Things you type into: inputs, text areas, the search field, the comment box, the switch track | A faint fill, a 1px edge and a 1px inset line along the top | [UI §10.1] |
| Flat | Things you read: cards, widgets, tables, rows, tags, badges, nav rows, rail tiles, text, icons, dividers | A 1px border at most. No fill change on hover for cards, no shadow, no lift | [UI §5.3; SC §1.3] |
| Floating | Tooltips, menus, select lists, modals, toasts, the command palette | Overlay background, 1px border, a hard drop in the border colour (`0 2px 0` on menus and tooltips; `shadow.medium` on toasts; `shadow.high` on modals) | [UI §5.2, §5.3] |

- **No blur, anywhere.** No shadow has a blur radius, and the modal scrim is a flat
  `#00000C40` with no backdrop blur. [UI §5.2, §10.15]
- **Hover lifts, press sinks, nothing recolours.** Hover adds 1px of lift; press goes to 0.
  The button's colour never changes. [UI §9.3]
- **Pressed means on.** An open dropdown trigger and a selected segment stay pressed in (lift 0).
  Scraps does this from `aria-expanded` and `aria-checked`; do not fight it with your own styles.
  [UI §9.3]
- **Neighbours fuse.** Buttons that belong together (a split button, the rail foot) are one
  slab: inner corners square, one shared 1px joint. Use `ButtonBar`. In 0.9.0 it does not join
  `CompactSelect` triggers, so the scope bar stays three triggers 4px apart (`ux.md` §3).
  [UI §9.6; 0.9.0 `button/buttonBar.js`]
- **Never give depth to something that cannot be pressed or typed into.** A raised card or a
  sunken badge is a bug. **Same** idea as "borders on the page, shadows above it".
  [UI §18; SC §1.3]
- **One floating toolbar, never two floating buttons side by side.** Group buttons that must sit
  over content into one floating bar. [SC §1.3, a weak source: an image in Sentry's docs folder]
- **Leave room above a button row.** The face sits up to 3px above its box. Inside an
  `overflow: hidden` parent, keep 3px of padding above the row. [UI §9.1]

## 3. Components and tokens, never raw values

- **Build every control from a Scraps component.** Never copy Sentry's source and never re-draw a
  Button, Input, Select, Tabs or Switch in your own CSS. Props are in `components.md`.
  **Same** as "one component per job": here the house components are Scraps.
  [SC §1.10; Sentry's `.agents/skills/design-system/SKILL.md`]
- **Lay out with primitives.** `Container`, `Flex`, `Stack` and `Grid` from
  `@sentry/scraps/layout`; text with `Text` and `Heading` from `@sentry/scraps/text`. `Heading`
  needs `as`. Use `Stack`, not `Flex direction="column"`. [SC §1.8, §1.9]
- **Space with `gap`, not margin.** Margin props on `Container` are deprecated. [SC §1.9]
- **Sizes come from tokens.** Pass token names, never pixels:

  | Scale | Tokens |
  |---|---|
  | Space | `2xs` 2, `xs` 4, `sm` 6, `md` 8, `lg` 12, `xl` 16, `2xl` 24, `3xl` 32 |
  | Radius | `2xs` 3, `xs` 4, `sm` 5, `md` 6, `lg` 8, `xl` 12, `2xl` 16, `full` 999 |
  | Text size | `xs` 11, `sm` 12, `md` 14, `lg` 16, `xl` 20, `2xl` 24, `3xl` 32, `4xl` 40 |

  [UI §3.2, §4.1]
- **Colours come from tokens, by role.** A component prop takes a token path
  (`background="secondary"`, `borderColor="primary"`, `variant="muted"`). For the few parts you
  must draw yourself (`ux.md` section 1 lists them), use the CSS variables from `theme.css`:
  `var(--scraps-border-primary)`, `var(--scraps-content-secondary)`. Never a hex, and never the
  primitive palette (`@sentry/scraps/tokens` is banned by Sentry's own lint).
  [SC §1.1, §1.2, §1.8]
- **Match the token to the property.** `background` tokens for fills, `content` for text and
  important icons, `graphics` for quieter icons and marks, `border` for edges, `dataviz` for chart
  data. Never a `content` token as a fill. [SC §1.2]
- **Respond to the container, not the window.** Pass container keys to responsive props
  (`size={{zero: 'xs', sm: 'sm'}}`, Table column `visible={{sm: true}}`). Use `@media` only for
  `prefers-*`, `hover`, `pointer`, `forced-colors` and print. **Same** as default.

  | Container key | `3xs` | `2xs` | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` | `3xl` | `4xl` | `5xl` |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | Width (px) | 320 | 384 | 448 | 512 | 576 | 640 | 768 | 896 | 1024 | 1152 | 1280 |

  [UI §4.3; 0.9.0 `tokens/size.js`]
- **Tables are `Table`.** Never a raw `<table>`, and never a grid template shared by a header and
  mapped rows. [SC §1.8]
- **Icons come from `@sentry/icons`** (`import {IconIssues} from '@sentry/icons/issues'`). Never
  inline an SVG, never copy an icon file, never mix in Lucide. A button sizes its own icon; the
  rail uses `size="lg"` (24px). [SC §1.10; UI §10.23]
- **Menus by job.** `DropdownMenu` for actions, `CompactSelect` for choices. A choice with more
  than 7 to 10 options gets search. [SC §1.10; UX §6]
- **Explain terms with `InfoText` and `InfoTip`, not a bare `Tooltip`.** `InfoText` underlines a
  term; `InfoTip` is an info icon beside a label. Nothing the user needs lives only in a tooltip.
  **Same** as default. [SC §1.8, §1.9]

## 4. Buttons

Variants in 0.9.0: `primary`, `secondary` (default), `danger`, `warning`, `transparent`, `link`.
The prop is `variant`. [0.9.0 `theme/types.d.ts`]

- **One filled button per action group, usually one per screen.** The Feed has "Save as"; the
  issue page has "Resolve". When two groups each want one, as on a dashboard with unsaved filters,
  the one that is the user's next step stays `primary` and the other becomes `secondary`.
  **Differs** in colour only: the filled button is violet, not ink. [UX §3 "One filled button per
  action group"]
- **Emphasis belongs to the page, not the component.** The same Resolve is `primary` on its own
  page and `secondary` in a list preview or a bulk bar. [UX §3]
- **Split primary.** When the main action has variants, a `ButtonBar` joins a `primary` button
  that does the safe, common thing and a `DropdownMenu` of the precise variants, whose trigger is
  a `primary` chevron icon button of the same size (`components.md` §2). The menu title finishes the sentence ("Resolved in" then "The next
  release"). Explain a variant on a second line only where its effect is not obvious. [UX §3
  "Split buttons"]
- **When the outcome is reached, the filled button goes.** After Resolve, a status line says what
  happened and a `secondary` button offers the way back ("Unresolve"). **Same** as default. [UX §2]
- **Destructive actions** live in the `…` menu, marked danger, and are confirmed. A `danger` button
  appears only inside that confirmation. [UX §4]
- **Promotions use `secondary`**, in the side column, never `primary` and never above the work.
  [UX §4 "Sidebar"]
- **Sizes and where they go:**

  | Size | Height | Radius | Label | Use it for | Source |
  |---|---|---|---|---|---|
  | `md` (default) | 36 | 8 | 14/500 | The scope bar, the filter row beside search, forms, dialog footers | [UI §9.2] |
  | `sm` | 32 | 6 | 14/500 | The top bar, the entity action bar, the rail foot, the side panel | [UI §9.2] |
  | `xs` | 28 | 5 | 12/500 | Bulk actions in a table header, secondary toolbars ("Copy as", "Display"), widget header actions, edit-mode tools | [UI §9.2] |
  | `zero` | 24 | 4 | 12/500 | Trailing actions in a breadcrumb or a dense row | [UI §9.2] |

- **On touch screens keep a 44px target.** Use `md`, or keep 4px of free space around a smaller
  button so its hit area reaches 44. **Floor:** default clear-ui's touch rule; Sentry has none.
- **Icon-only buttons need `aria-label`.** The 0.9.0 types require it. [0.9.0 `button/types.d.ts`]
- **Disabled says why.** Pass the reason through `tooltipProps` and keep the control focusable so
  the reason can be read. A busy button uses `busy`: flat, not dimmed. **Same** as default.
  [UX §5 "Disabled, with a reason"; UI §9.3]
- **Buttons do not navigate.** A URL change is a `LinkButton` or a `Link`. [SC §1.9]
- **Verb and icon pairs:**

  | Label | Icon | Means |
  |---|---|---|
  | Create [object] | `IconAdd` | A new one from nothing |
  | Add | `IconAdd` | Another one in a group |
  | Edit | `IconEdit` | Change a dashboard, view, monitor or automation |
  | Delete | `IconDelete` | Remove it |
  | Copy [thing] | `IconCopy` | Copy an ID, a link, a value |
  | Open in [product] | `IconOpen` | Leave this view for another product |

  [UX §7 "Verbs and labels"]

## 5. Colour

Neutrals as on live sentry.io. npm 0.9.0 ships an older, purple-tinted grey set; the override in
`README.md` puts the live values back. [SC §0 caveats; UI §2.2]

| Role | Token | Light | Use |
|---|---|---|---|
| Page, cards, rail | `background.primary` | `#FFFFFF` | Content |
| Chrome | `background.secondary` | `#F8F8F9` | Top bar, secondary nav, table header, the detail page work area |
| Deepest | `background.tertiary` | `#F1F1F2` | Skeleton blocks |
| Edge | `border.primary` | `#DADADC` | Every container border, the neutral button ledge |
| Row rule | `border.secondary` | `#E6E6E7` | Row dividers, menu separators, search tokens |
| Text | `content.primary` | `#2F2E33` | Body, titles, values |
| Muted | `content.secondary` | `#69686E` | Labels, meta, table headers, idle nav (5.52:1) |
| Disabled | `content.disabled` | `#86858B` | Disabled text only |

- **One accent, `#7553FF`, in these slots only:** the primary button face (ledge `#5827D6`), the
  focus ring, the current rail tile, nav row and selected tab (a `#0000F008` wash with a
  `#1008F82E` hairline), accent text `#653DE9` (links, selected tab text, a search token's value, a
  stat label that links), unread dots, checked checkboxes, radios and switches, and the highlighted
  chart series. Never on a card, a section background, an icon tile fill, a heading or body text.
  **Differs:** default clear-ui has no accent. [UI §2.3]
- **Selection is a wash and a hairline.** No bold, no left bar, no filled tile. [UI §11.3]
- **Status colours mean status only.** Vibrant fills (`#00F261`, `#FFCE00`, `#FF002B`) appear
  only as small marks beside a word: a toast's icon block, an alert strip, a status dot, a
  threshold dot. Text uses the darker text steps (section 11). Yellow and green fills take black
  text. **Same** idea as default. [UI §2.4]
- **Severity is not red.** A list's level bar is orange `#FF9838` for error, `#C10000` for fatal,
  `#FFCE00` for warning and the accent for info. The bar carries "Level: error" as text for screen
  readers, and the level name is in its tooltip, because the bar alone is 2.14:1 on white.
  [UI §12.2; floor]
- **Links keep their underline.** In Sentry's app a global style removes it from standalone
  links. 0.9.0 `Link` does not, so outside Sentry it draws the browser underline. Leave it: never
  remove it inside a sentence, so colour is not the only sign. **Floor** (WCAG 1.4.1). [UI §10.22]
- **Charts start grey and violet.** One series: grey marks (`dataviz.semantic.other` `#DADADC`)
  with the subset that matters in the accent. Several series: Sentry's order, which grows by
  insertion so a series keeps its hue as more are added:

  | Series | Colours |
  |---|---|
  | 1 | blurple `#7553FF` |
  | 2 | + indigo `#3A1873` |
  | 3 | + pink `#F0369A` |
  | 4 | + orange `#FF9838` |
  | 5 | + yellow `#FFD00E` |
  | 6 | + green `#67C800` |

  Past six, the order inserts purple, plum, magenta, salmon and lime; past eleven it repeats.
  "Other" and the previous period use `dataviz.semantic.neutral` `#A1A0A5`; good, meh and bad
  (`#58CD6F`, `#FFCE00`, `#C10000`) are for thresholds only. **Differs** from the default pale
  tints. [UI §2.6]
- **A series keeps its colour by name.** Assign colours from one map per page, keyed by series
  name and ranked by total over the whole period, so "checkout" is the same pink in every widget
  and after a period change. A swatch before the name in the rows below ties a row to its mark.
  **Same** as default clear-ui's category rule; Sentry assigns by position.
  [`../ui.md` §2 Data colours; UI §2.6]

## 6. Type and density

- **Rubik for text, Roboto Mono for code**, both bundled in `@sentry/scraps/fonts.css`. Weights
  400 and 500 only; `bold` means 500. Mono regular is 425. **Differs:** default clear-ui uses
  Inter and 600 for titles. [UI §3.1, §3.2]
- **14px is the working size**, body line height 1.4. Hierarchy comes from 500 against 400 and
  `content.primary` against `content.secondary`, not from size. There is no 13px. [UI §3.3]

  | Element | Size / weight | Colour |
  |---|---|---|
  | Body, table cells, counts | 14 / 400 | primary |
  | Row title, button label (md, sm) | 14 / 500 | primary |
  | Meta line, dense table header, button label (xs) | 12 / 400 or 500 | secondary |
  | Rail label (the only tracked text, -0.05em) | 11 / 500 | secondary |
  | Chart legend | 11 / 400 | primary |
  | Page title in the top bar | 14 / 500 | primary |
  | Entity title, widget title, section title | 16 / 500 | primary |
  | Stat label / value | 12 / 500, then 16 / 500 tabular | secondary or accent, then primary |
  | Dialog title | 20 / 500 | primary |

  [UI §3.3, §10.15]
- **Nothing in the app chrome is larger than 16px.** 20px and up appear only in dialog titles,
  empty states and big numbers. [UI §3.3]
- **Numbers are tabular.** `Text tabular` in tables, stats and chart labels. **Same** as default.
  [UI §3.3, §14.4]

## 7. Words

- **Sentence case everywhere:** headings, buttons, labels, chart titles, axes, legends, table
  headers and nav. Live Sentry still shows Title Case ("Give Feedback", "Last Seen"); write
  "Give feedback" and "Last seen". Never `uppercase`. Product names keep their capitals. One
  casing per screen. **Same** as default. [UX §7 "Casing"; SC §1.5]
- **Plain speech in the product.** Assume the user is frustrated and in a hurry. Titles, labels,
  filters, search, table headings, buttons, toasts, alerts, callouts and settings are literal.
  [UX §7 "Tone"]
- **Voice only at the edges.** Sentry allows dry wit in product tours, "What's new", loads over 30
  seconds, error pages after the explanation, onboarding (sparingly) and some empty states, whose
  first line still says what to do. Use the product's own voice in those places, or none. Never
  copy Sentry's jokes. **Differs:** default clear-ui has no second register. [UX §7 "Tone"]
- **Errors start with "Unable to …"** and blame the situation, never the user. Success is a short
  past-tense phrase ("Comment posted"). [UX §5; UI §10.14]
- **Consequence tooltips.** A button whose effect is not obvious states it in its tooltip
  ("You will be notified if another event is seen"). [UX §3]
- **Scope in the label:** "Events (total)", "Users (90d)", "Total in last 14 days". [UX §7]
- **Honest caps:** "1–25 of 1,000+", "50+". [UX §7]
- **An ellipsis ends a label that opens a dialog or submenu** ("A commit…"). En dash for ranges,
  no spaces. **Same** as default. [UX §7; SC §1.5]

## 8. Numbers and missing values

Follow `../ui.md` §3 Numbers as written: three significant digits where space is short, exact headline values, "11m 20s" for elapsed times, unit always, no rounding to 0,
signed change coloured by its good direction. **Same** as default; Sentry is its source.
[SC §1.6] Sentry adds:

- **An abbreviated count keeps its exact value one hover away** ("17K", exact in the tooltip).
  [UI §14.7]
- **A stat has four states:** no data is a muted "—" read aloud as "No data"; zero is "0";
  loading is a skeleton, not a dash; "does not apply" leaves the item out. Never pass "-", "—" or
  "N/A" as text. [SC §1.6]
- **Core facts show at 0, optional facts only above 0.** Events and Users stay at "0";
  Attachments or Replays appear only when there are some. [UX §4 "Header facts"]
- **Relative times use `RelativeTime`**, which shows the absolute time in its tooltip. [UX §7]
- **Change colours use the floor values** (`#007800` good, `#C10000` bad, `content.secondary`
  neutral). [UI §14.3; floor]

## 9. Motion

Scraps animates its own components. These values are for anything you draw yourself.
[UI §6; SC §2.10]

| Duration | Value | For |
|---|---|---|
| fast | 120ms | Button press and hover lift, switch toggle, colour and opacity |
| moderate | 160ms | Size changes, exits |
| slow | 240ms | Entrances, modals, toasts |

| Easing | Value | Feels like |
|---|---|---|
| snap | `cubic-bezier(0.8, -0.4, 0.5, 1)` | A small dip, then the move: the button press |
| smooth | `cubic-bezier(0.72, 0, 0.16, 1)` | Ease in and out |
| enter | `cubic-bezier(0.24, 1, 0.32, 1)` | Ease out |
| exit | `cubic-bezier(0.64, 0, 0.8, 0)` | Ease in |

- **The press is a 120ms snap** on transform only. [UI §6]
- **Menus and dialogs** enter from opacity 0 and scale 0.98 over 160ms `enter`, and leave over
  120ms `exit`. [UI §10.15]
- **Instant where it is frequent.** Rail tiles and nav rows change state with no transition.
  Keyboard actions and daily repeated work are not animated. [UI §6; SC §1.4]
- **Nothing decorative.** No motion on load or scroll, no shimmer on skeletons, no competing
  motion. A status dot may pulse a few times, then stops. **Same** as default. [SC §1.4; UX §5]
- **Reduced motion: add the global rule yourself.** The Scraps package does not ship one. Sentry's
  app sets every `transition-duration` and `animation-duration` to 0 on `*`, `::before` and
  `::after` under `prefers-reduced-motion`, which also stops the button face. `README.md` has the
  rule. **Same** as default. [UI §6; SC §2.10]

## 10. Dark mode

Set the scheme on `ScrapsProvider` (`colorScheme="light" | "dark" | "system"`); `ThemeScope`
changes it for a subtree. `dark="ash"` picks a lighter dark sub-theme, `dark="midnight"` a
darker one.
[0.9.0 `provider`, `theme/themeScope.d.ts`]

| Layer | Light | Dark |
|---|---|---|
| tertiary | `#F1F1F2` | `#1A191C` |
| secondary (nav, top bar) | `#F8F8F9` | `#232125` |
| primary (page, cards, rail) | `#FFFFFF` | `#2D2B30` |
| overlay (menus, tooltips) | `#FFFFFF` | `#38363B` |
| border.primary | `#DADADC` | `#131215` |
| content.primary / secondary | `#2F2E33` / `#69686E` | `#E6E5E7` / `#B4B1B6` |
| content.accent | `#653DE9` | `#ABA8F8` |

[UI §16]

- **Layers get lighter as they rise**, in both modes. [UI §16]
- **Borders are darker than every surface.** They read as grooves. **Differs:** default dark
  borders are white at 9% and 18%. [UI §16]
- **Filled faces keep their colour; only the ledge goes near black** (`#120539` under the
  violet). [UI §16]
- **Selection gets stronger in dark** (`#5828F05E` wash, `#6048D0C9` hairline). Scraps does
  this; do not lighten it back. [UI §16]
- **The focus ring follows the floor** (section 11). [floor]

## 11. Contrast floor

Scraps fails some of clear-ui's checks. `README.md` overrides only these values, through CSS
variables. Everything else is Sentry's.

| What | Sentry | Ratio | Floor | Ratio |
|---|---|---|---|---|
| Field, checkbox, radio and switch edge, light | `#DADADC` | 1.40:1 on white | `#86858B` | 3.66:1 |
| The same edge, dark | `#131215` | 1.33:1 on `#2D2B30` | `#8C8397` | 3.87:1 |
| White text on the danger button | `#FF002B` face | 3.97:1 | `#D50000` face | 5.48:1 |
| Success text, light | `#008900` | 3.86:1 on its soft fill | `#007800` | 4.80:1 |
| Danger text, light | `#D50000` | 4.40:1 on its soft fill | `#C10000` | 5.15:1 |
| Promotion text, light | `#C8007E` | 4.47:1 on its soft fill | `#B5006F` | 5.25:1 |
| Focus ring, dark | `#7553FF` | 2.96:1 on `#2D2B30` | `#8A82E8` | 4.29:1 |

Soft-fill ratios are over `background.secondary`, the worst case. Only form controls get the
darker edge; cards, tables and dividers keep `#DADADC`.
[UI §8; floor]

These pass and stay as they are: white on the violet button (4.73:1), accent text `#653DE9`
(6.18:1), muted text (5.52:1 on white, 5.20:1 on `#F8F8F9`), warning text `#A45200` (4.61:1 or
more on its soft fill). [UI §8; floor]

Known gaps, not overridden:

- **The keyboard row in a menu** is a tint of about 1.06:1. Default clear-ui fills it with ink.
  [UI §8]
- **Text sizes are in px.** Browser zoom scales them; a larger default font size does not.
  [0.9.0 `tokens/typography.js`]
- **Increase Contrast and forced colours** have no Scraps answer that we checked.

## 12. Check before shipping

Run `../ui.md` §15 first, then these:

1. Is every control a Scraps component, and is every hand-drawn part on `var(--scraps-*)`?
2. Does anything that cannot be pressed or typed into have a ledge, a well or a shadow?
3. Is every shadow blur-free?
4. Is there one `primary` per action group, and one on the screen in most cases?
5. Is the accent used outside its slots (section 5)?
6. Is every open trigger and selected segment shown pressed?
7. Are the floor values from section 11 in place, in light and dark?
8. Is all copy in sentence case, plain, and free of Sentry's jokes?
9. Does every number name its scope, and does every missing value show "—" with a name?
10. With reduced motion on, does the button face still move? It should not.
