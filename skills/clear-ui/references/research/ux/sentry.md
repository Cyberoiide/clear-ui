# Sentry — UX teardown (structure, flows, behaviour)

Research date: 2026-12-08. Scope: how the product is organised and how it behaves, after the 2025 redesign (S.C.R.A.P.S., nicknamed "chonk" in code). Pages covered: the Issues Feed, Issue details, Dashboards and widgets, the command palette, and the states around them. The visual system (colour, type, spacing, the 3D button recipe, motion timings) was measured in a separate pass, `../ui/sentry.md` (the visual teardown) and `../ui/sentry-scraps.md` (the component catalogue), and is not repeated here. Two independent verification passes checked the claims below. Where a verifier corrected a research note, the corrected version is the one written here.

## How to read the evidence tags

| Tag | Meaning |
|---|---|
| **[repo]** | Read in the open-source code, getsentry/sentry `master` at commit `5958e5a3` (2026-12-08). Paths are relative to `static/app/`; `scraps/` means `static/packages/scraps/src/`. `@n` is a line number at that commit. |
| **[live]** | Observed by running the production sentry.io JavaScript bundle in a headless browser against a mocked API: computed styles, tooltip timings, toasts, the command palette. |
| **[html]** | Read in the user's saved DOM of the Feed page and of an Issue details page (real org, real data). |
| **[shot]** | Seen in the user's two screenshots of those pages (light theme, browser zoom about 90%). |
| **[docs]** | Read in official documentation: `docs.sentry.io/...` or `develop.sentry.dev/...`. |
| **[blog]** | Read in the redesign post `blog.sentry.io/sentry-has-a-bold-new-look/` (2025-11-17) or an official changelog entry (`sentry.io/changelog/...`). |
| **[inferred]** | My reading of the evidence. Sentry does not state it. |

Important limits of the evidence:

- The repo is `master` on the research day. It may be newer than the build the user sees. Where the screenshot and the repo disagree, both are given.
- The live runs used a mocked API. Data, feature flags and some layouts differ from the user's org. Example: the mock rendered the legacy secondary-nav layout, while the user's screenshot shows the newer one.
- No account was created. The dashboards sandbox (`sandbox.sentry.io`) asks for a work email; it was not submitted. One dashboard ("Checkout health") was rendered from the production bundle against the mocked API, for computed styles only (`shots/live-dashboard-light.png`, `raw/live-render-dashboard.json`). Nothing in it was clicked, so **dashboard behaviour (edit mode, builder, library, filters) comes from the repo and the docs, not from a running dashboard**.
- The issue stream and issue details flows were not clicked through on a real org. Behaviour (confirmations, toasts, undo, polling) is read in code, and some of it was triggered in the mocked live run (Resolve toast, tooltips, palette).


---

## 1. Information architecture

### Object model (what exists, and how deep)

- **Organization** = one company. Everything in the URL hangs off it (`<org>.sentry.io`). [html]
- **Project** = one app or service, with a platform (Node/Nest, Rails, React, AWS Lambda…). The platform shows as a 12px icon next to every issue ID. [repo components/groupMetaRow.tsx@79-88] [html]
- **Environment** and **Release** cut across projects. They are filters, not containers. [repo components/pageFilters/constants.tsx]
- **Event** = one occurrence (one error, one transaction).
- **Issue** = a group of similar events. Sentry's own plain-speech example: "Issues are groups of errors that have a similar stacktrace." [repo components/core/principles/content-and-voice/contentAndVoice.mdx@15-23] An issue has one state, one priority, one assignee and a short ID `PROJECT-SEQ` ("STRATUMN-API-12"). [docs /product/issues/states-triage/] [html]
- **Issue view** = a saved query over issues: "Views are defined by their search query, sort, and project/environment/time range filters." [docs /product/issues/issue-views/] It never contains issues.
- **Dashboard** = a grid of widgets. Each widget is a query over one dataset, drawn as a chart, table, big number or text. At most 30 widgets. [repo views/dashboards/types.tsx@30]

Depth of work: Organization → Project → Issue → Event. Depth of looking: page filters (project, environment, time) → search query → sort → saved view.

Issue states are a small, timed lifecycle [docs /product/issues/states-triage/] [repo components/group/inboxBadges/statusBadge.tsx@7-59]:

| State | Meaning (tooltip text from code) |
|---|---|
| New | "This issue first occurred in the last 7 days." |
| Ongoing | "This issue is no longer new, regressed, or escalating." |
| Escalating | "This issue is occurring significantly more often than it used to." |
| Regressed | "This issue was resolved then occurred again." |
| Resolved | "This issue was marked as fixed." |
| Archived | "Archived forever." / "Archived until escalating." / "Archived until condition met." |

"Unresolved" is the union of New, Ongoing, Escalating and Regressed. [docs states-triage]

### The two-level navigation: rail + secondary panel

[repo views/navigation/] [html] [shot]

The frame is a narrow **primary rail** on the far left, a **secondary panel** next to it, and the page.

**Primary rail** (top to bottom):

1. Org avatar (the org switcher).
2. Product icons, each an icon in a small tile with a short label under it: **Issues, Explore, Dashboards, Monitors**. Feature flags can add Inbox, Seer, Insights and Settings. [repo views/navigation/navigation.tsx@385-521] [html]
3. Pinned to the bottom: one stacked button group (Command Palette, onboarding or "Try Business", What's New, Help `…`), then the user avatar. [repo views/navigation/navigation.tsx@181-202] [html]

Rules worth noting:

- The rail holds **products**, not pages. Four entries in the user's org. [html]
- Hovering a rail item switches the secondary panel to that product ("activate"). A preview mode exists behind a flag (`nav-peek`). [repo views/navigation/navigation.tsx@336-348]
- Status lives on the tile: a small dot at the tile's top-right corner for unread What's New, incidents and onboarding. [repo views/navigation/primary/components.tsx@253-273]
- The current product is marked by a tinted tile. Only the icon darkens; the label keeps its muted colour. [repo views/navigation/primary/components.tsx@506-548] [shot] (verifier correction)

**Secondary panel** for Issues, in the user's org [shot] [html] [repo views/navigation/secondary/sections/issues/issuesSecondaryNavigation.tsx@58-200]:

1. Header: "Issues" + a collapse button (`«`).
2. **Feed** (the default list, `is:unresolved`).
3. Separator. **Errors & Outages, Breached Metrics, Warnings, Feedback.**
4. Separator. **Autofix** (collapsible section): Overview (with a "new" badge), Recently Run.
5. Separator. **All Views**, then the user's starred views.

The top of the panel is a list of **fixed queries**, each with a one-sentence page description [repo views/issueList/taxonomies.tsx] [repo views/issueList/pages/errorsOutages.tsx@9-24]:

| Item | Query | Description (verbatim) |
|---|---|---|
| Feed | `is:unresolved` | — |
| Errors & Outages | `is:unresolved issue.category:[error,outage]` | "Issues that break functionality such as application errors, failed jobs, or downtime incidents." |
| Breached Metrics | category `metric` | "Issues that indicate degraded system behavior such as endpoint latency regressions or metric threshold violations" |
| Warnings | categories `db_query, http_client, frontend, mobile` | "Issues in your code or configuration that may not break functionality but can degrade performance or user experience" |

So the sidebar splits the same issue list **by the nature of the problem** (breaks / degrades / could be better / reported by users). The panel is not only saved queries, though: Autofix Overview, Recently Run and All Views are ordinary pages. (verifier correction)

The panel is personal and remembered:

- Width is resizable from 150 to 450px, default 190; double-click on the edge resets it. Stored in localStorage. [repo views/navigation/constants.tsx@15-17] [repo views/navigation/secondary/components.tsx@215]
- Each titled section remembers collapsed/open in localStorage. [repo views/navigation/secondary/components.tsx@565-592]
- The whole panel collapses; when collapsed it slides back in on hover. [repo views/navigation/navigation.tsx@205-222]

Why the nav was redesigned, in Sentry's words: "It's started to feel a bit cramped, especially on smaller screens. That's why we've redesigned it to be cleaner, more organized, and scalable as we continue to launch new products." [blog changelog new-nav-issue-views-ga, 2025-06-05] And: "The navigation helps explain why you might move through multiple Sentry products to fix a nasty bug." [blog bold-new-look]

### Top bar

[repo views/navigation/topBar.tsx@63-148] [shot]

- Left: breadcrumbs and page title ("Feed"; "Issues / [project icon] STRATUMN-API-12" with a copy-ID button). Parent crumbs are muted and truncate before the current page. Below a 512px content width, parents fold into a `…` menu. [repo components/core/breadcrumbList/breadcrumbList.tsx@113-150]
- Right: page actions (on the Feed, a play button "Enable real-time updates"), then **"Give Feedback"**. Give Feedback is a quiet transparent button with a megaphone icon. It is effectively icon-only below 992px because the mobile layout forces it. [repo components/feedbackButton/feedbackButton.tsx@49-74] [repo views/navigation/primaryNavigationContext.tsx@123] (verifier correction: 992px, not 800px)
- There is no big page heading in the content. The title lives in the top bar. [shot]

### How the app shows where you are

[shot] [html] [repo]

1. **Rail tile** tinted for the current product (`aria-current`).
2. **Secondary item** with a faint violet wash and hairline for the current view (`aria-current="page"`). No bold, no left bar.
3. **Top-bar breadcrumb + title.**
4. **URL** holds the scope and the query: `project`, `environment`, `statsPeriod`/`start`/`end`, and the search. [repo components/pageFilters/constants.tsx] Design tenet: "Navigation that changes visible data goes in the URL." with the test "If I was sharing this page with my coworker on Slack, is it important that they see the exact view I'm looking at?" [docs develop.sentry.dev/frontend/design-tenets/]
5. **Links keep the state.** An issue link carries the environment, the sort and an all-projects flag, so Back returns to the same list. Every event-navigation link inside an issue keeps the current env, period and search. [repo views/issueList/utils.tsx createIssueLink] [repo views/issueDetails/eventNavigation/issueDetailsEventNavigation.tsx@113-116]

Accessibility of the frame: a "Skip to main content" link is the first focusable element; landmarks are `header`, `nav` ("Primary Navigation"), `main`, `aside`; the stream is a `role="grid"`. [html]

### Mobile

[repo views/navigation/primaryNavigationContext.tsx@121-150] [repo views/navigation/mobileNavigation.tsx]

Below a 992px window the rail and the panel move into one overlay menu (hamburger, max 368px wide). The page behind is made `inert` and stops scrolling. On touch devices, tapping a link closes the menu.

---

## 2. Core flows, step by step

Counts below are user actions on the default layout.

### Scope the page (project / environment / time)

[repo components/pageFilters/] [docs /product/sentry-basics/search/] [shot]

1. Click "My Projects", "All Envs" or "14D" (three triggers joined into one control).
2. Pick values. Project and environment are **staged**: ticks are held until "Apply"; "Cancel" resets. [repo components/pageFilters/useStagedCompactSelect.tsx@199-204]
3. Apply.

Time: one click on the trigger, one click on a preset (Last hour, 24 hours, 7, 14, 30, 90 days). Or type a period into the menu's search: placeholder "Custom range: 2h, 4d, 8w…". [repo components/timeRangeSelector/index.tsx@340]

- Project menu shortcuts: "All Projects", "My Projects", "Favorite Projects". A tip in the menu title: "Shift + click to select a range of projects or Cmd/Ctrl + click to select multiple projects at once." Each project row has quick links to its details and settings. [repo components/pageFilters/project/projectPageFilter.tsx@174-186, 596-611]
- The choice **follows you**: "After you've set your filters, they'll persist as you navigate across pages in Sentry." [docs /product/sentry-basics/search/] Stored per org in localStorage and mirrored in the URL. [repo components/pageFilters/persistence.tsx]
- An issue page offers an extra option, "Last %s (since first seen)". [repo views/issueDetails/eventDetailsHeader.tsx@144]
- When a control cannot change, it stays visible and says why: a single-environment issue type shows the env selector disabled with "This issue only occurs in a single environment". [repo views/issueDetails/eventDetailsHeader.tsx@276-285]

### Build a search query

[repo components/searchQueryBuilder/] [html] [shot]

1. Click into the search field. Before typing, a key menu opens with tabs ("Issues", "Event Filters", "Event Tags", "Flags") and recent searches. [repo views/issueList/searchBar.tsx@118-126]
2. Pick a key (or type it), pick an operator and a value.
3. The filter becomes a **token**: `is unresolved ×`. Its key, operator and value are three separate buttons, plus a remove button. DOM labels: "Edit operator for filter: is", "Edit value for filter: is", "Remove filter: is". [html]

Typing `key:value` directly also works. Placeholder: "Search for events, users, tags, and more". [repo views/issueList/issueSearch.tsx@34]

- Keyboard: the bar is a grid. Backspace at the start of an input moves into the previous token; Delete at the end moves into the next. Backspace on a selected token deletes it. `Mod+Z` undoes, `Mod+A` selects all. [repo components/searchQueryBuilder/tokens/freeText.tsx@462-497]
- Invalid tokens are marked in place, with a reason in a tooltip that opens by itself while the token has keyboard focus: `Invalid key. "%s" is not a supported search key.` [repo components/searchQueryBuilder/tokens/filter/filter.tsx@219-224] [repo .../invalidTokenTooltip.tsx@21-43]
- Issue search has **no AND/OR** (`disallowLogicalOperators`). The docs: "OR and AND search conditions are only available for" Explore, Dashboards and Monitors. [repo views/issueList/searchBar.tsx@50-53] [docs search]
- Multi-value on one key is allowed: `x:[a, b]`, shown as "a or b" in the token. [docs search] [repo .../filterValueText.tsx@219-341]
- Optional natural-language entry, "Ask Seer", when the AI feature flag is on. [repo views/issueList/issueSearch.tsx@18-20, 44]

### Triage the stream

[repo views/issueList/] [shot]

1. Read the row (see section 4). Hover the title to see a stack-trace preview card (700px wide) without leaving the list. [repo components/groupPreviewTooltip/]
2. Change **priority** in the row: click the bars pill → High / Med / Low. **2 clicks.** Change **assignee**: click the avatar pill → pick. **2 clicks.** No selection needed. [repo components/badge/groupPriority.tsx]
3. Or click the row to open the issue. Hovering the title for 300ms prefetches the details. [repo components/groupHeaderRow.tsx@33-65]

Row clicks: plain click opens; Shift+click selects a range; Cmd/Ctrl+click toggles selection. [repo components/stream/group.tsx@347-366, 517-544]

### Bulk-resolve a page of issues

[repo views/issueList/actions/] [repo views/issueList/overview.tsx]

1. Tick the select-all checkbox (tri-state). The column headers are **replaced** by the action bar in the same row; the table does not move. [repo views/issueList/actions/index.tsx@59-68, 111-199]
2. Click Resolve.
3. Confirm: "Are you sure you want to resolve these N issues?" (code example: "these 3 issues") (asked because the whole page and more than one issue are selected).

**3 actions.** Then:

- A loading toast "Saving changes…", then a success toast ("Resolved 3 Issues", or "Resolved STRATUMN-API-12") with **Undo**, for 4 seconds. No Undo while real-time is on. [repo views/issueList/overview.tsx@779-815]
- Rows that no longer match the query are **removed** and the count drops. If the last page empties, the list steps back one page instead of showing nothing. [repo overview.tsx@808-833]
- With the whole page selected and more results, a banner offers "Select all N issues that match this search query", capped at 1,000. [repo views/issueList/actions/index.tsx@351-389] [repo .../constants.ts@1]

Confirmation rules [repo views/issueList/actions/index.tsx@394-412] (verifier-corrected):

| Action | Asks for confirmation when |
|---|---|
| Resolve, Unresolve, Archive, Set priority, Unbookmark | the whole page **and** more than one issue are selected |
| Bookmark | more than one issue is selected |
| Merge, Delete (and any other action) | always |

Bulk delete adds a nudge to the softer action: "Bulk deletion is only recommended for junk data. To clear your stream, consider resolving or ignoring." [repo views/issueList/actions/utils.tsx@68-162]

### Resolve or archive one issue (Issue details)

[repo views/issueDetails/actions/] [repo components/actions/resolve.tsx, archive.tsx] [shot]

- **Resolve now: 1 click** on the main part of the split button.
- **Resolve in the next release: 2 clicks** (chevron → "The next release").
- **Archive until it gets worse: 1 click** on Archive. The main click is "Until escalating". [repo components/actions/archive.tsx@304]
- After either, the filled button disappears. A status banner ("Resolved" / "Archived" + who and why) and a plain "Unresolve" / "Unarchive" button take its place, and the action bar background changes over 0.3s. [repo views/issueDetails/actions/index.tsx@133-167, 577-581] [repo views/issueDetails/header/groupActionBar.tsx@55, 88] (the exact tint was not verified)
- Live: clicking Resolve showed the toast "Issue resolved", bottom-right. [live]

### Save the current list as a view

[repo views/issueList/issueViews/] [docs /product/issues/issue-views/]

1. Click "Save as" (the one filled button on the Feed). [shot]
2. A modal "New Issue View": Name (placeholder "e.g. My Search Results", or "Generating title..." while AI suggests one), a "Starred" toggle, on by default. [repo views/issueList/issueViews/createIssueViewModal.tsx@95-107, 144-188]
3. "Create View".

**2 clicks + a name.** The view starts starred, so it appears in the sidebar at once.

- Inside a saved view the button becomes a split: "Save" + menu with "Reset" (disabled when nothing changed) and "Save as new view". [repo views/issueList/issueViews/issueViewSaveButton.tsx]
- Unsaved changes are shown: "If your current filters have diverged from the view's original filters, a purple dot will appear". [docs issue-views]
- Views are visible to the whole org and shareable by link. Only the creator and admins can edit or delete. Others can star them from "All Views". [docs issue-views] [blog changelog new-nav-issue-views-ga]

### Build a dashboard

[repo views/dashboards/] [docs /product/dashboards/] Not exercised live (sandbox email gate; the mocked render was only looked at).

1. "Add Widget ▾" → "Create Custom Widget" or "From Widget Library".
2. A builder slides in from the left (40% of the width), with a **live preview** of the widget on the right. Sections in order: Name and Description, Dataset, Type, Visualize, Filter, Thresholds, Group by, Sort by. [repo views/dashboards/widgetBuilder/components/newWidgetBuilder.tsx]
3. Save.

- The steps are listed in order, but "you don't have to do them in the order they're presented in." [docs /product/dashboards/widget-builder/]
- The library is a list of templates ("High Throughput Transactions — Top 5 transactions with the largest volume.", "Session Health", "Users Affected by Errors"…). Selecting one reveals two buttons inside it: "Customize" and "Add to dashboard". [repo views/dashboards/widgetLibrary/data.tsx] [repo .../widgetTemplatesList.tsx]
- New widgets get the title "Custom Widget". [docs widget-builder]

---

## 3. Interaction model

### Page filters are global state; the search box is local

- Project / environment / time sit in one joined control at the left of every list, issue page and dashboard. [shot] [repo views/dashboards/filtersBar.tsx@289-470]
- They scope **everything below them and nothing above**. On Issue details the header keeps lifetime numbers ("Events (total) 64K") while the chart and tabs below show the filtered count ("Events 45K" for All Envs + 90D). The docs say it outright: "This differs from the counts in the header, which show total counts across the issue's lifetime." [docs /product/issues/issue-details/] [shot]
- On an issue page, the event search "Filter events…" drives the chart, the tag summary, event navigation and first/last seen: "Filtering here updates the counts, graph, and tags shown in the trends and aggregates section below, as well as event navigation." [docs issue-details] [repo views/issueDetails/eventDetailsHeader.tsx@79-82]
- [inferred] Scope (which service, which deploy target, which window) is the first question of any investigation and is the same on every page, so it is set once and carried. The search box only expresses conditions about the items.

### Split buttons: safe default + precise variants

[repo components/actions/resolve.tsx, archive.tsx] [repo scraps/button/buttonBar.tsx]

The main part does the common, safe thing. The chevron opens the precise variants. The chevron flips up when the menu is open.

**Resolve ▾** — menu title "Resolved In":

| Item | Second line | When to use (docs) |
|---|---|---|
| The next release | "The next release after the current one" | "fix is ready but not deployed yet" |
| The current release | version + "(semver)" / "(non-semver)" | "fix is already live" |
| Another existing release… | (opens a modal) | "hotfixes or versions that aren't current" |
| A commit… | (opens a modal) | — |

[repo resolve.tsx@177-240] [docs states-triage#resolve] A plain Resolve "treats any later event as a regression." [docs states-triage]

Without releases, the menu becomes a setup prompt: "Resolving is better with Releases" / "Set up Releases so Sentry can bother you when this problem comes back in a future release." / "Set up Releases Now". [repo resolve.tsx@28-50, 273] With several projects selected, the release items are disabled. [repo resolve.tsx@262-266]

**Archive ▾** — menu title "Archive" + a "Read the docs" link:

- "Until escalating", with the only explanation line in the menu: "When events exceed their weekly forecast". (verifier correction: the other items have no explanation)
- "Forever"
- "For…" → 30 minutes, 2 hours, 6 hours, 24 hours, 1 week, Custom
- "Until this occurs again…" → 1 to 100,000 times, each from now / per hour / per day / per week, Custom
- "Until this affects an additional…" → the same counts, in users

[repo archive.tsx@26-40, 148-246, 323-329] Items that need occurrence data are removed for issue types that do not support them. [repo archive.tsx@237-246]

[inferred] Archive is "snooze until it gets worse", not "hide". The default is the safe version of not-now.

Both buttons carry a slow tooltip (1000ms) that states the consequence: Resolve, "We'll nag you with a notification if another event is seen."; Archive, "We'll nag you with a notification if the issue gets worse. All archived issues can be found in the Archived tab." [repo resolve.tsx@328-334] [repo archive.tsx@290-300] [live: appeared about 1030ms after hover]

### One filled button per action group

[repo views/issueDetails/actions/index.tsx@206] [repo views/issueList/issueViews/issueViewSaveButton.tsx@185-195] [repo views/dashboards/controls.tsx@196-209] [shot]

- Feed: the only filled button is "Save as". [shot]
- Issue details: the only filled button is Resolve. The page promotes it (`resolveVariant='primary'`); the same component stays outlined in the Feed's preview and bulk bar. [repo actions/index.tsx@206] [repo views/issueList/pages/inbox/issuePreview/issuePreviewActions.tsx@208]
- The Seer promo card in the sidebar uses an outlined button, so Resolve stays alone. [shot]
- **Not a hard rule.** On a dashboard, "Add Widget" is filled and stays enabled while the filter bar shows a filled "Save" for unsaved filters: two filled buttons at once. [repo views/dashboards/controls.tsx@196-209] [repo views/dashboards/filtersBar.tsx@402-420] (verifier: "only one primary per page" is not a Sentry rule; "one filled button per action group, usually one per screen" is accurate)
- Edit mode on a dashboard: "Cancel" (transparent) + "Save and Finish" (filled). [repo views/dashboards/controls.tsx@61-79]

### Bulk selection

Covered in the flow above. Three details:

- Selection turns the header row into the toolbar, with a 0.1s slide. No extra bar appears. [repo views/issueList/actions/index.tsx@59-68]
- The action set, in order: (Unarchive on archived lists) · Resolve ▾ · Archive ▾ · Merge (2+ issues of one project) · Set Priority · Copy · `…` (Add to Bookmarks, Remove from Bookmarks, Set status to: Unresolved, Delete). All extra-small buttons. [repo views/issueList/actions/actionSet.tsx@222-301]
- The same bulk actions exist in the command palette ("Mark all issues as → Resolved / Archived / Assigned to", "Assign to me", "Set Priority → High/Medium/Low"). [repo views/issueList/issueListBulkCommandPaletteActions.tsx@90-453]

### Command palette and keyboard

[repo components/commandPalette/] [live]

- Opened with `Mod+K` or `Mod+Shift+P` (works inside inputs), or the search icon at the bottom of the rail (tooltip "Command Palette" + the key). [repo components/commandPalette/constants.ts@1] [repo views/navigation/primary/commandPalette.tsx@14-42]
- A centred modal, 608px wide. Placeholder "Search for commands..." (or "Search inside %s..." in a group). [live] [repo commandPalette.tsx@568-655]
- **It is contextual.** On an issue page it opens on that issue's actions, then page navigation, then global: the issue title, "Copy Stack Trace", "Set Priority", "Assign to", "Resolve", "Archive", then "Go to…" (Issues, Explore, Dashboards, Insights, Monitors, Settings, Projects, Switch Organization, Project Settings), then "Add". Code comment: order = task → page → global. [live] [repo commandPalette.tsx@728-760]
- On the Feed it offers the list's filters, sorts and saves: "Filter by → Assigned to me / Assigned to my teams / …", "Sort by: X", "Save view", "Save as new view". [repo views/issueList/issueListCommandPaletteActions.tsx@230-368]
- Nested results show their breadcrumb ("Go to › Settings") so you know where a result lives. Links get a trailing link or external icon. [repo commandPalette.tsx@1113-1170]
- Footer teaches the keys, as small sunken keycaps: ↑↓ "Move", ↵ "Select", ⇧↵ "New tab", ⌘K "Toggle Command Palette". `Tab` hands the query to "Ask Seer" when AI is on. [repo commandPalette.tsx@1176-1211]

Other keys found:

| Keys | Action | Source |
|---|---|---|
| `Mod+Alt+C` | copy issue details as Markdown | [repo views/issueDetails/hooks/useCopyIssueDetails.tsx@408-410] |
| `Alt+T` | jump to the notifications (toasts) region | [html aria-label "Notifications alt+T"] |
| Shift+click / Cmd/Ctrl+click | range / toggle, in the stream and in filter menus | [repo components/stream/group.tsx@528-536] |
| ← / H, → / L, Esc | product tour back / next / close | [repo components/tours/components.tsx@138-155] |

**No j/k list navigation and no single-key Resolve/Archive** were found in the issue list, issue details or dashboards. [repo grep of views/issueList, views/issueDetails, views/dashboards] The docs page on issues lists "Keyboard shortcuts" under "Not Covered on This Page". [docs /product/issues/] [inferred] Sentry is a mouse-first product with one keyboard door, the palette. This is a deliberate contrast with Linear.

### Tooltips

[repo scraps/useHoverOverlay.tsx@56-70] [live]

- Open after 400ms, close after 150ms. Within 600ms of another tooltip, the next one opens at once (a "warm" group). Live: the next button's tooltip showed in about 9ms. [live]
- Consequence-heavy buttons wait longer (Resolve and Archive: 1000ms).
- Tooltips open on keyboard focus too. Disabled controls with a tooltip stay focusable so the reason can be read. [repo scraps/tooltip/useDisabledTooltip.ts]
- For definitions, the system prefers a dotted-underline term (`InfoText`) or an info icon (`InfoTip`) over a bare tooltip; a lint rule enforces it. [repo scraps/tooltip/tooltip.mdx@26-33] Header labels with a dotted underline have a tooltip; accent-coloured labels navigate. [repo components/core/entityHeader/entityHeader.mdx@~558]

### Feedback: toasts and undo

[repo scraps/toast/] [live]

- Toasts sit bottom-right, at most 3 visible, 6 seconds by default. Showing a toast of one kind dismisses toasts of the other kinds. [repo scraps/toast/toaster.tsx@19, 37-41] [repo scraps/toast/types.tsx@3] [repo scraps/toast/toastApi.tsx]
- Undo is offered on bulk triage (4s). [repo views/issueList/overview.tsx@792-815]
- Rules from the toast docs: messages that "read well aloud"; never icon or colour alone; "Avoid sending many toasts at the same time"; "Use persistent inline feedback for critical information". [repo scraps/toast/toast.mdx@117-131]
- Auto-saving fields must **not** use toasts: "Toasts are noisy and disruptive for fields that save frequently." They use an inline spinner, then a checkmark that fades after 2 seconds, or a warning icon with a tooltip. [repo components/core/form/autoSaveForm.mdx@82-89]

### Hover, preview, prefetch

- Stream: hovering a title shows a stack-trace card; 300ms on the title prefetches the issue. [repo components/groupPreviewTooltip/] [repo components/groupHeaderRow.tsx@33-65]
- Issue details: hovering ‹ or › prefetches that event; after one step both neighbours are prefetched ("Assume they will continue to paginate"). [repo views/issueDetails/eventNavigation/issueDetailsEventNavigation.tsx@40-66, 115, 139]
- Dashboards: widget action buttons appear only on hover or keyboard focus (fade-in 0.1s; hiding is instant). [repo views/dashboards/widgets/widget/widget.tsx@79, 150-151, 175-181]
- Secondary actions on rows use a "reveal on hover" helper. Its rule: "Use this only for secondary/supplementary actions. Primary actions should always be visible." Always visible on touch devices. [repo scraps/revealOnHover/revealOnHover.mdx@28, 229-240]

### Live updates are opt-in

[repo views/issueList/overview.tsx@184-189, 344-351] [repo utils/cursorPoller.tsx@12-31]

- The play button in the Feed's top bar turns real-time updates on. Off by default; the choice is kept in a cookie. Always off on saved views. (verifier nuance)
- It polls page 1 only, waiting 3s longer after every empty answer, up to 60s.

---

## 4. Density and prioritisation

### The issue stream: what a row shows

[shot] [html] [repo components/stream/group.tsx, groupHeaderRow.tsx, groupMetaRow.tsx]

A row is a three-line stack in the Issue cell, plus fixed columns. 25 rows per page. [repo views/issueList/overview.tsx@84]

```
[ ]  Error                                                    <- type / title (medium weight)
 •   | the parent link already has a child: {...}              <- level bar + message (one line)
     [icon] STRATUMN-API-12 | POST /v2/traces/... | ▷ 2 | STMN#4532   <- meta (small, grey)
```

| Element | What it tells the person triaging | Evidence |
|---|---|---|
| Checkbox | select for bulk actions | [html "Select Issue"] |
| Unread dot under the checkbox | "have I looked at this?" Shown until the issue is seen. Unread is not the same as new | [repo components/unreadIndicator.tsx] [html: 24 of 25 rows unread] |
| Title line | the kind of failure ("Error", "HttpError", "Net::SMTPFatalError"). One line, ellipsis. It is the link; the whole row is clickable; hover underlines it | [repo components/groupHeaderRow.tsx@117-153] [repo components/groupTitle.tsx@47-50] |
| Level bar | severity of the latest event, as a 3px rounded bar before the message, with hidden text "Level: Error" for screen readers. Orange for error, dark red for fatal, yellow for warning, accent for info | [repo components/events/errorLevel.tsx@23-47] [html] [shot] |
| Message | what happened this time. One line; the full text in a tooltip **only when it is cut** | [repo components/events/eventMessage.tsx@33-75] |
| Short ID + 12px platform icon | a speakable ID for chat, commits and tickets; the icon names the stack without a column | [repo components/groupMetaRow.tsx@79-88] |
| "Unhandled" (red text) | the user hit a crash the code did not catch | [repo components/group/inboxBadges/unhandledTag.tsx@9] |
| Culprit | where: endpoint or function ("POST /graphql") | [repo groupMetaRow.tsx@75, 93] |
| Comments, replays ("▷ 50+"), Seer badge, linked tickets ("STMN#4532") | someone discussed it / you can watch it / AI can fix it / it is already tracked elsewhere. Counts capped at "50+" | [repo groupMetaRow.tsx@94-129] [repo components/group/issueReplayCount.tsx@30-47] [shot] |

Meta items are split by a 1px × 10px hairline drawn in CSS, which skips empty items. [repo groupMetaRow.tsx@134-171]

A row at rest has **two controls**, both at the far right: the priority pill and the assignee pill. Everything else is read-only text. [shot] [inferred] Reading order: severity and unread on the left edge, kind, then instance, then context in grey, then numbers, then the two editable ownership fields.

### Columns, and the order they drop in

[repo components/stream/groupColumns.tsx@42-119] [repo views/issueList/actions/utils.tsx@164-174] (verifier: confirmed)

Columns appear by the **table's own width** (container queries), not the window width.

| Column | Question it answers | Shown from table width |
|---|---|---|
| Issue (the only column that grows) | what and where | always |
| Last Seen ("41s ago", tooltip with the absolute time) | is it still happening right now? | 512px |
| Assignee | whose is it? | 512px |
| Events ("17K", exact value in `title`) | how much? Tooltip "Total in last 14 days" / "Since issue began" / "Matching filters" | 640px |
| Trend (sparkline + state text) | when: spike, steady drip, dying tail? | 768px |
| Age ("1yr", no "ago") | new or old news? | 896px |
| Users | how many people? | 896px |
| Priority | how urgent? | 1152px |

[repo components/stream/group.tsx@129-167, 442-515]

- Columns drop; rows never wrap and never scroll sideways. [inferred from the column rules]
- The header is sticky under the top bar. [repo views/issueList/actions/index.tsx@114]

**The Trend cell** [repo components/charts/groupStatusChart.tsx@50-142] [repo views/issueList/actions/headers.tsx@14-53] [shot]:

- Grey mini bars, no axis labels. A dashed line at the maximum, with its value at the right end ("2.3K"), gives the scale without an axis.
- When the list is filtered, the matching events are drawn in the accent colour over the grey total.
- Under the chart, the lifecycle state as muted text: "Ongoing", "New", "Escalating"…. The state sits under the shape that explains it, not in a coloured badge.
- A local "24h / 14d" toggle in the column header zooms the sparklines without touching the page's time filter. The second option is labelled with the page period. "24h" is hidden when the page is already at 24h.
- Charts render only near the viewport (in the saved DOM, 11 of 25 rows had a chart). [html]

**Sort** [repo views/issueList/actions/sortOptions.tsx@20-75]. Each option says which question it answers, in the menu itself:

| Label | Description (verbatim) |
|---|---|
| Recommended | "Relevance and impact." |
| Last Seen | "Last time the issue occurred." |
| Age | "First time the issue occurred." |
| Trends | "Recent issues trending upward." |
| Events | "Number of events." |
| Users | "Number of users affected." |

Recommended: "The issues most relevant to you are shown first. Sentry combines a variety of signals to determine which issues are most likely to need your attention." [docs /product/issues/] The exact algorithm is not published.

### What the Feed screen shows

[shot] Above 25 rows: the page title, the play button, "Give Feedback"; then one row with the scope control, the search bar (fills the width), the sort menu and "Save as". **About eight controls** above the data. No tabs, no view switcher, no column picker. At a 1152px or wider table, the scope, search and sort sit in one line. [repo views/issueList/filters.tsx@24-75]

### Issue details: a fixed frame, filled per issue type

[repo views/issueDetails/] [shot] [blog changelog new-issue-details-ui-now-available, 2025-02-06]

Sentry's stated principles for this page: "a strong information hierarchy and progressive disclosure". "Workflow actions are grouped together while details about the issue or event are also shown together." "Sections are collapsible, while tags, breadcrumbs, and activity can expand into drawers to help declutter the page." [blog changelog]

Bands, top to bottom [shot] [repo views/issueDetails/groupDetailsLayout.tsx]:

| # | Band | Job (the product tour's own title for it) |
|---|---|---|
| 1 | Top bar: "Issues / STRATUMN-API-12" + copy | where am I |
| 2 | Header: type ("Error"), level bar + message, a pipe list of facts ("Ongoing \| POST /v2/…"), stats right ("Events (total) 64K", "Users (90d) 0") | what this is and how it is doing |
| 3 | Action bar: Resolve ▾, Archive ▾, subscribe bell, share, `…` · right side: "Priority [▮▮▮ ▾]", "Assignee [Unassigned ▾]" | "Take action" |
| 4 | Filters: "All Envs / 90D", "Filter events…", sidebar toggle `»` | "Narrow your focus" |
| 5 | Aggregates: events/users chart with release markers + top-4 tag distribution card | "See overall impact" |
| 6 | Sticky row: tabs "Events 45K · Autofix · Replays 0 · Attachments 0 · Feedback 0" + event navigation | "Compare and copy events" |
| 7 | Event card: ID, time, "JSON" · "Jump to: Highlights, Stack Trace, Trace, Tags, Context", then collapsible sections | "Investigate the issue" |
| 8 | Right sidebar (325px) | "Automate root cause" / "Share updates" |

Tour titles: [repo eventDetailsHeader.tsx@104-108] [repo groupDetailsLayout.tsx@226-262] [repo eventNavigation/index.tsx@349-353] [repo header/groupActionBar.tsx@40-44] [repo sidebar/sidebar.tsx@63-80]

- **One layout for every issue type.** A per-type config switches slots on or off (filter bar, graph, tag distribution, replays tab, resolve). [repo groupDetailsLayout.tsx@200-201]
- **An aggregate comes before a sample.** The chart and the tag distribution sit above the single event.
- **Ownership fields sit on the right of the action bar**, as muted label + compact control. [repo header/groupActionBar.tsx@59-78]
- **Destructive actions live only in `…`** (Delete, Delete and discard future events), marked danger, confirmed in a modal. A disabled item keeps a line saying why: "Only admins can delete issues". [repo actions/index.tsx@641-684]

**Header facts** [repo views/issueDetails/header/groupEntityHeaderItems.tsx@90-196] (verifier-corrected):

- "Events (total)" and "Users" are always shown, even at 0. At 0, Users loses its link.
- Attachments, User feedback and Replays appear only when their count is above 0.
- Each stat label names its scope: "(total)", "(90d)". The breakdown goes in a tooltip: "Keep the value to the single number the label names, and put any breakdown in a tooltip." [repo components/core/entityHeader/entityHeader.mdx@509-512]

**Event navigation** [repo views/issueDetails/eventNavigation/] [docs issue-details#event-navigation]:

- ‹ › for previous/next event, then presets "First" ("Earliest event matching filters"), "Latest" ("Newest event matching filters"), "Recommended" ("Recent event with richer content"), then "View More Events" (a list, with "Open in Explore") and "Copy as" (Markdown of issue + event).
- The default event is **Recommended**: not more than 7 days older than the latest, matching the search, and preferring events with replays, profiles or traces. The default can be changed in user settings. [docs]
- Tabs with zero keep their slot and show "0". A tab is hidden only when the issue type does not support it. [repo eventNavigation/index.tsx@171-187]

**Sections** [repo views/issueDetails/foldSection.tsx]:

- The event is a stack of collapsible sections, most useful first: Highlights, Stack Trace, Trace, HTTP Request, Tags, Contexts, Additional Data, then plumbing. SDK, Event Grouping Information and Packages start collapsed. [html] [repo components/events/eventSdk.tsx@18]
- Open/closed is remembered **per section, across all issues** (localStorage). Collapse "SDK" once and it stays collapsed everywhere. [repo foldSection.tsx@19-23, 75] (verifier: confirmed)
- Collapsed content is not rendered. Section actions (Edit, Display, Copy as) appear only when the section is open. [repo foldSection.tsx@211, 223]
- Each section has its own error boundary, so one broken section does not break the page. [repo foldSection.tsx@223]
- "Jump to" lists only the sections present on this event, in page order, as real `#anchor` links. Clicking expands a collapsed target, then scrolls. Cmd/Ctrl-click opens a new tab. [repo eventNavigation/issueDetailsJumpTo.tsx@58-133]
- **Highlights** is the first section: a short, curated list of fields people check most, chosen per project by admins ("Edit", pencil icon). Non-admins see Edit disabled with "Only Project Admins can edit highlights." Missing values show "--". [repo components/events/highlights/highlightsDataSection.tsx@53-62, 160] [docs issue-details#event-highlights]
- Dense technical views get one "Display" menu with three regions: View (Most Relevant / Full Stack Trace / Raw Stack Trace), Sort (Newest / Oldest), Display (Minified…). Unavailable options stay visible, disabled, with a reason. [repo components/stackTrace/displayOptions.tsx@20-118]

**Sidebar** [repo views/issueDetails/sidebar/sidebar.tsx@96-130] [shot]:

Order: First/Last seen → Seer Autofix (or "Resources" when AI is off) → External Links ("+ Link issue") → Activity → People → Similar Issues → Merged Issues.

- It holds context and conversation, not actions.
- Last/First seen respect the environment filter. [docs issue-details]
- Activity: the comment box first, then the timeline, newest on top. With 5 or more items it shows 3, then "View N more" into a drawer. [repo activitySection/index.tsx@161-205] The user's screenshot shows 2 entries and an "Expand" button; this was not reconciled with the code. [shot]
- The AI promo ("Meet Seer, your AI assistant… Try out Seer now") is a quiet bordered card in the sidebar with an outlined button, never a banner above the work. On the Autofix tab, the sidebar section starts collapsed, because the tab already shows the full analysis. [html] [repo sidebar/autofixSection.tsx@118-136]
- Below a 1152px content width the sidebar drops under the content and its toggle disappears. [repo groupDetailsLayout.tsx@36-40] (verifier: confirmed)

---

## 5. States

### Empty states

[repo scraps/emptyState/] [repo views/issueList/noGroupsHandler/] [repo]

| Situation | What it says | What it offers |
|---|---|---|
| Search matches nothing (stream) | Illustration, "No issues match your search", "If this is unexpected, check out these tips:" | Bullets: "Double check your project, environment, and date filters"; "Make sure your search has the right syntax. Learn more"; setup hints for tracing, uptime, crons [repo noIssuesMatched.tsx@37-112] |
| Nothing unresolved (inbox zero) | Illustration, "We couldn't find any issues that matched your filters." / "Get out there and write some broken code!" | — [repo noGroupsHandler/index.tsx@166-174] |
| Command palette, no result | Illustration, "Whoops… we couldn't find any results matching your search." / "May we suggest rephrasing your query?" | "Give Feedback" [repo commandPalette.tsx@1213-1235] |
| Highlights removed | "There's nothing here..." | "Add Highlights" [repo highlightsDataSection.tsx@219-231] |
| Widget with no data | "No data to plot." / "Try adjusting the filters." | — [repo views/dashboards/widgets/common/widgetNoDataPanel.tsx] |
| Replays tab, no data | "No replay data available." above the empty table, column headers kept | — [repo views/issueDetails/groupReplays/groupReplays.tsx@127-149] |
| Tab supported but empty | the tab stays, with "0" | — [shot "Replays 0"] |
| Resolve without releases | a setup prompt inside the menu | "Set up Releases Now" |

The `EmptyState` component: title, optional description, optional illustration, optional action. Three uses: no results, no data, first-time setup "(use with illustration and CTA)". Doc examples: "No issues match your search." / "Try widening your search or adjusting your filters." + "Clear filters"; "Connect a repository." / "Autofix requires you to have GitHub or GitLab repositories connected in order to run." + "Add a repository". [repo scraps/emptyState/emptyState.mdx] Copy rule: empty states "should always have an actionable first line, but can have a snarky heading or second sentence." [repo contentAndVoice.mdx@27-34]

**Zero, no data, loading and not applicable are four different things** [repo components/core/entityHeader/entityHeader.mdx@638-648]: no data is a muted "—" read aloud as "No data"; zero is "0"; loading is a skeleton; "does not apply" leaves the item out. "Don't pass a placeholder such as '-', '—' or 'N/A'. A screen reader reads it aloud." This rule is for the entity header. Tables use a grey em dash for missing values, and Highlights use "--". [repo components/core/patterns/numberFormatting.mdx@32] [repo highlightsDataSection.tsx@160] (verifier: scope corrected)

### Loading

- Tenet: "Use placeholders instead of loading spinners. Having multiple spinners on the page is distracting. Reserve spinners for primary content that has an unknown height." [docs develop.sentry.dev/frontend/design-tenets/]
- Skeletons are static grey blocks, no shimmer. [repo components/placeholder.tsx]
- Skeletons hold the final size: each stream column has its own skeleton height; header slots keep their rows; Highlights shows rows at alternating 64% / 48% widths; the Seer card reserves 160px. [repo components/stream/group.tsx@200-215] [repo entityHeader.tsx@150-160] [repo highlightsDataSection.tsx@259-275] [repo sidebar/autofixSection.tsx@218]
- Widgets load under a translucent mask with a small spinner. A big number shows "—" while loading. Widgets render only once they have been in the viewport. [repo views/dashboards/widgets/common/widgetLoadingPanel.tsx] [repo views/dashboards/dashboard.tsx]
- The app's cold-load screen uses Sentry Voice: "Loading a $#!%-ton of JavaScript…". [live]
- Tenet: keep the header and sidebar steady between views. The page admits: "we are actually pretty inconsistent applying this design principle." [docs design-tenets]

### Errors and validation

- Data that failed to load: a danger alert, "There was an error loading data." + "Retry". [repo components/loadingError.tsx]
- A widget that errors: its action menu becomes a single "Retry". A widget that crashes: "Something went wrong displaying this widget." + a small "Give Feedback" button (placeholder "What were you doing when this widget broke?"). [repo views/dashboards/widgets/widget/widget.tsx@18-36, 101-113] [repo widgetCard/widgetFrame.tsx@43-49]
- A route that crashes: "Oops! Something went wrong" / "Give it a few seconds and reload the page.", then a checklist of what to send support. [repo views/routeError.tsx@83-140] [live]
- Search tokens are validated in place, with the reason in a tooltip (section 2).
- Toast errors start with "Unable to…": "Unable to update issue priority", "Unable to post comment". [repo grep]
- Lint rule on copy: "Direct frustration or humor at the situation. Explain what happened and what the user can do next without blaming or belittling them." [repo decisionModelLinter.config.ts@742-760]

### Disabled, with a reason

Tenet: "Disable (and explain), don't hide" — about permissions; it "Educates the user on capabilities they don't have permission for (yet)". [docs design-tenets] The form system shows a disabled reason as a tooltip: "Prefer using a string for `disabled` so users understand why the field is not editable." [repo components/core/form/form.mdx@246-261]

Seen in the product:

- Highlights "Edit": "Only Project Admins can edit highlights."
- Env selector on a single-env issue: "This issue only occurs in a single environment".
- Priority on a metric issue: "You cannot manually update the priority of a metric issue." [repo components/badge/groupPriority.tsx]
- Dashboard "Edit" while filters are unsaved: "You have unsaved dashboard filters. You can save or discard them." [repo views/dashboards/controls.tsx@154]
- Dashboard "Add Widget" at the limit: "Max widgets (30) per dashboard reached."; without permission: "You do not have permission to edit this dashboard". [repo controls.tsx]
- Delete without rights: "Only admins can delete issues".

Sentry breaks its own tenet once: the dashboard "Edit" button is **hidden** without edit access (`{hasEditAccess && <Button>Edit</Button>}`). [repo views/dashboards/controls.tsx@150] (verifier)

Disabled buttons are dimmed and drop flat. A busy button drops flat but is **not** dimmed; it shows a progress cursor. [repo scraps/button/styles.tsx@84, 92, 221] (verifier correction)

### Destructive actions

Confirmation scales with the blast radius:

1. Inline field change (priority, assignee): no dialog. On a list filtered by that field, the row leaves the list. [repo views/issueList/overview.tsx@874-885]
2. Bulk triage on part of a page: no dialog, 4s Undo toast.
3. Bulk triage on a whole page: a dialog that counts ("these N issues"), plus "This action cannot be undone." when true. [repo views/issueList/actions/utils.tsx@68-162]
4. Merge, Delete: always a dialog. Delete sits only in `…`, in danger style.
5. Dashboard widget delete: "Are you sure you want to delete this widget?" [repo widgetCard/widgetCardContextMenu.tsx]

Confirm dialogs on dangerous auto-saves put focus on Cancel. [repo components/core/form/autoSaveForm.mdx@122, 149]

### Notifications

Toasts are covered in section 3. Status dots on rail tiles point at unread What's New, incidents and onboarding steps; they pulse a limited number of times, then stay still. [repo views/navigation/primary/components.tsx@253-273] Under reduced motion, a global rule sets every transition and animation to zero, buttons included. [repo styles/global.tsx@283-294] (verifier: confirmed)

---

## 6. Defaults and reduction of decisions

### What Sentry decides or pre-fills

| Decision | What Sentry does | Source |
|---|---|---|
| What the Issues page shows | `is:unresolved` | [repo constants/index.tsx@480] |
| Time window | Last 14 days | [repo constants/index.tsx@478] |
| Projects | "My Projects" (all projects you belong to) | [repo components/pageFilters/project/projectPageFilter.tsx@692-710] |
| Environments | All | [repo pageFilters/constants.tsx] |
| Sort | Recommended on the unsaved Feed (last choice remembered per org); saved views default to Last Seen | [repo views/issueList/overview.tsx@250-254] [repo views/issueList/utils.tsx@37, 83-101] (verifier) |
| Real-time | Off; always off on saved views | [repo overview.tsx@184-189] |
| Sparkline period | `auto` (follows the page period) | [repo overview.tsx@86-88] |
| Priority | From the log level (error/fatal = High, warning = Medium, info/debug = Low); raised on escalation, lowered after; frozen once a person edits it | [docs /product/issues/issue-priority/] |
| Resolve main click | Plain resolve (any later event = regression) | [repo resolve.tsx@337-347] [docs] |
| Archive main click | Until escalating ("When events exceed their weekly forecast") | [repo archive.tsx@152, 304] |
| Event shown on an issue | Recommended (recent, matching, rich) | [docs issue-details] |
| Issue sidebar | Open | [repo views/issueDetails/context.tsx@135] |
| Low-value sections | SDK, grouping info, packages start collapsed | [repo] |
| Highlights | "Sentry will surface a few common tags and context values based on your project's platform" | [docs issue-details] |
| New view | Starred, so it appears in the sidebar | [repo createIssueViewModal.tsx@95-107] |
| View name | AI-generated suggestion ("Generating title...") | [repo createIssueViewModal.tsx] |
| New widget size | One third of the width; 1 row for numbers and text, 2 rows for charts and tables | [repo views/dashboards/layoutUtils.tsx@92-101] |
| New widget title | "Custom Widget" | [docs widget-builder] |
| Dashboard filters | "projects, environments, date range, and release must be set, and will apply to all widgets in the dashboard" | [docs /product/dashboards/] |

### What Sentry limits, and the reason when it gives one

- **Three priority levels**: High, Med, Low. [repo components/badge/groupPriority.tsx]
- **One state at a time** per issue. [docs states-triage]
- **No AND/OR in issue search.** Only Explore, Dashboards and Monitors have it. [docs search]
- **Bulk select-all stops at 1,000.** [repo views/issueList/actions/constants.ts@1]
- **30 widgets per dashboard.** [repo views/dashboards/types.tsx@30]
- **Time-series widgets**: "up to three values", up to 3 filter queries, at most 10 series, up to 20 group-by fields. [docs widget-builder]
- **Segmented controls take 2–5 options; tabs stop at 5–7** and are never used for step-by-step flows ("Don't use tabs for sequential workflows"). [repo scraps/segmentedControl/segmentedControl.mdx@308, 311] [repo scraps/tabs/tabs.mdx@641-642]
- **Selects with more than 7–10 options must be searchable.** [repo scraps/select/select.mdx@303-304]
- **Prebuilt dashboards** hide the edit bar; their widgets "cannot be edited/duplicated/deleted". [repo views/dashboards/] [repo widgetCard/widgetCardContextMenu.tsx]

### Where it allows choice

- Saved views (personal or shared), starred and reordered by drag. [docs issue-views]
- Scope per page, remembered.
- Highlights per project (admins).
- Panel width, section collapse, fold sections: remembered per person.
- Theme: light, dark or system; dark comes in sub-themes. [repo scraps/theme/]
- Recommended event as the default, changeable in user settings. [docs issue-details]

---

## 7. Words

### Names

- Plain nouns for objects: Issues, Explore, Dashboards, Monitors, Feed, Views, Releases, Environments, Projects. [html]
- Issue categories are named by effect, not by mechanism: "Errors & Outages", "Breached Metrics", "Warnings". [html] Each has a one-sentence description (section 1).
- Lifecycle states are one word each: New, Ongoing, Escalating, Regressed, Resolved, Archived.
- Product names keep their capitals, enforced by a lint rule: Session Replay, User Feedback, Seer Agent, Uptime Monitoring… [repo decisionModelLinter.config.ts@669-700]
- The nickname "chonk" is not in the blog, but it is public in code (`tokens.interactive.chonky.*`, "Chonky borders" in the layering doc) and in a Figma file name, "ChonkUI". [repo components/core/principles/layering-and-elevation/layeringAndElevation.mdx@47, 75, 79] (verifier correction)

### Verbs and labels

- Verbs are the outcome: **Resolve / Unresolve**, **Archive / Unarchive**, Merge, Assign to, Set Priority, Link issue, Copy as.
- Menu titles finish the sentence: "Resolved In" → "The next release". Archive items read as conditions: "Until escalating", "Forever", "For…", "Until this occurs again…", "Until this affects an additional…".
- `…` marks a step that opens a modal or submenu ("Another existing release…", "A commit…", "For…"). [repo resolve.tsx, archive.tsx]
- The CTA table in the button docs fixes verb + icon pairs [repo scraps/button/button.mdx@141-173]: **Create** (+, from nothing), **Add** (+, another in the group), **Edit** (pencil), **Delete** (trash), **Open in [Product]** (leaves the view), **Share** (copies a link), **Copy ID**, **Dismiss** (forever), **Remind Me Later** (for now), **Read Docs**. "Use 'Edit' with a pencil icon for dashboards, views, monitors, and automations. Use 'Create [object]' with a plus icon for a new dashboard, view, or monitor." [repo contentAndVoice.mdx@73-75]
- Sort options are the question they answer ("Relevance and impact.", "Recent issues trending upward.").
- Scope is in the label: "Events (total)", "Users (90d)", "Total in last 14 days", "Matching filters".
- Counts are capped and honest: "1-25 of 1000+", "50+". [html]

### Tone

Two registers [repo contentAndVoice.mdx@9-41]:

- **Plain speech**, the default: "page names, table headings, widgets, CTAs, Seer responses, and descriptive text". The design assumption: "Assume users are frustrated and in a hurry. Help them find what they need quickly and explain what is happening clearly."
- **Sentry Voice**: "dry wit and occasional snark without becoming condescending or mean". Only for product tours, What's New, long (30+ second) loading, error pages after the explanation, onboarding (sparingly), and some empty states. **Never** in "page titles, labels, filters, search, table headings, CTAs, toasts, alerts, and callouts", settings, emails or docs.

Examples in the product:

- Voice, in the right places: "Get out there and write some broken code!", "Whoops… we couldn't find any results matching your search.", "Loading a $#!%-ton of JavaScript…", "404, Page not found. We looked. And then we gave up." [repo] [live]
- Plain, everywhere else: "Saving changes…", "Comment posted", "Unable to update comment", "This issue first occurred in the last 7 days."
- Tooltips state consequences in the first person plural, with a little wit: "We'll nag you with a notification if another event is seen."
- Region help in one sentence (tour copy): "Filter to a specific environment, timeframe, tag value, or user to speed up debugging." [repo eventDetailsHeader.tsx@104-108]

Brand principles, in short: understand developers ("Direct frustration at the situation, never at the user"), inform honestly ("Preserve uncertainty when an outcome is uncertain"), stay calm (exclamation marks sparingly), be self-aware, sound human, have fun when it fits. [repo contentAndVoice.mdx@49-54]

From the redesign post: "When we say 'code breaks' or 'make it make sense,' we're not pretending everything's fine. We're acknowledging the mess — with a wink. It's direct, human, and self-aware." [blog bold-new-look]

### Casing

- The current rule in the repo is **sentence case** for all headings, CTAs and labels ("Last seen", "Save as", "Errors and outages"), and "Remove `text-transform: uppercase` from product UI." [repo contentAndVoice.mdx@91-97]
- The live product is still mostly **Title Case** ("Last Seen", "Give Feedback", "View More Events", "Errors & Outages"). [shot] The lint rule is switched off "until there is a plan to migrate existing title-case copy; sentence case can't land page by page without mixing casing on one screen." [repo decisionModelLinter.config.ts@720-721] The public page still says "Use Title Case for Titles and Headings". [docs develop.sentry.dev/frontend/sentry-voice/]
- [inferred] The lesson is their reason, not the casing: one casing per screen beats a half-done migration.

### Numbers

[repo components/core/patterns/numberFormatting.mdx@24-165] (the doc is marked TODO, still in progress):

- 3 significant digits, no trailing zeros ("1.2", not "1.20"), the nearest multiplier ("12.3M"), the unit always shown when known.
- Never round a non-zero value to 0, never "~0" or "<0.001".
- Missing: a grey em dash in tables, a gap in charts.
- Percent change is always signed and coloured by the **preferred direction** (green when it moves the good way); no colour at exactly 0.
- Durations: ns, μs, ms, s, min, hr, d, w, mo, y. Never "m" for minute or month.
- Timestamps: relative ("5min ago") when recency matters, a date ("Jun 8") on chart axes. A relative time opens a card with the absolute time in the viewer's zone and in UTC. [repo components/core/relativeTime/relativeTime.mdx@16-114]
- Scores are 0–100 integers, and a score axis is always 0–100.

### Inconsistencies I saw

- Title Case on screen, sentence case in the rulebook (above).
- The "Age" column header vs "First seen" in the docs and the sidebar.
- "There's nothing here..." uses three dots; the rest of the copy uses `…`.
- The EntityHeader doc says "A link stays a link when its count is zero"; the issue header drops the Users link at 0. [repo entityHeader.mdx@550] [repo groupEntityHeaderItems.tsx@99-107]
- "Disable, don't hide", except the dashboard Edit button.
- Code says "ignore", the UI says "Archive" ("consider resolving or ignoring" in the bulk-delete copy).

---

## 8. Dashboards and widgets

[repo views/dashboards/] [docs /product/dashboards/] Behaviour from code and docs. One mocked render of a dashboard page was looked at for layout [live]; no flow was clicked.

### Page structure

Top to bottom [repo views/dashboards/detail.tsx@1086-1210]:

1. **Top bar**: "Dashboards / <title>", a star toggle, a "Dashboard actions" menu (Rename, Show version history, View Permissions, Export, Duplicate, Delete).
2. **Sticky control band** under the top bar:
   - **Filters**: the joined Project | Environment | Date control, a Releases select, one chip per global filter, and "+" to add one. When filters change, a filled "Save" (or "Save for Everyone" on prebuilt dashboards) and "Cancel" appear **inline, only while they are dirty**. Right side: a Query Speed menu and an Interval select. Filters are disabled in edit mode. [repo views/dashboards/filtersBar.tsx@289-470]
   - **Actions**: "+ Add Widget ▾" (filled) and "Edit". [repo views/dashboards/controls.tsx]
3. **The grid**.

### The grid

[repo views/dashboards/dashboard.tsx@65-77, 387-476] [repo views/dashboards/constants.tsx@8] (verifier: confirmed)

- 6 columns on desktop, 2 below an 800px window; rows 120px tall; 16px gaps.
- Default widget: 2 columns wide (one third). Height 1 row for a big number, details or text; 2 rows for charts and tables.
- On mobile, widgets stack and cannot be dragged or resized.
- A new widget scrolls itself into the middle of the view.

### A widget card

[repo views/dashboards/widgets/widget/widget.tsx]

- A flat white card with a hairline border. Header: title (one line, full title in a tooltip only when cut), muted badges, warnings icon; actions on the right.
- Actions are hidden until hover or focus: description (info icon, tooltip with title and description), one labelled action or a `…` menu, copy widget URL, open full-screen. [repo widget.tsx@79, 150-181]
- `…` menu: "Open in Explore" / "Open in Issues", "Create a Monitor for", "Ask Seer", "Add to Dashboard", "Duplicate Widget", "Edit Widget", "Delete Widget". [repo widgetCard/widgetCardContextMenu.tsx]
- The expand icon opens the **Widget Viewer**: more rows, pagination, sorting, column resize, its own zoom, a shareable URL. [docs dashboards]

### Behaviour across widgets

- **Zooming one time-series chart changes the time window of every widget.** Charts are linked in one group. [docs dashboards] [repo dashboard-group connect]
- Global filters pick a dataset, then a condition; each applies only to widgets of that dataset. [docs dashboards]
- Version history with "Revert to Selection". [docs dashboards]
- "Edit Access": "Dashboard creators and organization owners always retain edit access." [docs dashboards]

### Edit mode

[repo views/dashboards/widgetCard/toolbar.tsx] [repo views/dashboards/addWidget.tsx]

- Every card is covered by a light veil (70% opaque), so its content is clearly not interactive. Four small icon buttons sit top-right: drag, edit, duplicate, delete. Disabled ones say why ("Static widgets from the widget library cannot be edited.").
- A dashed "+" tile is the last grid item: click it to create a widget; its icon opens "Create Custom Widget" / "From Widget Library".
- The action bar becomes "Cancel" + "Save and Finish". An AI chat for edits appears in this mode.

### Widget types, with the builder's own one-line descriptions

[repo views/dashboards/widgetBuilder/components/typeSelector.tsx@60-118]

| Type | Description (verbatim) |
|---|---|
| Area | "Compare relative contributions over time." |
| Bar (Time Series) | "Compare one or more measurements over time using bars." |
| Bar (Categorical) | "Compare measurements across categories." |
| Heatmap | "Visualize the distribution of a measurement over time." |
| Line | "Compare one or more measurements over time." |
| Table | "Display filtered fields and aggregations in a table." |
| Big Number | "Show a single aggregated value over the selected time range." |
| Text (Markdown) | "Display rich text and formatted markdown." |

- **Big number**: the number fills the card; next to it, the change vs the previous period with an arrow, coloured by the preferred direction; an optional threshold dot that shows the thresholds on hover. [repo views/dashboards/widgets/bigNumberWidget/]
- **Thresholds** on charts are labelled "Good", "Meh", "Poor". [repo plottables/thresholds.tsx@100-215]
- **Legend** sits above the chart, only when there is more than one series; each item is a checkbox that hides or shows the series; items that do not fit go into "+N more". [repo components/charts/chartLegend.tsx]
- **Categorical bars**: labels rotate 45° past 10 categories or 40 characters, and truncate at 15 characters. [repo categoricalSeriesWidgetVisualization.tsx@39-42]
- Previous period, releases, incomplete buckets and low-confidence data each have their own marking (dotted line, release markers under the axis, faded bars, hatching). [repo views/dashboards/widgets/timeSeriesWidget/]

### The widget library

[repo views/dashboards/widgetBuilder/components/widgetTemplatesList.tsx]

Rows with a coloured icon tile (the widget type), a title and a one-line description. The selected row is tinted and shows "Customize" and "Add to dashboard" inside it. [inferred] It is the same "icon in a small box" motif as the nav rail.

Insights pages (Frontend, Backend…) reuse the same widget frame. [repo views/insights/common/components/insightsChartContainer.tsx]

---

## 9. The principles Sentry states itself

### The redesign — https://blog.sentry.io/sentry-has-a-bold-new-look/ (2025-11-17)

- The problem: "For too long our product looked like boring enterprise software, while our brand screamed bold and irreverent."
- "These days, polish is the baseline. Every app looks good. So when we decided to redesign Sentry, we weren't chasing a sleeker UI – we were chasing something that felt like us again."
- The core idea: "**Not skeuomorphic, not minimal – something fun and interesting in between.**" Guided by one question: "**What would this look like if it existed inside a Sentry illustration?**" The result "feels more alive but still gets out of your way when you're working."
- Style follows input: "Since certain form elements require text input, we felt it more natural that they visually sink into the page rather than protrude. This resulted in a clear pattern where different elements have different styles based on what input they expect from the user." Buttons "stand taller than other elements and when pressed, recess to the surface of the page". "They lift ever so slightly when hovered to greet your cursor. Real buttons don't do that, but it tells you that they're ready to be clicked."
- On flat UI: "We still retain a lot of those same practices but add a little extra ornamentation to better communicate what each element expects in terms of user input."
- Process: "a year and a half of collaboration across design, design engineering … front-end, and brand – rebuilding hundreds of components". "It started with tokens in Figma and components in code."
- The two challenges: "complexity and consistency. The navigation helps explain why you might move through multiple Sentry products to fix a nasty bug, while S.C.R.A.P.S. keeps those experiences predictable".

### Navigation and views — https://sentry.io/changelog/new-nav-issue-views-ga/ (2025-06-05)

"Cleaner, more organized, and scalable as we continue to launch new products." "Issue Views allow you to save a snapshot of the Issue Stream's project, time, and environment filters, as well as your search query and sort. Views are also made to be sharable so you and your team can align on what issues are most important."

### Issue details — https://sentry.io/changelog/new-issue-details-ui-now-available/ (2025-02-06)

"A strong information hierarchy and progressive disclosure." "Progressive disclosure means the user can choose what elements of the page they want to see."

### Frontend design tenets — https://develop.sentry.dev/frontend/design-tenets/

1. Disable (and explain), don't hide.
2. Navigation that changes visible data goes in the URL.
3. Minimise content refreshes when navigating (keep the header and sidebar).
4. Use placeholders instead of loading spinners.
5. Keep the footer at the bottom of the viewport.

### Layering and elevation [repo components/core/principles/layering-and-elevation/layeringAndElevation.mdx]

- Depth has a job: reinforce hierarchy ("common region") and direct focus.
- "Higher elevation means a lighter background color in both light and dark mode (except for when the outer background color is already white)."
- Only interactive things get thickness: raised **slabs** (buttons) and sunken **wells** (inputs). Text, icons and dividers "should never have any background fill, chonky borders, or shadows".
- Floating things (tooltips, menus, modals, toasts) cast a shadow and need no thick border.
- An image in the same folder (not linked from the doc, drawn in the old style): "Avoid excessive use of raised and overlay elevations." / "Don't have more than one floating button next to each other." (weak source, per the verifier)

### Motion [repo components/core/principles/motion/motion.mdx]

- "Animations should not exist purely for decoration."
- "Frequent interactions, such as keyboard interactions and repetitive daily workflows, should avoid animation all together."
- Inspiration: "clacking keyboards, satisfying switches, and tactile toggles."
- "Motion in multiple places disrupts user focus, so avoid competing motion at all costs."
- "No essential information should ever be conveyed by motion alone."

### Sentry's own agent skill [repo .agents/skills/design-system/SKILL.md@10]

"ALWAYS use core components from `@sentry/scraps` instead of creating styled components with Emotion." Scoped to layout and text primitives; the app still has many styled components. (verifier)

---

## Patterns worth copying

Transferable UX rules for monitoring dashboards. Each rule, what Sentry does that shows it, and the source.

1. **Split navigation into products and questions.** A narrow rail of 4–6 products (icon in a small tile, short label under it), and next to it a panel that lists the questions people ask often within that product. Group the questions by the nature of the problem (breaks / degrades / could be better / reported by users), each with a one-sentence description. — [shot] [repo views/navigation/] [repo views/issueList/taxonomies.tsx]

2. **Make the scope global and sticky; keep conditions local.** Project, environment and time live in one joined control at the same place on every page, persist across pages and reloads, and sit in the URL. Multi-selects are staged with Apply/Cancel. The search box only holds conditions about the items. — [repo components/pageFilters/] [docs search]

3. **Scope applies downward only, and every number names its scope.** Filters change what is below them. The header keeps lifetime numbers labelled "(total)"; a filtered number sits next to the filters; tooltips say "Total in last 14 days" or "Matching filters". — [docs issue-details] [repo groupEntityHeaderItems.tsx] [repo components/stream/group.tsx@442-515]

4. **Search with editable tokens.** Key, operator and value are each clickable, × removes; grouped key suggestions and recent searches before typing; Backspace walks into the previous token; invalid tokens are marked in place with a reason. — [html] [repo components/searchQueryBuilder/]

5. **Saving captures the whole state.** A saved view stores query, sort and scope; it starts starred so it appears in the nav at once; unsaved changes show a dot; offer Save / Reset / Save as new. On an unsaved list the one filled button is "Save as". — [repo views/issueList/issueViews/] [docs issue-views]

6. **One row = one problem, read in a fixed order.** Unread dot on the left edge, then the kind (one line), the instance led by a 3px severity bar (one line, full text on hover only when cut), small grey context with a speakable ID and inline links to other systems, numbers right-aligned, and the only two controls (priority, owner) at the far right. — [shot] [repo components/stream/group.tsx]

7. **Columns answer one question each and drop by container width in priority order.** Identity grows; recency and owner stay longest; then volume, shape, age and reach, priority last. Rows never wrap or scroll sideways. — [repo groupColumns.tsx] [repo views/issueList/actions/utils.tsx@164-174]

8. **Sparklines are grey with a dashed max line labelled at its end.** No axis. Colour only the filtered subset. Put the lifecycle state as muted text under the chart. Offer a local 24h zoom that does not touch the page's time filter. — [repo components/charts/groupStatusChart.tsx] [repo views/issueList/actions/headers.tsx]

9. **Every sort says which question it answers**, in the menu. Default to a blended "Recommended", and remember the person's last choice. — [repo sortOptions.tsx@20-75]

10. **A small, named lifecycle with time rules, and "archive" means "snooze until it gets worse".** New (7 days), Ongoing, Escalating (above forecast), Regressed (back after resolve), Resolved, Archived with an "until" condition. Priority is three levels, set from severity, raised on escalation, frozen once a person edits it. — [docs states-triage, issue-priority]

11. **The outcome is the filled button; its variants live behind a chevron.** Resolve is filled, Archive outlined, utilities are icons, Delete only in `…`. The main click does the safe common thing (resolve now, archive until escalating); the chevron offers precise variants; a missing prerequisite turns the menu into a setup prompt. When the outcome is reached, the filled button gives way to a status banner and an "Undo"-style button. Aim for one filled button per action group, usually one per screen. — [repo components/actions/] [repo views/issueDetails/actions/index.tsx] [repo views/dashboards/controls.tsx]

12. **Selection turns the header into the toolbar.** No extra bar, no layout jump. Tri-state select-all; a "select all N matching" banner with a hard cap. — [repo views/issueList/actions/index.tsx]

13. **Confirm only when the blast radius is large.** Act at once on a few items, remove rows that no longer match, and show a short Undo toast; confirm with a count for a whole page; always confirm merge and delete, and point to the softer action. — [repo views/issueList/actions/index.tsx@394-412] [repo views/issueList/overview.tsx@792-833]

14. **Detail pages are one frame for every type.** Header (identity + health + facts), action bar (outcome left, ownership right), filters, aggregates, then one representative record chosen smartly (recent and rich), with first / latest / prev / next / "view more". A per-type config fills or empties the slots. — [repo views/issueDetails/groupDetailsLayout.tsx] [docs issue-details]

15. **Long records are a stack of collapsible sections, most useful first.** A curated "Highlights" block on top, plumbing collapsed by default, open/closed remembered per section across records, section actions shown only when open, an error boundary per section, and a "Jump to" list of the sections that exist. — [repo views/issueDetails/foldSection.tsx] [repo issueDetailsJumpTo.tsx]

16. **The sidebar holds context and conversation, not actions.** When (first/last seen), help, links to other systems, the comment box above the timeline, people, related records. Promotions are a quiet card there with an outlined button, never a banner over the work. — [repo views/issueDetails/sidebar/sidebar.tsx] [shot]

17. **Dashboards: a fixed grid, flat cards, actions on hover.** 6 columns, 120px rows, 16px gaps; default widget one third wide; card actions revealed on hover or focus; zooming one chart zooms all; an expand view for the full data. — [repo views/dashboards/dashboard.tsx] [repo widget.tsx] [docs dashboards]

18. **Dashboard filters show Save and Cancel only while they are dirty**, and editing is blocked until they are saved or discarded, with the reason in a tooltip. — [repo views/dashboards/filtersBar.tsx@402-420] [repo controls.tsx@154]

19. **Edit mode looks different from view mode.** A veil over every card, four icon tools per card (drag, edit, duplicate, delete), a dashed "+" tile at the end, Cancel + "Save and Finish". Build widgets in a side panel with a live preview, and offer a library of named templates with one-line descriptions. — [repo widgetCard/toolbar.tsx] [repo widgetBuilder/]

20. **Format numbers for reading, not for storage.** 3 significant digits, abbreviated with the exact value one hover away, unit always shown, never rounded to 0, signed change coloured by the preferred direction, grey em dash for missing in tables, a gap in charts. — [repo numberFormatting.mdx]

21. **Zero, no data, loading and not applicable are four states.** "0" is data; a muted dash is no data; a skeleton is loading; an unsupported slot is absent. A supported but empty tab keeps its slot with "0". — [repo entityHeader.mdx@638-648] [repo eventNavigation/index.tsx@171-187]

22. **Load with sized placeholders, not spinners.** Static grey blocks that hold the final size so nothing jumps; render charts only near the viewport. — [docs design-tenets] [repo components/placeholder.tsx]

23. **Disable and explain; never hide what a person may later be allowed to do.** Every disabled control carries its reason in a tooltip and stays focusable so the reason can be read. — [docs design-tenets] [repo highlightsDataSection.tsx] [repo controls.tsx]

24. **Empty states say what to check and offer the next step.** "No issues match your search" + "Double check your project, environment, and date filters". A little humour is allowed in the second line, never in labels, toasts or errors. — [repo noIssuesMatched.tsx] [repo contentAndVoice.mdx]

25. **Plain speech in the work, voice at the edges.** Assume the person is frustrated and in a hurry. Verbs are outcomes (Resolve, Archive); tooltips state the consequence; errors start with "Unable to…" and blame the situation, never the user. — [repo contentAndVoice.mdx] [repo resolve.tsx@328-334]

26. **Live data is opt-in and polite.** A play/pause control, remembered; polling backs off when nothing changes; only the first page polls. — [repo views/issueList/overview.tsx@184-189] [repo utils/cursorPoller.tsx]

27. **Prefetch on hover; preview without leaving the list.** A stack-trace card on title hover; the next and previous records fetched before the click. — [repo components/groupHeaderRow.tsx@33-65] [repo issueDetailsEventNavigation.tsx@40-66]

28. **Give the keyboard one door: a contextual command palette.** It opens on the current item's actions, then the page, then global; results show where they live; the footer teaches the keys. — [live] [repo components/commandPalette/]

---

## Not verified

- **Dashboards in a running app.** The sandbox needs a work email. One dashboard view was rendered against the mocked API (styles and layout only, see `../ui/sentry.md` §14). Edit mode, builder and library come from code and docs only. No step was clicked.
- **Triage flows on a real org.** Confirm dialogs, the 4s Undo toast, row removal, the select-all banner and polling were read in code. Only the single-issue Resolve toast, tooltips and the palette were triggered (on a mocked API).
- **The resolved action bar's colour.** Only the 0.3s background transition was checked; "faint green" is a reading of the code.
- **Activity count in the sidebar.** The code shows 3 of 5+; the user's screenshot shows 2 entries and "Expand". Not reconciled.
- **The date of the sentence-case change** (2026-10-27) was not re-checked.
- **Scroll-driven fade of the sticky rows, "Jump to" behaviour, the stack-trace Display menu reasons, the Seer card's collapsed state.** Read in code only; not checked by a verifier.
- **The "Recommended" sort algorithm.** Only the docs' general description is available.
- **Keyboard shortcuts outside the checked folders.** No j/k or single-key triage was found in issue list, issue details or dashboards; the rest of the app was not searched.
- **Whether the issue sidebar open/closed state persists across page loads.**
- **The "Feedback" item** in the Issues panel routes to a separate page; it was not inspected.
- **Insights pages** beyond the shared widget frame.
- **The repo vs the user's build.** Master may be newer than the sentry.io the user sees; every [repo] behaviour carries that caveat.
- **Duolingo-specific claims.** Out of scope here; see `../ui/sentry.md` §9.9.
