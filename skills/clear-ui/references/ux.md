# Part 1: UX

The goal of this part is one agreed structure for the screen or flow, chosen by the user from a few
options they could see. No colours, fonts or component styling are decided here. Visual polish on a
confusing structure still leaves the user lost, and structure is cheap to change in a wireframe and
expensive to change in code.

The rules in sections 6 to 8 come from studying how Linear, ChatGPT, Alan and Mistral behave, with
the dashboard and list rules from Sentry. The rules hold in every style, Sentry mode included. The
product named in brackets after a rule is where it was observed; the evidence is summarised in
`sources.md` and given in full in `research/ux/`.

## Contents

1. Understand the job
2. Take inventory and cut
3. Propose two or three directions as wireframes
4. Wireframe rules
5. The gate
6. Rules that keep the user from getting lost
7. What to avoid
8. Patterns to reach for

## 1. Understand the job

Before drawing anything, be able to answer these in one line each:

- **Who** uses this screen, and how often (daily tool, or once a year)? A daily tool can be dense
  and keyboard-driven like Linear; a once-a-year task needs Alan's one-question-at-a-time pace.
- **What is the one job** of this screen? If there are two, it is probably two screens.
- **What does the user need to see first** to do that job?
- **What is the primary action**, in the user's words ("Send invoice", not "Submit")?
- **What real content** goes here? Use real names, numbers and lengths. Layouts that work with
  "Lorem ipsum" break with a 60-character project name.
- **How many steps and decisions** does the main task take today, or in the obvious design? Write
  the number down; the directions in step 3 should try to beat it.

Read the existing code or product first when there is one: the answers are often already there, and
a new screen should follow the navigation and vocabulary the product already uses.

If an answer is missing, propose one and say it is an assumption. Ask the user only when the answer
would change the structure (for example: is this used on a phone?). One question, with the proposal
as the default.

## 2. Take inventory and cut

List everything the screen could show and every action it could offer. Then rank:

- **Must** be visible to do the job.
- **Sometimes** needed: one click away (a menu, a detail view, a "More" disclosure).
- **Rarely** needed: move to settings, or drop.

Aim to remove something. Each extra element lowers the visibility of the ones that matter. The
guest screen of Mistral's assistant has ten controls in total; a Linear issue row shows about ten
facts and no buttons.

## 3. Propose two or three directions as wireframes

Show the user two or three directions in the chat. They must differ in **structure**, not in
styling: where navigation lives, what is the first thing seen, how many steps the task takes, list
versus table versus cards, one page versus a stepped flow, modal versus full page, edit in place
versus a form. Three versions of the same layout with boxes shuffled is one direction.

For each direction give:

- A short name that describes it ("Single list with side panel", not "Option A").
- One sentence saying the idea.
- The wireframe.
- The step and decision count for the main task, when it differs between directions.
- What it is best at, and what it costs. Be honest about the cost.

Then say which one you recommend and why, in one or two sentences.

**How to show them.** If the environment has a way to render HTML inline for the user (an HTML
preview or render tool, an artifact), use `assets/wireframe.html` as the starting point: it is a
grayscale kit with the three-direction layout already built. Replace the example content with the
real screen. If nothing can render HTML, draw the wireframes as ASCII in a code block, at most about
70 columns wide, one direction after the other.

For a flow of several screens, draw the screens of one direction in a row, left to right, with the
action that leads to the next screen marked.

## 4. Wireframe rules

- **Grayscale only.** Grey boxes, one dark fill for the primary action. Colour and typefaces invite
  feedback about colour and typefaces, which is Part 2.
- **Real labels and real copy.** Navigation items, headings, button labels, column names and one or
  two realistic rows. The words are part of the UX.
- **Mark the primary action** so it is obvious in each direction which single thing the screen wants
  the user to do.
- **Show the state that matters.** If the screen is usually empty at first, or failure is likely,
  draw that state too. An empty screen is where a new user starts.
- **Draw the small screen** when the product is used on phones. A direction that only works at
  1440px is not a direction.
- **Draw the chart, not a box named "chart".** Where a direction shows data, draw its bars,
  intervals or columns with realistic proportions and labels (`.bars`, `.tl` and `.cols` in the
  kit). Whether the data is drawn or listed is a structural difference between directions.
- **Stay low fidelity.** No icons beyond a placeholder square, no shadows, no imagery. Ten minutes of
  work per direction, not an hour.

## 5. The gate

Stop after presenting the directions and ask the user to choose one, or to mix parts of several.
Write no UI code and pick no visual details until they answer. This is the point where the user's
judgment is cheapest to apply; skipping it means redoing styled work later.

When they answer, restate the agreed structure in three to five lines (layout, navigation, what is
visible, primary action, the steps of the flow) so both sides are working from the same thing. Then
start Part 2.

The gate can be skipped in two cases, and say so when skipping:

- The user explicitly asks to go straight to the UI.
- The task changes only the look of an existing screen and no structure (restyling a button,
  fixing spacing, applying the tokens to a page whose layout stays).

If the user changes the structure during Part 2, go back to a quick wireframe of the change before
styling it.

## 6. Rules that keep the user from getting lost

At any moment the user should be able to answer three questions without thinking: where am I, what
can I do here, and what just happened? The rest is about asking less of them and using their words.

### Where am I

- **Show location in several places that agree.** The selected sidebar row, a breadcrumb, the page
  title and the URL all say the same thing, using the label the user clicked. In a detail view,
  show the position in the list ("4 / 10"). [Linear; Mistral's docs add an outline that follows
  the scroll]
- **Keep navigation short and named for the user.** Four or five top-level destinations, named
  with verbs or plain nouns. On a site with several audiences, the top level is who the visitor
  is, each with a one-line description. [Alan: four app tabs; Entreprises / Indépendants /
  Particuliers]
- **Never start from nothing.** The first screen after signup is a working one with sensible
  defaults already in place, not a blank canvas or a setup wizard. [Linear creates a team and a
  five-status workflow at workspace creation]
- **Let the user do the main task before asking for anything.** No account, no choices, the main
  input focused on load. [ChatGPT: a first answer in two actions as a guest]
- **Look without leaving.** A preview or side panel opens an item and closes back to the same
  list, with filter, scroll position and selection kept. [Linear: Space to peek, Esc to return]
- **Announce a filtered view loudly.** When items are hidden, say how many and offer to clear:
  "209 issues hidden by filters. Clear filters". Keep "which items" (filters) separate from "how
  they look" (display options), and mark a view that differs from its default. [Linear]
- **Keep empty sections and say they are empty** ("No projects") so the structure stays learnable.
  A concept the user has not needed yet stays switched off or hidden until it is. [ChatGPT; Linear
  keeps Triage, Cycles and Estimates as per-team toggles]
- **A tab or count with nothing in it shows "0".** "Replays 0" stays in its place; only a tab
  that cannot apply to this item is left out. [Sentry]
- **Scope the page once, apart from the filters.** What the whole page is about (project,
  environment, period) is one joined control at the top of the content. It is set once, kept in
  the URL and remembered across pages, and applies to everything below it and nothing above.
  Conditions on the items (search, filters) are a separate field beside it. [Sentry]
- **Every number says its scope.** "Events (total)" in a header that ignores the period, "Events"
  under the scope bar that sets it, "Cost (last 30 days)". Two numbers for the same thing with
  different scopes never sit side by side unlabelled. [Sentry: the issue header keeps lifetime
  counts while the chart below follows the filters]
- **Say how much is there, not just how much is shown.** "Showing 25 of 1,234", read from the
  source, not counted from the page; "1,000+" when the source caps its count. [Sentry]

### What can I do

- **One primary action per screen**, and one entry point for the main task. Everything related to
  that task lives in or on it instead of scattered around the page. [ChatGPT and Mistral: tools,
  files, mode and voice all sit in the composer]
- **Cap the actions per unit.** At most two on a card, one on a carousel item; rows carry facts and
  no buttons. Further actions appear on hover, on selection (one floating bar for the selected
  rows) or in a "more" menu. [OpenAI's guidelines; Linear]
- **Show actions only when they can be used.** Copy and Share appear once an answer is complete,
  not while it is still being written. [ChatGPT]
- **Offer the same action through several doors with one name.** A visible control, a right-click
  menu and a command menu share the same label and shortcut. Teach the shortcut where the mouse
  already is, in the tooltip ("Add filter  F"). [Linear]
- **Edit in place.** Changing one property opens a small picker anchored to the value and applies
  on selection. Use a form or modal only to create something or write at length. [Linear]
- **Locked or unavailable features stay visible and explain themselves.** Group them under a line
  such as "Log in to use…", or give a disabled control a tooltip saying why. A control must never
  look enabled and then do something else. [ChatGPT; Mistral's tooltips]
- **Dim or hide by what the user can do about it.** "Stay visible" above is for what the user can
  unlock. An action that cannot apply here is hidden instead, so the menu is not full of grey rows:

  | The action | Show it | Example |
  |---|---|---|
  | Is one of a pair of states | Only the one that applies | Resolve on an open issue, Unresolve on a resolved one |
  | Exists, but its input is missing right now | In place, dimmed, skipped by the arrow keys, with the reason | Paste with an empty clipboard; "Next release" with two projects selected |
  | Can be unlocked by the user (log in, a plan, a role) | In place, with one line saying why and how | "Only admins can delete issues"; "Log in to use…" |
  | Is a later step of a workflow | Hidden until the step before it is done; only the next step shows | "Deploy" appears once "Build" has passed |
  | Belongs to a feature that is off, or an item type without it | Hidden, with its whole group | No AI actions when the AI feature is off |

  [Sentry's command menu rules; ChatGPT; macOS menus]
- **Split the primary when it has variants.** The button does the safe, common variant; a chevron
  joined to it opens the precise ones ("Resolve", then "In the next release", "At a commit…"). A
  variant whose effect is not obvious gets one line under it. When a variant needs something not
  set up yet, the menu says how to set it up. [Sentry: Resolve and Archive]
- **Show an active mode as a removable chip** in the place where the user is working, so the mode
  can be seen and switched off there. [ChatGPT: "Web search ×"]
- **Offer outcomes, not mechanisms.** "Fast: get answers fast" and "Think: handle complex tasks"
  instead of a list of model names. [Mistral]
- **One search for everything**, reachable from one shortcut, covering every kind of item and
  action. [ChatGPT; Linear's command menu, which opens on the actions of the hovered item]

### What just happened

- **Acknowledge within about 0.3 seconds.** The input clears, the button changes role, and a
  progress mark appears where the result will be. [ChatGPT]
- **The change is the feedback.** When a value updates visibly in place, add nothing. Keep toasts
  for things that happen out of sight: created, deleted, undone. [Linear: property edits show in
  under 150ms with no toast]
- **Undo beats confirmation, and says exactly what it undoes**: "Undo set priority of ENG-128 to
  Urgent". [Linear]
- **Confirmation scales with the damage.** None for reversible changes; a dialog naming the object
  and what happens to it for deletion; a slow, deliberate path for irreversible account-level
  actions. [Linear; ChatGPT confirms clearing a chat but not archiving]
- **Describe a destructive action as a sentence about the user's things, and say what survives.**
  "Delete Reports on your Desktop, with 3 files inside". "Your original chat stays as it is".
  [Mistral]
- **Never move the page under the reader.** No automatic scrolling while content arrives; media
  reserves its final size. [ChatGPT]
- **Never lose what the user typed.** Drafts save on their own, a failed send keeps the text with
  Retry beside it, a login redirect brings the text back, and closing asks "Save to drafts?".
  [Linear, ChatGPT, Mistral]
- **Long work gets one status line that can be expanded**, with separate wording for running,
  done, stopped and failed. Let the user keep typing while it runs. [Mistral]
- **For anything slow, give the expected duration up front and a notification at the end.** "90%
  within 24h", then "New reimbursement". [Alan]
- **A limit message says what was reached, until when, and the way out.** "You've reached your
  image creation limit. Upgrade to Plus or try again tomorrow after 9:17 AM." [ChatGPT]
- **An error sits next to its cause, in one sentence, with the value kept**, and offers the way
  out as a button. "Enter a valid year of birth". [Alan, Mistral]

### Ask less

- **One question per screen in a guided flow, and tapping an answer moves forward.** [Alan: nine of
  eleven quote answers are a single tap]
- **Ask what people know and work out the rest.** The company name instead of its legal category;
  a few questions about habits instead of "choose a plan". [Alan]
- **Ask for the least precise value that works**: a birth year, a postal code, a headcount in
  three ranges. [Alan]
- **Say why you ask, next to the field.** "We use it to calculate your price." [Alan]
- **Make "not now" a real answer**, with a promise that it can be added later. [Alan]
- **Announce the effort and the end.** "5 quick questions" before, "Almost there" near the end,
  with named stages and a back button that keeps what was entered. The indicator has to actually
  advance. [Alan, whose own indicator stayed on stage one]
- **Create with one field and no decisions.** Everything else is pre-filled from context and can be
  changed afterwards. [Linear: a title, then Cmd+Enter]
- **Merge decisions the system can make.** One "Log in or sign up" screen; one field and one button
  per authentication step. [ChatGPT, Linear]
- **Decide for the user and say why.** A fixed, small set of options is easier than a configurable
  one. [Linear: five fixed priorities, one assignee per issue]
- **Settings apply immediately**, with one sentence of consequence under each. No Save button.
  [ChatGPT]

### Explain with outcomes and numbers

- **Lead with the outcome, then a breakdown that adds up to it.** "€25 reimbursed in full", then
  who paid what, ending with "€0 out of your pocket". [Alan]
- **Show a limit as what remains out of the total, in everyday units**: "5 sessions left of 5".
  Show zero explicitly instead of leaving a blank. [Alan]
- **Missing is not zero.** Zero is a measurement and shows "0"; a value never collected shows a
  dash; a value still loading shows a skeleton; a figure that does not apply is left out. A chart
  leaves a gap for a missing point, never a drop to 0. Write every number the same way everywhere,
  with its unit (`ui.md` section 3, "Numbers"). [Sentry]
- **One definition and one running example** carried through every concept, instead of a new
  example each time. [Alan: the €30 doctor's visit]
- **Compare options on the same few lines**, each with a one-sentence promise and a price that
  states its assumption: "From €50 a month, for one person aged 35". [Alan]

### Show data in its shape

Rows hide the shape of data. Before choosing a list or a table, ask what question the user brings
to the data and what shape it has. If a drawing answers the question faster than reading rows, draw
it. [Benchmark run of this skill; reference dashboards supplied by the author, see `sources.md`]

| The data is | The user asks | Show it as |
|---|---|---|
| Things with a start and an end: time entries, bookings, shifts, runs | When, how long, where are the gaps | A timeline: one track, each interval drawn to scale, a labelled axis |
| An amount per category | Which is biggest, how do they compare | Horizontal bars sorted by size, name on the left, number on the right |
| One measure over time | Is it going up or down | Columns or a line, with the current period marked |
| Stages something passes through | Where does it drop off | One bar per stage, in order, each with its count and share |
| Progress toward a limit | How much is left | One bar, with "x of y" in words |
| One item moving through fixed steps | How far is it, what is next | The steps in one row, in order, the done ones marked and the current one in ink |
| Two or three answers to one question | Which one | The answers side by side on the same lines, one button each |
| Things that must be true: checks, a definition of done | Is it really done, which one is missing | One tick or cross per item with where the proof comes from, and "x of y" above |
| One thing that changes | What is different after | Before and after side by side, the new part marked |
| Events with a time and an actor | What happened, who did it | A log: time, who, one line each, oldest first |
| One to three numbers | What is it | The numbers. No chart |
| Rows the user acts on | Find one and open it | A table or a list |

- **A chart has to answer a question the rows cannot answer at a glance.** Fewer than about four
  points, or a chart added because a dashboard "should" have one, is a number instead.
- **Chart above, rows below.** The chart gives the overview and the rows are where the user acts.
  Both use the same names in the same order, and pointing at one highlights the other.
- **Write the name and the value on or beside every mark.** A legend is the fallback when labels
  do not fit, and it sits next to the chart, not below the fold.
- **Keep the scale honest:** bars start at zero, intervals are to scale, and charts that sit side
  by side share a unit.
- **Mark the present:** a "now" line on a timeline, the current period on a time series.
- **An empty chart still shows its axis,** with one sentence saying what will appear on it.
- **Say when a period is still open.** The current month or today is incomplete and its figures
  may still change. Name it "so far", compare it with the last closed period and not with a partial
  one, stop a daily trend at yesterday so today's half-loaded value does not read as a drop, and
  mark each total as final or estimated. [A FinOps cost dashboard, first version: today's partial
  day plotted as a drop to near zero, and a month-to-date total set beside a full previous month]

### Words

- **Options in the user's words, with the technical term in grey underneath.** [Alan: "Des soins
  classiques", then "Couronnes, bridges, dévitalisation"]
- **Buttons are verb plus object**, named by the outcome: "Clear chat", "Copy response", "Send
  invoice". First person is fine for the user's own things: "Get my quote". [ChatGPT, Alan]
- **One verb through a whole flow.** Delete in the menu, the dialog title, the button and the
  toast. An ellipsis on a label means another step follows. [Linear]
- **Define a term where it appears.** A technical term (p95, apdex, "Breached metrics") gets a
  dotted underline and its definition on hover and focus, and the same definition in the docs.
  Do not explain it in a paragraph above the chart. [Sentry]
- **Size an empty state to the need.** A new concept gets two sentences, one action and a link to
  learn more; a familiar list gets three words ("No active drafts"). [Linear]
- **A dead end becomes a direction**: say where the thing is or who can help, and keep a person
  reachable from every step of a difficult flow. [Alan]

## 7. What to avoid

Each of these was seen in one of the products studied, and each leaves the user unsure what
happened.

- A consent or terms dialog in front of a feature the visitor still cannot use afterwards. [Mistral]
- Controls that look enabled and then redirect to a login page with no explanation. [Mistral]
- "Sign in" and "Sign up" as two buttons leading to the same screen. [Mistral]
- A progress indicator that does not move. [Alan]
- Navigation with no selected state, or breadcrumbs cut short. [Mistral's docs]
- Actions that exist only on hover and carry no label. [Mistral's docs]
- Several names for one action ("New issue", "Create new issue", "Create issue"). [Linear]
- Limits written as multiples ("Up to 6x") instead of numbers. [Mistral]
- Renaming something without updating every place that mentions it. [Mistral]
- A choice with consequences for the user switched on by default and buried in settings. [Mistral]

## 8. Patterns to reach for

These are the structures the reference products use. Prefer them to inventing new ones: users
already know how they work.

- **App shell:** a fixed sidebar of about 240 to 260px with the workspace at the top, search, then
  grouped navigation; the content area has one title row with the primary action on the right.
- **List then detail:** a dense list of rows that carry facts and no buttons. A row opens as a peek
  or side panel (keeps the list in view) or as a full page (more room), with next and previous
  available inside the detail. Choose one and use it everywhere.
- **Selection bar:** selecting rows raises one floating bar with the actions for the selection.
- **Saved views:** when a section is one list seen through different filters, the section's panel
  in the sidebar lists views, not pages: built-in ones named by what the user is looking for
  ("Errors & outages", "Warnings"), then the user's starred views, then "All views". Saving keeps
  the query, the sort and the scope, and a new view starts starred so it appears at once. A view
  whose filters have changed shows a dot and offers Save, Reset and "Save as new view". [Sentry]
- **Folding sections:** a long record is a stack of sections, most useful first, each folding under
  its heading. Open or closed is remembered per section across records: fold "Packages" once and it
  stays folded on every record. A folded section shows no actions and renders nothing; rarely read
  ones start folded. A "Jump to" row lists only the sections present, and a jump unfolds its
  target. [Sentry: issue details]
- **Context menu:** act on a row, card or selection in place. Group common actions first, offer
  a visible entry point, and keep the action target clear. See [Context menus](context-menus.md).
- **Command menu:** one search box that reaches every screen and action, opened by one shortcut,
  aware of what is under the cursor. Each result says where it lives ("Sprint 12 · Next", "Not on
  your board"), and opening one keeps the user where they were: an item the page lists becomes its
  selected row; any other opens as a peek in the side panel whose top line says where it really
  is, with a link there, and Esc returns to the page as it was. Searching from the sprint does not
  add the ticket to the sprint; the peek offers "Add to sprint" instead. [Linear; Docket]
- **Conversation:** one centred column of about 720 to 768px, the input fixed at the bottom and
  kept in every mode, the user's turn in a light bubble on the right, the answer as plain text. One
  button slot on the right of the input changes role: voice when empty, send with text, stop while
  working.
- **Guided flow:** one question per screen, answers as large tappable options, named stages, back
  always available, the effort announced at the start and a summary before the final commit.
- **Result with breakdown:** the outcome in one line, then the parts that add up to it.
- **Dashboard:** at most three numbers the user came for, then one chart per question the user
  asked, in the order they asked, then the rows behind them. A dashboard that is only read has no
  primary action. Each chart has a sentence-case title that names what it
  shows, and its own period control only if it differs from the page's. The page's scope bar sits
  above every widget. Each block is one widget card with its four states (loading, error, empty,
  loaded; `ui.md` section 9, "Widget"), says how fresh it is when it is not live, and reflows by
  its own width (`ui.md` section 4), so it works in a narrow column and a side panel too. A list
  in a widget shows five rows, then "View all" with the total. [Sentry]
- **Generated panel:** when a model writes what a panel says (a summary, a status, a question for
  the user), the model returns data for a fixed set of blocks and the app draws them with its own
  components. The app never renders model-written HTML or markdown. The first line is the outcome
  or the question, in one sentence. Under it, each block answers one question in its shape (see
  "Show data in its shape"): steps, proof, numbers, before and after, options, a log. A block the
  model has no data for is left out. Each fact carries where it comes from, and a fact the app read
  itself ("read from the pipeline") is marked apart from one the model reports, because the user
  decides on it. Buttons and what they do come from the app, not from the model. [Docket: the
  panel a user opens when an agent thread needs them]
  - **A chart block** is a line, area or bar chart with 1 to 5 series, a required title, the period
    as its subtitle, a y unit from a fixed list (number, percent, duration in ms, bytes) and times
    in ISO 8601. The app gives each series its tint by name (`ui.md` section 2), draws a category
    axis as bars, and shows the numbers instead when there are fewer than four points.
  - **Invalid data draws nothing.** A block that fails validation is left out, not drawn broken or
    guessed at.
  - **The model's words do not repeat a block.** No sentence restating a chart's title or values.
    Items and times come as typed blocks (an issue, a timestamp), never as links or dates in
    prose, so the app draws them and keeps them live. [Sentry: Seer's embedded blocks]
- **Empty state:** what this place is for and one button to create the first item.
- **Settings:** a full page with its own left column, replacing the app sidebar. The column starts
  at the top with "‹ Back to <app>", then a search field that filters the sections by their names
  and the words they show (Enter opens the first match), then the list of sections. No top bar
  with the exit in the right corner: the way out sits where the eye starts, as in Linear. The
  right side is a narrow single-column list of settings that apply immediately, each with one
  sentence saying what it changes. On a phone, the tab bar is the way back; drop the search when
  every section fits on screen.
- **Marketing page:** the product itself as the first thing shown (a real screenshot or a working
  piece of it), one message, one action repeated at the end; plans compared on the same few lines
  with one button each.
- **Small screens:** primary navigation and the main action move to the bottom edge within reach of
  the thumb; rows get taller; one full-width button per screen.
