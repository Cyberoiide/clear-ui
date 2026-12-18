# Sentry mode: page patterns

Part 1 runs as in `../ux.md`: understand the job, show two or three directions as wireframes, and
let the user choose before any code. In Sentry mode the directions are built from the patterns
below. Draw them in the wireframe with their real parts (the rail, the scope bar, the three-line
row), so the user picks a structure they will actually get.

Each pattern says what it is for, how it is built, with values, and which Scraps components to
use. Props and import paths are in `components.md`; visual rules are in `rules.md`. Source tags
are the same as in `rules.md`: [UI] `../research/ui/sentry.md`, [UX] `../research/ux/sentry.md`,
[SC] `../research/ui/sentry-scraps.md`, [0.9.0] the published package types.

The rules of `../ux.md` section 6 still hold. Where Sentry does something else, the pattern says so.

## Contents

1. What Scraps does not have
2. App shell
3. Scope bar
4. Search with tokens
5. The list row
6. Columns that drop by width
7. Bulk selection
8. Entity detail page
9. Dashboard
10. Empty, loading and error
11. Command palette

## 1. What Scraps does not have

Scraps 0.9.0 has controls and primitives, not Sentry's app parts. These are built in Sentry's app,
outside the package, so you compose them from primitives and `var(--scraps-*)` tokens:

| Part | Compose it from |
|---|---|
| Rail, secondary nav, top bar, breadcrumbs | `Link`, `Container`, `Flex`, `Stack`, `Text`, `Button`, `DropdownMenu` |
| Scope bar | Three `CompactSelect`s in a `Flex gap="xs"` (`ButtonBar` does not join them in 0.9.0) |
| Search with tokens | `InputGroup`, `Input`, `Chip` parts, the `menu` parts |
| Entity header | `Grid`, `Heading`, `Text`, `Separator` |
| Command palette | `openModal`, `InputGroup`, `Input`, the `menu` parts, `Kbd` |
| Charts and sparklines | The project's chart library, painted with `dataviz` tokens. Sentry uses ECharts |
| Skeleton | `Container background="tertiary" radius="md"` at the final size |
| Dashboard drag and resize | A grid library. Sentry uses react-grid-layout. Add it only if the user agrees |

[0.9.0 `package.json` exports; UX §8; UI §14]

## 2. App shell

For a product with four or more sections, each with its own lists and views.

```
| rail 74   | panel 190      | top bar 49: Issues / PROJ-12 .......... [>] Give feedback |
| [org]  49 | Issues    « 49 |-----------------------------------------------------------|
| [##]      | Feed           | page                                                      |
| Issues    | Errors & ...   |                                                           |
| [##]      | Warnings       |                                                           |
| Explore   | ---            |                                                           |
| [##]      | All views      |                                                           |
| ...       | * My view      |                                                           |
| [?] [@]   |                |                                                           |
```

**Frame.** The three 49px header rows line up (48 plus a 1px bottom border). A 1px
`border.primary` line splits every column. The rail and the page are `background.primary`; the
panel and the top bar are `background.secondary`. [UI §11.1]

**Rail** (`<nav aria-label="Primary">`, 74px). [UI §11.2; UX §1]

- It holds products, not pages: four to six entries. The org avatar sits in the 49px header.
- Each item is a link: a stack with gap 4 and padding `4px 4px 8px`. A 32×32 tile with radius 6
  and a 1px border holds a 24px icon (`size="lg"`). An 11px/500 label sits under it at -0.05em.
- Tile states. The label stays `content.secondary` in every state; only the icon darkens.

  | State | Tile fill | Tile border | Icon |
  |---|---|---|---|
  | Rest | none | transparent | `content.secondary` |
  | Hover | `interactive.transparent.neutral.background.hover` | `border.transparent.neutral.muted` | slightly darker |
  | Pressed | `interactive.transparent.accent.background.active` | `border.transparent.accent.muted` | `content.primary` |
  | Current (`aria-current`) | `interactive.transparent.accent.selected.background.rest` | `border.transparent.accent.muted` | `content.primary` |

- No transition on tiles. Focus is the 2px ring on the tile.
- Unread or status: an 8px `StatusIndicator` at the tile's top right, with an `aria-label`.
- The foot holds 32px `secondary` icon buttons (search, which opens the command palette; help),
  joined by `ButtonBar orientation="vertical"`, then the user's avatar.

**Secondary panel** (190px). [UI §11.3; UX §1]

- Resizable from 150 to 450px; a double-click on the edge resets it; the width is remembered.
  The whole panel folds, and slides back in on hover while folded.
- Header: the product name at 14/500 and a `transparent` `sm` collapse button.
- Body padding `8px 4px`. Rows are 32px, a grid of a 24px leading slot and the label, padding
  `0 8px`, radius 6, 2px apart. The leading slot is kept even when empty, so labels line up.
- Row states as the tiles. The current row is the accent wash, its hairline and
  `content.primary` text, with `aria-current="page"`. No bold, no left bar.
- Section titles are the same 32px row: a chevron in the leading slot, 14/500, a transparent
  button with `aria-expanded`. Open or closed is remembered per section. Separators are 1px
  `border.secondary` and start at the label column.
- Content, in order: the default list; built-in views named by what the user is looking for
  ("Errors and outages", "Warnings"), each with a one-sentence description on its page; other
  pages of the section; "All views"; the user's starred views. This is `../ux.md` §8 "Saved
  views". [UX §1, §2]

**Top bar** (49px, sticky, gap 6, padding `0 12px`, `0 16px` from a 992px window). Everything
in it is `sm`. [UI §11.4; SC §4.5]

- Left: breadcrumbs. Parents are muted 14px links split by a slash icon and shrink first. The
  current page is the page's only `h1`, at 14/500, and is not a crumb. Below a 512px container
  the parents fold into one `…` menu.
- Right: page actions, then "Give feedback": a `transparent` `sm` button with `IconMegaphone`,
  icon-only with an `aria-label` below a 992px window. In a product without a feedback form,
  leave it out.
- No large heading in the page body. The title lives here.

**Phone** (window below 992px). The rail and the panel move into one menu panel, up to 368px
wide, opened from a hamburger in a 49px bar. The page behind is `inert`. [UX §1]

**Also:** a "Skip to main content" link first; landmarks `header`, `nav`, `main`, `aside`.

**Build with:** `Link`, `Container`, `Flex`, `Stack`, `Grid`, `Text`, `Button`, `ButtonBar`,
`StatusIndicator`, `Separator`, `DropdownMenu`, `useHotkeys`; icons from `@sentry/icons`.
**Differs** from `../ux.md` §8 "App shell" (one 240 to 260px sidebar).

## 3. Scope bar

What the whole page is about: which project, which environment, which period. [UX §2, §3]

```
[ My projects | All envs | 14d ] [ Search for events, users, tags...      ] [ Sort ▾ ] [ Save as ]
```

- **One control in three parts**: project, environment and period triggers at `md` (36px), side
  by side at the left of the first row of every list, detail page and dashboard. Sentry joins
  them into one slab with shared joints; `ButtonBar` in 0.9.0 does not join `CompactSelect`, so
  set them 4px apart (`Flex gap="xs"`) unless a render shows the join working.
  [UI §9.6; components.md §13]
- **It scopes everything below it and nothing above.** A header above it keeps lifetime numbers
  and says so ("Events (total)"). [UX §3]
- **Search sits beside it, as a separate field.** Scope is the same on every page; search holds
  conditions on the items. Sort and the one filled button ("Save as") end the row. One row from a
  1152px container, gap 8, 16px below. [UI §12.2]
- **Labels:** "My projects", "All projects" or up to two names plus a muted `Badge` "+N"; "All
  envs" or up to two names; the period ("14d"). [SC §4.8]
- **Defaults:** my projects, all environments, the last 14 days. [UX §6]
- **Period:** presets (last hour, 24 hours, 7, 14, 30 and 90 days) apply at once. The menu's
  search takes a typed period ("2h, 4d, 8w"). [UX §2]
- **Projects and environments are staged:** ticks wait for "Apply"; "Cancel" resets. Use
  `CompactSelect` with `multiple`, `search` and a `menuFooter` holding the two buttons. [UX §2]
- **It follows the user.** The scope lives in the URL (`project`, `environment`, `statsPeriod`
  or `start` and `end`) and in local storage, and every link keeps it, so Back returns to the
  same list. [UX §1, §2]
- **A scope that cannot change stays visible**, disabled, with its reason in the tooltip. [UX §2]
- **Write the scope on every number** it changes: column tooltips say "Total in last 14 days" or
  "Matching filters"; a filtered count sits next to the filters. [UX §3, P#3]
- On a dashboard the scope bar is sticky under the top bar. [UX §8]

**Build with:** `Flex`, `CompactSelect`, `Badge`, `Button`, `Tooltip`.

## 4. Search with tokens

For lists people filter by several fields. If the job needs one free-text box, use a plain
`Input` with a search icon instead. [UX §2]

- The field is a well, at least 36px tall, radius 8, with a 14px search icon 12px from the left.
  Tokens wrap inside it with 4px between rows. [UI §10.2]
- Each filter is a flat token, 24px tall, 1px `border.secondary`, radius 5 (`sm`): the key, the
  operator, the value in accent text, and an × to remove. Each part is its own button, named
  "Edit operator for filter: is", "Edit value for filter: is", "Remove filter: is". [UX §2]
- Before typing, a menu offers the keys in groups and the recent searches. Typing `key:value`
  also works. Several values on one key read "a or b". [UX §2]
- Keyboard: Backspace at the start of the text moves into the previous token, and deletes a
  selected token; Mod+Z undoes. [UX §2]
- An invalid token is marked in place with the danger tint, and its reason opens in a tooltip
  while it has keyboard focus. [UX §2]
- The placeholder names what can be searched: "Search for events, users, tags, and more".

**Build with:** `InputGroup`, `Input`, one `Chip.Root size="sm"` per token with
`Chip.Property`, `Chip.Operator` and `Chip.Value` as `interactive` parts and `Chip.Dismiss`, the
`menu` parts or `CompactSelect` for suggestions, `Tabs` for key groups, `Tooltip`. `Chip` only
draws; the query state is yours.

## 5. The list row

One row is one problem with its counts, not one occurrence. [UX §4; UI §12.2]

```
[ ]  Error                                     41s ago   17K   ▁▃▇█   [High ▾] [AB ▾]
 •   ▍the parent link already has a child: …                 Ongoing
     [js] PROJ-12 | POST /v2/traces | 2 comments
```

- **Left cell:** a 16px `Checkbox`, and under it an 8px accent unread dot (gap 6), shown until
  the item is opened. Unread is not "new".
- **Line 1:** the type or title, 14/500, one line with ellipsis. It is the link, and the whole
  row is clickable; hover underlines it.
- **Line 2:** the message, 14/400, one line, led by the level bar (3px wide, 1em tall, radius 3,
  colours in `rules.md` §5). The full message is in a tooltip only when it is cut
  (`showOnlyOnOverflow`).
- **Line 3:** meta at 12/400 in `content.secondary`, gap 6: a short ID with a 12px project icon,
  "Unhandled" in danger text when it applies, the location, comment and replay counts, linked
  tickets. A 1×10px `border.secondary` hairline separates items and skips empty ones.
- **Numbers** sit in their own right-aligned columns: 14px tabular, abbreviated, exact on hover.
  Times use `RelativeTime`.
- **Only two controls at rest**, at the far right: the priority and owner pickers, edited in place
  in two clicks, with no selection needed. Everything else is text. **Same** as "rows carry facts"
  in `../ux.md`.
- **Hover** lays a `currentColor` layer at 6% over the row; selected rows 9%. The height follows
  the content (about 83px). 25 rows per page.
- **Clicks:** a click opens; Shift+click selects a range; Mod+click toggles one row.
- **Trend cell:** grey mini bars with no axis, 36px tall; when the list is filtered, the matching
  part in the accent over the grey total. A dashed line at the maximum carries its value at its
  right end. The state ("New", "Ongoing", "Escalating") sits under it as muted text. A "24h / 14d"
  toggle in the column header zooms the sparklines without touching the scope. Draw charts only
  near the viewport. [UX §4]
- **Sort:** each option says which question it answers, on a second line ("Relevance and
  impact."). The last choice is remembered for the unsaved list; a saved view keeps its own.
  [UX §4]

**Build with:** `Table` (`Table.Head`, `Table.HeadCell`, `Table.Body`, `Table.Row`,
`Table.Cell`), `Checkbox`, `Text` (`bold`, `ellipsis`, `size="sm"`, `variant="muted"`,
`tabular`), `Tooltip`, `RelativeTime`, `CompactSelect`, `StatusIndicator`, `Pagination`, `Link`.
Draw the level bar, the meta hairlines and the trend by hand.

## 6. Columns that drop by width

Each column answers one question and appears by the table's own width, in a fixed order. Rows
never wrap and never scroll sideways. [UX §4; UI §12.2]

| Column | Width | Shown from (container key) | Answers |
|---|---|---|---|
| Select | 32 | always | Select for bulk actions |
| Issue | `minmax(0, 1fr)`, the only one that grows | always | What and where |
| Last seen | 102 | `sm` 512 | Is it still happening? |
| Assignee | 100 | `sm` 512 | Whose is it? |
| Events | 90 | `lg` 640 | How much? |
| Trend | 191 | `xl` 768 | Spike, steady drip or dying tail? |
| Age | 90 | `2xl` 896 | New or old news? |
| Users | 90 | `2xl` 896 | How many people? |
| Priority | 90 | `4xl` 1152 | How urgent? |

- Set it with the `Table` column config: `visible={{zero: false, sm: true}}` and so on. The page
  body must be the query container. [0.9.0 `table/table.d.ts`]
- The header is 40px on `background.secondary`, 12/500 in `content.secondary` for a dense list,
  and sticky under the top bar. Cells are padded `12px 16px`; rows are split by
  `border.secondary`. [UI §12.1]
- A missing value is a muted em dash with the accessible name "No data". [rules.md §8]

## 7. Bulk selection

**Differs** from `../ux.md` §8 "Selection bar": no floating bar appears. [UX §2, §3]

- A tri-state select-all `Checkbox` (`checked="indeterminate"`) sits in the header cell.
- **Selecting rows turns the header into the toolbar**, in the same row, so nothing moves. The
  actions are `xs`: Resolve (split), Archive (split), Merge (two or more of one project), Set
  priority, then `…` with the rest and Delete in danger.
- **With the whole page selected** and more results, a line offers "Select all N that match this
  search", capped at 1,000. The cap is written in the line.
- **After an action:** a loading toast "Saving changes…", then a success toast that names the
  result ("Resolved 3 issues") with Undo. Rows that no longer match leave the list; an emptied
  last page steps back one page.
- **The Undo toast stays until the user does something else** (`duration: Infinity`, dismissed on
  the next action). **Floor:** Sentry's lasts 4 seconds, which is too short for some readers
  (WCAG 2.2.1).
- **Confirm only when the blast radius is large:** the whole page with more than one item, and
  Merge and Delete always. The dialog counts ("Resolve these 25 issues?") and says "This action
  cannot be undone." only when that is true. A dangerous dialog focuses Cancel.
- Every bulk action is also a command in the palette (section 11).

**Build with:** `Checkbox`, `ButtonBar`, `Button size="xs"`, `DropdownMenu`, `toast.loading`,
`toast.success(message, {action: {label: 'Undo', onClick}, duration: Infinity})`,
`openConfirmModal({isDangerous, priority: 'danger', ...})`.

## 8. Entity detail page

One frame for every type of record; a per-type config switches slots on or off. [UX §4; UI §13]

```
| top bar: Issues / [js] PROJ-12 [copy]                                   Give feedback |
| Error                                                   Events (total)   Users (90d) |
| ▍the parent link already has a child: …                          64K           0     |
| Ongoing | POST /v2/traces                                                             |
| [Resolve|▾] [Archive|▾] [bell] [link] […]          Priority [High ▾]  Assignee [AB ▾] |
|-----------------------------------------------------------------+-------------------|
| [All envs | 90d] [Filter events...]                         [»] | First seen 1yr ago|
| [chart: Events | Users ................] [top tags: browser ▇▇▅] | Last seen 41s ago |
| Events 45K · Replays 0 · Attachments 0      ‹ › [First Latest Rec]| Activity          |
| ▾ Highlights                                                     | [comment box]     |
| ▾ Stack trace                                                    | ...               |
| ▸ SDK                                                            |                   |
```

Bands, top to bottom:

1. **Top bar:** breadcrumbs ending in the record's short ID with a 12px icon, and a copy-ID
   button (`transparent`, `zero`).
2. **Header** (white, padding `8px 16px`, bottom border). Left: the title (`Heading as="h2"
   size="lg"`, 16/500); the message led by the level bar; a fact row in 14px muted text split by
   1×14px pipes. Right, gap 16: stats as a 12/500 label over a 16/500 tabular value. A label that
   links is accent text. Core facts show at 0; optional facts only above 0. Each label names its
   scope ("Events (total)", "Users (90d)"); a breakdown goes in a tooltip. [UX §4; SC §4.7]
3. **Action bar** (white, bottom border, padding `8px 16px`, gap 8). Left, gap 4: the split
   primary (Resolve), a split `secondary` "not now" (Archive, whose main click is the safe
   variant, "Until escalating"), then icon buttons (subscribe, share, `…`), all `sm`. Right, gap
   16: ownership fields as a muted label plus a compact picker. Destructive actions only in `…`.
   After the outcome the primary gives way to a status line and a `secondary` "Unresolve".
   [UX §2, §3]
4. **Work area** on `background.secondary`, padding `0 16px 24px`. First the scope row: the scope
   bar without projects, a "Filter events…" field, and the side panel toggle. These filters drive
   the chart, the tag summary, the record navigation and first and last seen. [UX §3]
5. **The aggregate before one sample.** A white chart card (1px border, radius 6) with
   Events and Users as raised toggles on its left and a 100px grey bar chart; beside it, the top
   tag values as 8px bars in the first three series colours. [UI §13]
6. **Tabs with counts**, sticky: `Tabs` whose `TabList` has `variant="floating"`, each tab with
   its count. A
   supported tab with nothing in it shows "0"; a tab that does not apply is hidden; five to seven
   tabs at most. Then the record navigation: ‹ ›, a small "First / Latest / Recommended" choice
   (`SegmentedControl size="xs"`), and "Copy as" at `xs`. [UX §4; UI §10.7]
7. **The record as folding sections**, most useful first: a short "Highlights" list, then the
   detail; plumbing starts closed. Open or closed is remembered per section across all records.
   A closed section does not render its content and does not show its actions. Each section has
   its own error boundary. A "Jump to" list links the sections present, opening a closed one
   before it scrolls. Titles are 16/500, with a 1px `border.primary` rule and 12px of space after
   each section. [UX §4; UI §10.17]
8. **Side panel**, 325px, white, padding `12px 16px`, left border. In order: first and last seen
   (they follow the environment filter), help or automation, links to other systems, activity
   (the comment box first, newest on top, three entries then "View N more" in a drawer), people,
   related records. It holds context and conversation, not actions. A promotion lives here as a
   plain card with a `secondary` button. Below a 1152px content width the panel drops under the
   content and its toggle goes. [UX §4; UI §13]

The page reads in two tones: white bands for what this is and what you can do, a
`background.secondary` work area for the evidence, with white cards inside it. [UI §13]

**Build with:** `Grid` (`columns={{zero: '1fr', '4xl': 'minmax(0, 1fr) 325px'}}`), `Heading`,
`Text`, `Separator`, `ButtonBar`, `Button`, `DropdownMenu`, `CompactSelect`, `Tabs`, `Badge`,
`SegmentedControl`, `Disclosure` (`expanded`, `onExpandedChange`), `TextArea`, `RelativeTime`,
`InfoText`, `Tooltip`, `useDrawer`, `openConfirmModal`. Draw the chart and the tag bars by hand.

## 9. Dashboard

Extends `../ux.md` §8 "Dashboard". [UX §8; UI §14]

**Page, top to bottom.**

1. **Top bar:** "Dashboards / <title>", a star toggle, and a "Dashboard actions" `…` menu
   (Rename, Duplicate, Export, Delete).
2. **Control band**, sticky, padding `12px 16px 16px`, gap 12: the scope bar, a releases select,
   one chip per global filter, and "+" to add one. When filters change, "Save" and "Cancel"
   appear inline, only while they are unsaved. Editing is blocked meanwhile, with the reason in
   the Edit button's tooltip. Filters apply to every widget.
3. **Actions** (only on a dashboard the user edits; a read-only dashboard has none and no filled
   button, as in `../ux.md`), gap 8: "Add widget ▾" (`primary`, `sm`) and "Edit" (`secondary`, `sm`). While the
   filters are unsaved, "Save" is the one `primary` and "Add widget" turns `secondary`.
   **Differs** from Sentry, which shows both filled (`rules.md` §4).
4. **The grid.**

**Grid.**

- 6 columns, 2 when narrow; rows at least 120px, growing with content (`minmax(120px, auto)`); gaps 16px both ways. A 2-row widget is at least 256px tall.
  Switch on the grid's container width. **Differs** from Sentry, which switches on an 800px
  window.
- A new widget is 2 columns wide; 1 row for a big number or text, 2 rows for a chart or a table.
  It scrolls itself into view.
- At most 30 widgets. At the limit, "Add widget" is disabled with "Dashboards hold up to 30
  widgets." On a phone, widgets stack and cannot be dragged.

**Widget card.** [UI §14.2]

- `background.primary`, 1px `border.primary`, radius 6, no shadow, no hover elevation, at least
  96px tall. Each card is a query container, so its content reflows by its own width.
- Header, 38px (padding `12px 16px 0`, gap 6): the title at 16/500 on one line, with a tooltip
  only when cut; muted badges; then the actions on the right, gap 4, as `xs` `transparent` icon
  buttons: an `InfoTip` for the description, a `…` menu (Open in…, Duplicate, Edit, Delete), and
  expand, which opens the widget full size with more rows and its own zoom.
- Body: padding `0 16px 12px`. Footer, when there is one: a top border, padding `8px 16px`.
- **Actions show on hover or focus with a mouse, and always on touch.** Wrap them in
  `RevealOnHover`; every icon has an `aria-label` and a tooltip; a primary action is never hidden.
  **Floor:** `../ux.md` §7 bans actions that exist only on hover. [UX §3; SC §1.9]

**Four states, each at the widget's final size.** [UX §5; UI §14.2]

| State | Shows |
|---|---|
| Loading | A skeleton at the widget's size, or a `Spinner` in a `role="status"` region when the height is unknown |
| Error | A warning icon, "Unable to load <title>." in muted text, and Retry. The `…` menu becomes Retry only |
| Empty | "No data to plot." and "Try adjusting the filters." |
| Loaded | The chart, table, number or text |

A widget renders only once it has been in the viewport. A big number in its loading state is a
skeleton, never a dash (`rules.md` §8). **Differs** from Sentry, which shows "—" while loading.

**Charts inside widgets.** [UI §14.4, §14.5; UX §8]

- One scope for every widget. Zooming one time chart sets the period of every widget.
- Line charts when in doubt; area only when the series are parts of a total; bars have square
  corners. A category axis is bars.
- Horizontal gridlines only, `border.transparent.neutral.muted` at 30%. Axis labels muted; the
  first and last x labels are hidden.
- A legend appears above the chart only with two or more series. Each item is a checkbox that
  hides or shows its series; what does not fit goes into "+N more".
- The incomplete last bucket is faded (bars at 50%) or dotted (lines). The previous period is a
  dotted neutral line. Releases are marks under the axis. Thresholds are zones at 10% opacity
  labelled "Good", "Meh" and "Poor".
- The tooltip is white with a 1px ring and the hard `shadow.high`: series name at 400 on the
  left, the value on the right in 12px tabular, the date in a footer.
- A big number fills its card at weight 400, tabular. Beside it, the change from the previous
  period with an arrow, coloured by its good direction (`rules.md` §8).

**Edit mode.** [UX §8]

- "Edit" turns the page into a mode with "Cancel" (`transparent`) and "Save and finish"
  (`primary`). The filters are disabled.
- A veil (`background.secondary` at 70%) covers each card. Four `xs` `transparent` icons sit at
  its top right: drag, edit, duplicate, delete. A disabled one says why.
- A dashed "+" tile ends the grid: 110px tall, 2px dashed `border.primary`, radius 6.
- The widget builder slides in from the side with a live preview. Its sections, in order: name
  and description, dataset, type, what to show, filter, thresholds, group by, sort. A new widget
  is called "Custom widget". A library offers named templates, each with one line of description.

**Build with:** `Grid` (`columns="repeat(6, minmax(0, 1fr))"`, `autoRows="minmax(120px, auto)"`, `gap="xl"`),
`Container` (`background="primary"`, `borderColor="primary"`, `radius="md"`,
`containerType="inline-size"`), `Flex`, `Heading`, `Text`, `Button`, `DropdownMenu`, `InfoTip`,
`Tooltip` (`showOnlyOnOverflow`), `RevealOnHover`, `Spinner`, `Table`, `Badge`, `Checkbox`,
`useDrawer` or `SlideOverPanel` for the builder.

## 10. Empty, loading and error

[UX §5; UI §10.20, §10.21]

**Empty.** Use `EmptyState`: a title whose first line says what to do, a muted description up to
48 characters wide, an optional illustration, one action.

| Case | Example |
|---|---|
| No results | "No issues match your search." / "Double check your project, environment, and date filters." + "Clear filters" |
| Nothing left to do | "No unresolved issues." / a second line in the product's own voice, if it has one |
| First use | An illustration, one sentence on why it is empty, and the setup action |
| Empty tab or table | The tab keeps its slot with "0"; the table keeps its headers with one line above the empty body |

**Loading.** Placeholders, not spinners. [UX §5]

- A skeleton is a static `background.tertiary` block, radius 6, at the final size of what it
  replaces, hidden from screen readers while its region is `aria-busy`. No shimmer, no pulse.
- A spinner is only for primary content whose height is unknown, inside a `role="status"` region.
- Keep the header and the side panels in place between views.
- A busy button uses `busy`.

**Error.**

- Data that failed to load: `Alert variant="danger"` with "Unable to load <what>." and Retry.
- A failed action: `toast.error("Unable to <action>")`.
- A page that crashed: what happened and what to try, in plain words, then the product's voice
  if it has one.
- A field that saves on its own: no toast. An inline spinner, then a check that fades after 2
  seconds, or a warning icon with its reason.
- A control the user may not use: visible, disabled, with the reason, and still focusable.

## 11. Command palette

The keyboard's one door into the product. Sentry has no j and k list keys and no single-key
triage; every action is in the palette instead. Behaviour as `../ux.md` §8 "Command menu"; the
look and the order below are Sentry's. [UX §3; UI §10.15; SC §4.10]

- Opens with Mod+K (and Mod+Shift+P), also from inside a field, and from the search button at
  the rail foot, whose tooltip shows the key.
- A centred dialog, 608px wide, padding 4, radius 12 at the top and 6 at the bottom, 1px
  `border.primary` and `shadow.high`. The search field is a 36px well that keeps focus;
  placeholder "Search for commands…". Results scroll inside at most
  `min(100vh - 128px - 4rem, 400px)`.
- **Ordered by context:** the current record's actions first, then the page's (filters, sorts,
  saving a view), then global ("Go to…"), help last.
- A nested result shows where it lives ("Go to › Settings"). A link row ends with `IconOpen` or
  `IconLink`.
- A footer teaches the keys with sunken `Kbd` caps: ↑↓ Move, ↵ Select, ⇧↵ New tab, ⌘K Close.
- No results: a plain line with the query, a suggestion, and a "Give feedback" row the arrow keys
  reach.
- Every row action and bulk action is also a command here.

**Build with:** `openModal`, `InputGroup`, `Input`, the `menu` parts (`ListItem`, `SectionLabel`),
`Kbd`, `useHotkeys`, `Tooltip`.
