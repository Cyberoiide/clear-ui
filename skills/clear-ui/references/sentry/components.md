# Sentry mode: Scraps components

Every public export of `@sentry/scraps` 0.9.0 and `@sentry/icons` 0.1.0, grouped by job.
Prop names and values come from the published `.d.ts` files. The "when to use" notes are our
own summary of Sentry's component docs (master `5958e5a3`). Where master has a prop that 0.9.0
does not, this file follows 0.9.0 and says so.

Read `README.md` in this folder first for setup and the colour override. Read `rules.md` for the
look and `ux.md` for page patterns.

## Contents

1. Import rules
2. Pick the component (dashboard needs)
3. Layout
4. Text
5. Buttons and triggers
6. Inputs and forms
7. Feedback
8. Containers and overlays
9. Data
10. Provider and theme
11. Other exports
12. Icons
13. Not in the package

## 1. Import rules

- There is no root export. Import each component from its subpath, as listed below.
  `import {Button} from '@sentry/scraps/button';`
- Peer dependencies, all required: `react` 19, `react-dom` 19, `@emotion/react` 11.14,
  `@tanstack/react-form` 1, `@tanstack/react-query` 5 and `zod` 4 (the last three for the form
  subpath).
- Wrap the app once in `ScrapsProvider` and load `@sentry/scraps/theme.css` once (section 10).
- Never copy Scraps or icon source into the project. Install the packages (licence FSL-1.1-Apache-2.0).
- Sentry's README says the package is designed for Sentry and not intended for other products.
  Use it only to match Sentry's look, and pin the version: 0.x releases can rename props.
- Build with these components. Do not restyle them with your own CSS, and do not draw look-alikes.
  If no component fits, compose layout primitives (`Container`, `Flex`, `Stack`, `Grid`) before
  writing a styled element.

Shared value sets used below:

| Name | Values |
|---|---|
| `SpaceSize` (gap, padding) | `0` 0, `2xs` 2px, `xs` 4px, `sm` 6px, `md` 8px, `lg` 12px, `xl` 16px, `2xl` 24px, `3xl` 32px |
| `RadiusSize` | `0`, `2xs` 3px, `xs` 4px, `sm` 5px, `md` 6px, `lg` 8px, `xl` 12px, `2xl` 16px, `full` |
| `FormSize` (inputs, selects, menus) | `md` 36px, `sm` 32px, `xs` 28px |
| `ButtonSize` | `md` 36px (default), `sm` 32px, `xs` 28px, `zero` 24px |
| `TextSize` | `xs` 11px, `sm` 12px, `md` 14px, `lg` 16px, `xl` 20px, `2xl` 24px |
| `HeadingSize` | `TextSize` plus `3xl` 32px, `4xl` 40px |
| `IconSize` | `xs` 12px, `sm` 14px, `md` 16px (default), `lg` 24px, `xl` 32px, `2xl` 72px |
| Content variant (`Text`) | `primary`, `secondary`, `muted`, `accent`, `success`, `warning`, `danger`, `promotion`, `inherit` |
| Background token | `primary`, `secondary`, `tertiary`, `overlay`, `<status>.vibrant`, `transparent.<status>.muted` |
| Border token | `primary`, `secondary`, `<status>.muted/moderate/vibrant`, `transparent.<status>.*`, `none` |
| `Responsive<T>` | a value, or an object keyed by container size (`zero`, `3xs` 320 … `5xl` 1280px) or `screen:<size>` (`xs` 500, `sm` 800, `md` 992, `lg` 1200, `xl` 1440px) |

`<status>` is `accent`, `danger`, `warning`, `success`, `promotion` or `neutral`.
Prefer container keys. Set `containerType="inline-size"` on the parent, so a widget responds to
its own width, not the window's.

## 2. Pick the component (dashboard needs)

| Need | Use | Notes |
|---|---|---|
| Scope bar (project / environment / period) | 3 × `CompactSelect` in a `Flex gap="xs"` | Sentry's joined `PageFilterBar` is app code, not in npm. `ButtonBar` joins buttons and `DropdownMenu`, not `CompactSelect` (see 13). |
| Period presets in a toolbar | `SegmentedControl` (2-5 options) or `CompactSelect` (more) | Changes apply at once. |
| Split primary action ("Resolve ▾") | `ButtonBar` > `Button variant="primary"` + `DropdownMenu` whose `trigger` returns `OverlayTrigger.IconButton` with `IconChevron` | Same `variant` and `size` on both halves. |
| Row or card actions ("…") | `DropdownMenu` with `trigger` → `OverlayTrigger.IconButton icon={<IconEllipsis />}` | `aria-label` names the target. |
| Hover-only row actions | `RevealOnHover` + `RevealOnHover.Action` | Secondary actions only. Always visible on touch. |
| Saved views nav | `Stack as="nav"` of `Link` rows with `Text` and a muted `Badge` count | Scraps has no nav or sidebar component. |
| Views inside one page | `Tabs` (state) or `LinkTabs` (URL) | Overflow menu is built in. |
| Tab with a count | `TabList.Item` with label + `Badge variant="muted"`, and `textValue` set | `textValue` keeps keyboard search and the overflow menu readable. |
| KPI tile | `Container borderColor="primary" radius="md" padding="lg xl"` > `Text size="sm" variant="muted"` label + `Text size="2xl" tabular` value + `Text size="sm" variant="success"` or `"danger"` delta | Missing value: `—`, not `0`. Define the metric with `InfoTip`. |
| Widget card | `Container background="primary" borderColor="primary" radius="md"` > `Flex justify="between"` header (`Heading as="h3" size="lg" ellipsis` + actions) > content | No shadow. One card style for every widget. |
| Widget states | Loading `Spinner mini` or `IndeterminateLoader`; error `Alert variant="danger"`; empty `EmptyState` | Render all four states. |
| Widget grid | `Grid columns="repeat(6, 1fr)" autoRows="minmax(120px, auto)" gap="xl"`; each widget is a `Container column="span 2" row="span 2"` | Sentry dashboards: 6 columns, 120px rows, 16px gaps. `minmax` lets a widget grow with its content instead of clipping. Below about 640px: `columns="1fr"`, `autoRows="auto"`, `column="auto"`. |
| Side panel next to a table | `SlideOverPanel mode="passive"` or `useDrawer()` with `mode: 'passive'` | Resizable split: `SplitPanel`. |
| Side panel sections | `Disclosure size="sm"` per section, `Stack.Separator` between groups | Remember open state yourself (localStorage). |
| Key-value details in a panel | `DescriptionList` (`striped` when it spans the panel) | Muted terms, values wrap. |
| Table of records | `Table` + `Table.HeadCell sort onSort` | Empty or failed rows: `Table.StatusBody`. 0.9.0 cells have no padding or fill: put a `Flex` inside each cell (`starter.html`). |
| Next / previous page | `Pagination` with `caption` ("1-25 of 100") | Cursor based, no page numbers. |
| Active filter tokens | `Chip property operator value onDismiss` | Presentation only, holds no state. |
| Status dot | `StatusIndicator` (`animationIterationCount={0}` when static) | Pair with text or give `aria-label`. |
| Status label | `Tag variant="danger"` etc. | Short words only. |
| Times | `RelativeTime` in lists, `DateTime` in details | |
| Copy an ID or URL | `CopyToClipboardButton` | |
| Confirm a destructive action | `Confirm` / `openConfirmModal` with `isDangerous` | Cancel gets focus. |
| Short result message | `toast.success` / `toast.error` | Not for auto-save, not for critical info. |
| Page-level warning | `Alert` (inline) or `Alert system` (full-width banner) | |

## 3. Layout

Import: `@sentry/scraps/layout`. Exports `Container`, `Flex`, `Grid`, `Stack`, `Surface`, plus
`useContainerBreakpoint`, `useResponsivePropValue`, `useHasContainerQuery`,
`ContainerQueryProvider`, `getSpacing`, `getRadius`, `getMargin`.

| Component | Key props | Use for | Not for |
|---|---|---|---|
| `Container` | `as`, `padding` (1-4 `SpaceSize`), `background`, `borderColor` (+ `borderTopColor` …), `borderWidth` (`md` 1px, `lg` 1.5px, `xl` 2px, `2xl` 4px), `radius`, `width`/`height`/`min*`/`max*`, `position`, `overflow`, `containerType`, and grid placement `column`, `row`, `area` (e.g. `column="span 2"`) | A box with padding, border or background | Laying out children: use `Flex`, `Stack` or `Grid` |
| `Flex` | All `Container` props + `direction`, `align`, `justify`, `gap`, `wrap`, `flex` | Rows; anything that needs `wrap` or `flex` | Plain vertical lists: use `Stack` |
| `Stack` | `Flex` props, column by default; `Stack.Separator` (orientation follows the stack) | Vertical lists, form sections, panel sections | |
| `Grid` | All `Container` props + `columns`, `rows`, `areas`, `autoRows`, `autoColumns`, `flow`, `gap`, `align`, `justify`, `justifyItems` | Dashboards, label/value grids, two-axis layouts | One axis: use `Flex` or `Stack` |
| `Surface` | `variant` `primary` / `secondary` / `tertiary`; or `variant="overlay"` + `elevation` `low` / `medium` / `high` | A flat content area by depth; a floating layer | Cards inside cards |

- `as` accepts `article`, `aside`, `section`, `header`, `footer`, `main`, `nav`, `ul`, `ol`, `li`,
  `dl`, `label`, `span`, `td`, `th`, `fieldset`, `figure`, `summary`, `hr`, `blockquote`, `div`.
- Use the `as` prop for semantics. Use the render-function child (`{({className}) => …}`) only to
  give layout styles to a custom component without an extra DOM node.
- Space children with `gap` on the parent. The `margin` props exist but Sentry treats them as
  deprecated.
- `justify` takes `start`, `end`, `center`, `between`, `around`, `evenly` (not `space-between`).
  `Flex` adds `left` and `right`; `Grid` adds `stretch`, and so does `alignContent` on `Grid`.

## 4. Text

Import: `@sentry/scraps/text`. Exports `Text`, `Heading`, `Prose`.

| Component | Key props | Use for | Not for |
|---|---|---|---|
| `Text` | `as` (`span` `p` `label` `div` `time` `legend`), `size` (`TextSize`), `variant` (content variant), `bold`, `italic`, `monospace`, `tabular`, `fraction`, `uppercase`, `underline` (`true` / `'dotted'`), `ellipsis`, `wrap`, `textWrap`, `wordBreak`, `align`, `density` (`compressed` `default` `comfortable` `fixed`) | All text. `tabular` for every number in a column or tile | Raw `<p>` or `<span>` with your own styles |
| `Heading` | `as` (required, `h1`-`h6`), `size` (`HeadingSize`), `variant`, `ellipsis`, `monospace` | Every heading; the level sets semantics, `size` sets the look | Bold body text (`bold` and `uppercase` are not on `Heading`) |
| `Prose` | `as` | Long text with several paragraphs, lists and code | Single labels |

- `Text` has no `color` prop. Use `variant`.
- `ellipsis` excludes `wrap` and `display`. Pair it with `Tooltip showOnlyOnOverflow` or
  `InfoText mode="overflowOnly"` so the full text stays reachable.
- Inline code: `@sentry/scraps/code` exports `InlineCode` (`variant` `accent` default, `neutral` in
  headings). `@sentry/scraps/code/inlineCode` is the same component on its own entry.
- Quotes: `@sentry/scraps/quote` exports `Quote` (`source` = `{author, href, label}`).

## 5. Buttons and triggers

Import: `@sentry/scraps/button` exports `Button`, `LinkButton`, `ButtonBar`.

| Component | Key props | Use for | Not for |
|---|---|---|---|
| `Button` | `variant` `secondary` (default) / `primary` / `danger` / `warning` / `transparent` / `link`; `size` (`ButtonSize`); `icon`; `busy`; `disabled`; `tooltipProps`; `aria-label` (required when there are no children) | Actions | Navigation: use `LinkButton` |
| `LinkButton` | Same styling props + `to` (internal; `openInNewTab`, `replace`, `preventScrollReset`) or `href` + `external` | Navigation that must look like a button | Actions |
| `ButtonBar` | `orientation` `horizontal` / `vertical`; `size` `xs` / `sm` / `md` (passed to children); all `Grid` props except `gap` | Joined buttons with one shared edge; split buttons | Tracking which button is active (it holds no state; use `SegmentedControl`) |

- 0.9.0 uses `variant`. Older Sentry code and some docs say `priority`. Do not use `priority` on
  `Button`.
- Use `primary` for the one main action of an area. `danger` only for destructive actions.
- `busy` shows that an async action is running. `disabled` says the action is unavailable; add
  `tooltipProps={{title: '…'}}` to say why.
- The button sizes its icon. Do not set `size` on an icon inside a button.
- Sentry usage: page filters `md`, issue-detail actions `sm`, bulk actions on list rows `xs`.

Import: `@sentry/scraps/segmentedControl` exports `SegmentedControl`.

| Props | Values |
|---|---|
| `value`, `onChange` | required, controlled |
| `aria-label` or `aria-labelledby` | required (names the group) |
| `priority` | `default` (outlined), `primary` (filled selected), `secondary` |
| `size` | `FormSize` |
| `SegmentedControl.Item` | `key`, children, `icon`, `disabled`, `tooltip`, `textValue`. The 0.9.0 item type has no `aria-label`: give icon-only items a `tooltip` and check their accessible name in the browser |

- Use it for 2-5 options in a toolbar or header, always visible, applied at once (view switch,
  period). Use `Tabs` when each option has its own panel or there are more than 5. Use `Radio` in a
  form that is submitted.

Import: `@sentry/scraps/compactSelect` exports `CompactSelect`, `CompositeSelect`, `ListBox`,
`MenuComponents`, `HighlightText`, `TriggerLabel` and option helpers.

| Prop | Values |
|---|---|
| `options` | `{value, label, details?, leadingItems?, trailingItems?, disabled?, tooltip?, textValue?}` or sections `{key, label, options}` |
| `value`, `onChange` | single value; with `multiple` an array |
| `multiple`, `clearable`, `search` (`true` or `{placeholder, filter, highlight, onChange}`) | |
| `size` | `FormSize` |
| `trigger` | `(props, isOpen) => <OverlayTrigger.Button {...props}>…</OverlayTrigger.Button>` |
| `menuTitle`, `menuFooter`, `menuHeaderTrailingItems`, `menuWidth`, `maxMenuHeight`, `emptyMessage`, `loading`, `disabled`, `position` | |

- Use it for controls that keep a chosen value outside a form: project, environment, period,
  sort. Inside a form, use `Select`.
- Long lists virtualise themselves.
- `CompositeSelect` puts several selection groups in one menu.

Import: `@sentry/scraps/dropdownMenu` exports `DropdownMenu`.

| Prop | Values |
|---|---|
| `items` | `{key, label, onAction?, to?, externalHref?, details?, leadingItems?, trailingItems?, priority? ('default' / 'primary' / 'danger'), disabled?, hidden?, children?, submenu?, tooltip?, textValue?}` |
| `triggerLabel` or `trigger` | one of the two; `trigger` returns `OverlayTrigger.Button` or `OverlayTrigger.IconButton` |
| `size`, `menuTitle`, `menuFooter`, `search`, `position`, `isDisabled`, `minMenuWidth`, `closeOnSelect` | |

- Use it when items do something or go somewhere. When the item becomes a kept value, use
  `CompactSelect`.
- Group items with `children` (no `submenu`). Set `submenu` with `children` for a nested menu.
- Keys must be unique across the whole menu, submenus included.
- Put the delete item last with `priority: 'danger'`.

Import: `@sentry/scraps/overlayTrigger` exports `OverlayTrigger.Button` and
`OverlayTrigger.IconButton` (needs `icon` and `aria-label`). They take `Button` styling props plus
`prefix` and `showChevron`. Spread the trigger props onto them; never onto a plain `Button`.

Import: `@sentry/scraps/menu` exports the shared menu pieces (`DropdownButton`, `ListItem`,
`Header`, `Footer`, `Title`, `SectionLabel`, `Search` …). Use them only to build a new menu-like
control; `DropdownMenu` and `CompactSelect` already use them.

Import: `@sentry/scraps/clipboard` exports `CopyToClipboardButton` (`text`, `aria-label`,
`successMessage`, `errorMessage`, `onCopy`, Button styling props).

## 6. Inputs and forms

| Import | Component | Key props | Use for | Not for |
|---|---|---|---|---|
| `input` | `Input` | `size` (`FormSize`), `monospace`, `readOnly`, `nativeSize` (the HTML `size`), native input props | Plain text field | Fields with icons or buttons inside |
| `input` | `InputGroup` | children `InputGroup.LeadingItems` / `.Input` / `.TextArea` / `.TrailingItems` (`disablePointerEvents` on decorative items) | Search field with icon, unit suffix, clear button | |
| `input` | `OTPInput` | `format` (e.g. `'000-000'`), `onComplete`, `uppercase` | One-time codes | |
| `textarea` | `TextArea` | `size`, `autosize`, `rows`, `maxRows`, `monospace` | Multi-line text | |
| `numberInput` | `NumberInput` | `min`, `max`, `step`, `formatOptions`, `value`/`onChange` or `defaultValue`, `size` | Bounded numbers with step buttons | |
| `numberInput` | `NumberDragInput` | `axis` `x`/`y`, `min`, `max`, `shiftKeyMultiplier` | Tuning a threshold by dragging | Ordinary numbers |
| `select` | `Select` | `options`, `value` (`null` when empty), `onChange`, `multiple`, `clearable`, `searchable`, `creatable`, `size`, `placeholder`, `isLoading`, `disabled` | Choosing a value inside a form | Toolbar filters: use `CompactSelect` |
| `checkbox` | `Checkbox` | `checked` (`true`/`false`/`'indeterminate'`, controlled only), `size` (`FormSize`) | Independent on/off in a list or form | |
| `radio` | `Radio` | `size` `xs`/`sm`/`md`, shared `name` | One choice from a set, in a form | Toolbars: use `SegmentedControl` |
| `switch` | `Switch` | `size` `sm`/`lg`, `checked` or `defaultChecked` | A setting that applies at once | Choices that wait for Submit: use `Checkbox` |
| `slider` | `Slider` | `min`, `max`, `step`, `value`/`onChange` or `defaultValue`, `onChangeEnd`, `ticks`, `formatOptions` | A value in a range | Exact numbers: use `NumberInput` |
| `toggleCard` | `ToggleCard` | `variant` `radio`/`checkbox` (+ `checked`, `onChange`, `details`) or `button`; `ToggleCard.Indicator` | A large choice card (plan, template) | Dense lists |

- Every field needs a label: a `<label>`, `aria-label` or `aria-labelledby`. `Switch` has none of
  its own.
- `readOnly` keeps the value focusable and submitted; `disabled` removes it from the form.

Forms: `@sentry/scraps/form` exports `useScrapsForm`, `formOptions`, `defaultFormOptions`,
`withForm`, `withFieldGroup`, `setFieldErrors`, `AutoSaveForm`, `AutoSaveContextProvider`,
`FieldGroup`, `DisplayField`, `useStackedLayout`, `FormSearch`, `useStore`.
`@sentry/scraps/form/formErrorContext` exports `FormErrorContextProvider` and `useFormErrorMapper`.

| Need | Use |
|---|---|
| A form with a Submit button (create flows, dialogs) | `useScrapsForm` with a zod schema; fields through `form.AppField` (`Input`, `Number`, `Password`, `TextArea`, `Select`, `SelectAsync`, `CompactSelect`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Range`) and `form.SubmitButton` |
| A settings page where each field saves itself | `AutoSaveForm` (`name`, `schema`, `initialValue`, `mutationOptions`, `confirm` for risky changes) |
| Label beside field / label above field | `field.Layout.Row` / `field.Layout.Stack` (`label`, `hintText`, `required`, `variant="compact"`) |
| A titled group of fields | `FieldGroup` (`title`) |
| A read-only value next to fields (created date) | `DisplayField.Row` / `DisplayField.Stack` |

- Auto-save shows its own inline status. Do not add toasts for it.
- Forms validate on submit first, then on every change.

## 7. Feedback

| Import | Component | Key props | Use for | Not for |
|---|---|---|---|---|
| `alert` | `Alert` | `variant` (required) `muted`/`info`/`warning`/`success`/`danger`; `system` (full-width banner); `showIcon`, `icon`; `trailingItems` (buttons as `Alert.Button`); `expand`, `defaultExpanded` | A message that stays on the page | Transient results: use `toast` |
| `alert` | `Alert.Container`, `AlertLink` | `AlertLink`: `variant` + `to`, or `href` + `openInNewTab`, or `onClick` | Spacing several alerts; an alert that is a link | |
| `toast` | `toast.success` / `.error` / `.loading` / `.message` / `.dismiss` | `(message, {duration, id, action: {label, onClick}, onDismiss})`; default 6000 ms, `Infinity` keeps it | Short confirmation of an action, with optional Undo | Auto-save status; information the user must review |
| `tooltip` | `Tooltip` | `title` (required), `position` (`top` … `auto`), `delay`, `maxWidth`, `disabled`, `showOnlyOnOverflow`, `skipWrapper`; `Tooltip.Header` / `.Grid` / `.Row` / `.Footer` for labelled values | Labels for icon buttons; full text of truncated values; chart point details | Defining a term (use `InfoText`) or a help icon (use `InfoTip`) |
| `info` | `InfoText` | `title`, `mode="overflowOnly"`, all `Text` props | Defining a term inline (dotted underline) | |
| `info` | `InfoTip`, `DisabledTip` | `title`, `size`, `position` | An (i) next to a heading or setting; why something is disabled | |
| `badge` | `Badge` | `variant` `muted`/`info`/`success`/`warning`/`danger`/`highlight`/`promotion`/`internal`/`alpha`/`beta`/`new`/`experimental` | Counts and small markers | Status words: use `Tag` |
| `badge` | `Tag` | `variant` `muted`/`info`/`success`/`warning`/`danger`/`promotion`; `icon`; `onDismiss` | Status labels ("Resolved", "Regressed") | |
| `badge` | `FeatureBadge` | `type` `alpha`/`beta`/`new`/`experimental`/`debug` | Marking a feature's release stage | |
| `chip` | `Chip` | `property`, `operator`, `value`, `size` `xs` 20px / `sm` 24px / `md` 28px, `onDismiss` or `readonly`; parts `Chip.Root` / `.Property` / `.Operator` / `.Value` / `.Dismiss` | Filter tokens; a read-only summary of a filter | Status: use `Tag` |
| `statusIndicator` | `StatusIndicator` | `variant` `accent`/`danger`/`warning`/`success`/`promotion`/`muted`; `animationIterationCount` (`0` static, number, `'infinite'`) | Live or new state dot | A dot as the only signal |
| `emptyState` | `EmptyState` | `title` (required), `description`, `illustration`, `action`; `Flex` props | No results, no data yet, first-time setup | |
| `loader` | `IndeterminateLoader` | `variant` `vibrant`/`monochrome` | Loading a page or panel of unknown length | |
| `spinner` | `Spinner` | `mini`, `size` (px), `relative`, children (message) | Inline or widget loading | |

- Omit the `aria-label` of a `StatusIndicator` when visible text says the same thing.
- Tooltip section headers are sentence case.

## 8. Containers and overlays

| Import | Component | Key props | Use for | Not for |
|---|---|---|---|---|
| `disclosure` | `Disclosure` | `size` `xs`/`sm`/`md`, `variant` `default`/`outline`, `expanded` or `defaultExpanded`, `onExpandedChange`, `as` `section`/`div`; `Disclosure.Title` (`leadingItems`, `trailingItems`) and `Disclosure.Content` | Collapsible sections in a side panel or long record | Hiding primary content |
| `drawer` | `useDrawer()` → `openDrawer(renderer, options)`, `closeDrawer`, `isDrawerOpen`; `DrawerHeader`, `DrawerBody` | options: `ariaLabel` (required), `mode` `blocking` (default) / `passive`, `drawerWidth`, `drawerMaxWidth`, `resizable`, `drawerKey`, `onClose`, `shouldCloseOnInteractOutside`, `shouldCloseOnLocationChange` | One app-wide panel from the right; `passive` beside a live table | More than one panel at a time |
| `slideOverPanel` | `SlideOverPanel` | `position` `right`/`left`/`bottom`, `mode` `blocking`/`passive`, `panelWidth`, `height`, `ariaLabel`, `topOffset`; children may be `({isOpening}) => …` | A panel you place yourself (builders, editors) | |
| `splitPanel` | `SplitPanel` | `sized`, `fill`, `defaultSize` (double-click reset), `initialSize`, `minSize`, `maxSize`, `fillMinSize`, `orientation`, `resizable`, `onResizeEnd` | Two panes the user resizes | Equal columns; more than two panes |
| `modal` | `useModal()` → `openModal(renderer, options)`; `openModal`, `closeModal` | renderer gets `Header` (`closeButton`), `Body`, `Footer`, `closeModal`; options `closeEvents` `all`/`none`/`backdrop-click`/`escape-key`, `onClose` | A task that must finish or be cancelled | Details the user reads beside the list: use a drawer |
| `confirm` | `Confirm` (wraps a clickable child), `openConfirmModal` | `message`, `header`, `confirmText`, `cancelText`, `priority` (a Button `variant`), `isDangerous`, `onConfirm` (may return a Promise), `errorMessage` | Confirming destructive or risky actions | Undoable actions: act, then offer Undo |
| `separator` | `Separator` | `orientation` (required), `borderColor`, `margin`, `padding` | A hairline between groups | Spacing (use `gap`) |
| `backdrop` | `Backdrop` | `zIndex` `drawer`/`modal`/`widgetBuilderDrawer` | Only for a custom overlay | |
| `revealOnHover` | `RevealOnHover`, `RevealOnHover.Action` (`visible`) | `Flex` props or a `({className})` child | Secondary actions on rows and cards | Primary actions |

- In `blocking` mode a drawer closes on outside click and on route change. Store drawer state in
  the URL when it should survive a reload.
- Guard `openDrawer` calls (`isDrawerOpen`, or a stable callback). Each call re-renders every user.

## 9. Data

| Import | Component | Key props | Use for |
|---|---|---|---|
| `table` | `Table` | `columns` (`{key, width?, resizable?, visible?}`; widths may be `Responsive`), `flexibleLastColumn`, `minimumColumnWidth` (90), `onColumnResize`, `prependColumnWidths` | Rows under one header |
| `table` | `Table.Head` (`sticky`), `Table.Body`, `Table.Row` (`divider`), `Table.Cell`, `Table.HeadCell` (`align` `left`/`center`/`right`, `sort` `asc`/`desc`, `onSort` or `to`), `Table.Status`, `Table.StatusBody` | Sections, sortable headers, one full-width status row |
| `tabs` | `Tabs` (`aria-label` or `aria-labelledby` required; `value` + `onChange`, or `defaultValue`; `size` `xs`/`sm`/`md`; `orientation`; `disabledKeys`), `LinkTabs` (same name rule; `value` from the route; every item needs `to`) | Views of one page |
| `tabs` | child function gives `TabList` (`variant` `flat`/`floating`), `TabList.Item` (`key`, `disabled`, `hidden`, `tooltip`, `textValue`), `TabPanels`, `TabPanels.Item` | Only the selected panel is mounted |
| `pagination` | `Pagination` (`previous`/`next` = `{cursor, disabled}`, `onCursor(cursor, delta)`, `caption`, `size`, `disabled`) | Cursor paging below a table |
| `descriptionList` | `DescriptionList` (`columns`, `gap`, `striped`, `terms` `muted`/`strong`, `nowrap`, `align`) with `DescriptionList.Term` / `.Details` | Short key-value pairs in a panel or tooltip |
| `dateTime` | `DateTime` (`date`, `mode` `dateTime`/`date`/`time`, `precision` `minute`/`second`/`millisecond`, `year` `auto`/`always`/`never`, `showTimezone`, `timezone`, `clock`); `formatDateTime`, `DateTimeProvider`, `useTimezone` | Exact times in details |
| `relativeTime` | `RelativeTime` (`date`, `style` `long`/`short`/`narrow`, `rounding` `fuzzy`/`unit`, `prefix`, `suffix`, `showSeconds`, `label`); `getRelativeDate` | "5 min ago" in lists |
| `duration` | `getDuration(seconds, {precision, style, minimumUnit, absolute})`, `formatElapsedDuration(ms)` | Durations as text |
| `codeBlock` | `CodeBlock` (children string, `language`, `filename`, `dark`, `tabs` + `selectedTab` + `onTabClick`, `linesToHighlight`, `wrapMode` `scroll`/`wrap`, `hideCopyButton`, `alwaysShowCopyButton`) | Multi-line code, setup steps |
| `hotkey` | `Hotkey` (`value` e.g. `'Mod+K'`, `variant` `embossed`/`debossed`), `Kbd`, `useHotkeys`, `matchesKeyboardEvent` | Shortcut hints and bindings |
| `link` | `Link` (`to`, `disabled`, `replace`), `ExternalLink` (`href`, `openInNewTab`) | Text links. Internal links stay in the same tab |
| `image` | `Image` (`src`, `alt` required, `aspectRatio`, `objectFit`, `radius`, `loading`) | Images with a fixed ratio |

- 0.9.0 `Table` has no `density`, `scrollable`, `maxHeight`, `customSections`, or
  `Table.Empty` / `Table.Loading` / `Table.Error`. Master has them; do not use them with 0.9.0.
  For empty, loading and error rows use `Table.StatusBody` with your own content.
- 0.9.0 `Table.HeadCell` types take `<th>` attributes plus `align`, `sort`, `onSort`, `to`,
  `replace`, `overlays`. They do not take `padding` or `background`. The table draws no cell
  padding, header fill or header rule: put a `Flex` with those props inside each cell, and give the
  head cell `style={{padding: 0}}` to clear the browser's 1px `<th>` padding.
- Align numbers right: `Table.HeadCell align="right"` and right-aligned `Text tabular` in cells.
- Use `@sentry/scraps/dateTime`, not the legacy `@sentry/scraps/datetime` entry.

## 10. Provider and theme

| Import | Export | Key props / notes |
|---|---|---|
| `provider` | `ScrapsProvider` | `colorScheme` `light`/`dark`/`system`, `dark` `default`/`ash`/`midnight`, `light` `default`, `dateTime` (`{timezone, clock}`), `link` (router behaviour for `Link` and `LinkTabs`), `location` (drawers close on path change), `onCursor` (default for `Pagination`). Hosts modals, confirms, toasts and drawers. |
| `theme` | `ThemeScope` | Same scheme props, for a subtree (a dark panel on a light page). |
| `theme` | `lightTheme`, `darkTheme`, `darkAshTheme`, `darkMidnightTheme`, `lightVariableTheme`, `darkVariableTheme`, `baseTheme`, `themeVariables`, `useResolvedTheme`, `resolveTheme`, `useInvertedTheme` | Theme objects for Emotion, read in JS. |
| `tokens` | `color`, `size`, `typography` | Raw token objects. |
| `theme.css` | stylesheet | Fonts (Rubik, Roboto Mono) + `--scraps-*` variables + small reset. Load once, before Tailwind. |
| `variables.css`, `reset.css`, `fonts.css`, `fonts/*.woff2` | stylesheets | The parts of `theme.css`, if you need one alone. |

- The scheme is set by `data-color-scheme` (`light`/`dark`/`system`) and `data-theme-dark`
  (`ash`/`midnight`) on `<html>`. `ScrapsProvider` writes them.
- Colour fixes for contrast and the live-Sentry greys: see `README.md`. Apply them as CSS
  variable overrides; never edit the package.

## 11. Other exports

Hooks and building blocks. Use them only when building a new Scraps-style component.

| Import | Exports |
|---|---|
| `slot` | `slot(names)` → `Slot`, `.Outlet`, `.Fallback`, `.Provider` (render content into a named place, e.g. page header actions) |
| `dragHandle` | `DragHandle`, `useDragMove`, `useDragSeparator` (use `SplitPanel` or `Table` first) |
| `pictureInPicture` | `PictureInPictureProvider`, `usePictureInPicture`, `PictureInPicturePortal` |
| `translation` | `t`, `tn`, `pgettext`, `useTranslation`, `TranslationContextProvider` |
| `overlay`, `overlayArrow`, `overlayPositioning`, `overlayContext`, `useOverlay`, `useHoverOverlay` | Floating-layer shell, arrow, placement, shared overlay state |
| `panelProvider`, `sizeContext`, `boundaryContext`, `trackingContext`, `diagnostics` | Context providers (`SizeProvider` sets a default size for children) |
| `useMedia`, `useDimensions`, `useOnClickOutside`, `useScrollLock`, `useStableMergeRef`, `useIsInsideInteractiveElement`, `useResizableDrawer`, `useVirtualRows`, `useVirtualCollection`, `renderToString` | Utility hooks |

## 12. Icons (`@sentry/icons` 0.1.0)

- One subpath per icon, no root export:
  `import {IconAdd} from '@sentry/icons/add';`
- The export name is `Icon` + the subpath in PascalCase (`allProjects` → `IconAllProjects`).
- Props: `size` (`IconSize`, default `md` 16px), `variant` `primary`/`secondary`/`muted`/`accent`/
  `success`/`warning`/`danger`/`promotion`; without `variant` the icon uses `currentColor`.
- `IconDefaultsProvider` (`@sentry/icons/useIconDefaults`) sets defaults for a subtree. Buttons and
  tags size their icons for you.
- Decorative icons need no label. An icon that is the only content of a control: put
  `aria-label` on the control.
- Do not use `IconExclamation` (use `IconWarning`) or `IconBusiness` (use `IconLightning`); both are
  deprecated.

Icons with extra props:

| Icon | Extra prop |
|---|---|
| `IconArrow`, `IconChevron`, `IconPanel` | `direction` `up`/`right`/`down`/`left`; `IconChevron` also `isDouble` |
| `IconThumb` | `direction` `up`/`down` |
| `IconGraph` | `type` `line`/`area`/`bar`/`circle`/`scatter`/`heatmap` |
| `IconStar`, `IconPin`, `IconLab` | `isSolid` |
| `IconLock` | `locked` |
| `IconSort` | `rotated` |
| `IconFocus` | `isFocused` |
| `IconSeer` | `animation` `idle`/`loading` |

Icons for dashboards (subpath names):

| Job | Icons |
|---|---|
| Navigation rail | `issues`, `compass` (Explore), `dashboard`, `siren` (Monitors), `graph` with `type="area"` (Insights), `settings`, `stack`, `project`, `releases` |
| Scope | `project`, `myProjects`, `allProjects`, `globe`, `calendar`, `clock`, `location` |
| Toolbar | `search`, `filter`, `sort`, `sliders`, `refresh`, `sync`, `play`, `pause`, `download`, `upload`, `expand`, `contract`, `resize`, `panel`, `grid`, `list`, `table` |
| Actions | `add`, `edit`, `delete`, `copy`, `copyId`, `link`, `open`, `ellipsis`, `checkmark`, `close`, `star`, `bookmark`, `mute`, `subscribed`, `unsubscribed`, `user`, `group` |
| Status | `circleCheckmark`, `warning`, `fatal`, `fire`, `bug`, `info`, `question`, `not`, `lock`, `timer`, `circle`, `circleFill`, `circleDashed`, `lightning` |
| Charts | `graph` (`type`), `graphLine`, `graphBar`, `graphArea`, `graphScatter`, `graphCircle`, `graphHeatmap`, `stats`, `pieHalf`, `pieQuarter`, `pieThreeQuarters`, `number` |
| Direction | `chevron`, `arrow`, `next`, `previous`, `return` |
| Code and releases | `code`, `terminal`, `commit`, `branch`, `merge`, `pullRequest`, `repository`, `releases`, `span`, `profiling` |

## 13. Not in the package

These Sentry patterns are app code, not in npm 0.9.0. Build them from the parts named.

| Sentry piece | Build it from |
|---|---|
| Primary rail and secondary nav | `Flex`/`Stack as="nav"`, `Link`, `Text`, `Badge`, icons at `lg` (see `ux.md`) |
| `PageFilterBar` (joined project / env / date) | `CompactSelect` × 3 in `Flex gap="xs"`. Joining them into one strip is not supported by `ButtonBar` in 0.9.0 (its rules target buttons, links, inputs and `DropdownMenu` wrappers). Render and check before relying on it. |
| Search query builder with tokens | `InputGroup` + `IconSearch` + `Chip` per token |
| Dashboard widget frame, big number widget | `Container`, `Heading`, `Text tabular`, `RevealOnHover` for actions |
| `FoldSection` (issue detail sections) | `Disclosure` + your own localStorage for open state |
| `EntityHeader`, breadcrumbs, avatars | `Flex`, `Heading`, `Link`, `Text`; no Scraps avatar in 0.9.0 |
| `DataGrid`, `KeyValueTableCard` | `Table`; `DescriptionList striped` |
| Charts (Sentry draws them with ECharts in app code) | With a bundler: the project's chart library, following `../ui.md` "Chart drawn with a library", coloured with `var(--scraps-dataviz-semantic-other)` for grey marks, `-accent` for the marks that matter, `-good` / `-bad` / `-meh` for status, and `--scraps-dataviz-categorical-series{N}-{i}` for N series. In a single HTML file: simple bars and lines in HTML or SVG on the same variables, with the value written on every mark. |
