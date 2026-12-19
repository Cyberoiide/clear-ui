---
name: clear-ui
description: >-
  UX-first design for clean, black-and-white product UI in the spirit of Linear, ChatGPT, Mistral
  and Alan. Works in two parts: first propose a few UX directions as wireframes in the chat and get
  the user's choice, then build the UI with a fixed token system (ink on white, hairline borders,
  one filled button per screen, colour only for status and chart categories). Use this whenever the user asks to design,
  build, redesign, restyle or review any interface: a web app, dashboard, admin panel, landing page,
  form, settings page, onboarding flow, chat interface, mobile screen, context menu or single component. Also use
  it when they say "clean", "simple", "minimal", "like Linear", "black and white", "not AI slop",
  "make this look better" or "the user gets lost", and when a frontend task has no stated visual
  direction.
---

# clear-ui

A way of designing interfaces where the user always knows where they are and what to do next, and
nothing on screen is there for decoration. White page, near-black ink, hairline borders, one filled
button per screen, colour only to report status or tell chart categories apart.

The work has two parts, in this order:

1. **UX:** decide the structure with the user, using wireframes shown in the chat.
2. **UI:** apply the visual system to the structure they chose.

The order matters because a clean look cannot rescue a confusing structure, and structure is cheap
to change as a wireframe and expensive to change as styled code. Showing options also lets the user
react to something concrete instead of describing what they want in the abstract.

## Part 1: UX

Read `references/ux.md` before starting. In short:

1. **Understand the job.** Who uses the screen, the one thing it is for, what they need to see
   first, the primary action, and the real content. Read existing code or screens first. Where
   something is unknown, propose an answer and label it as an assumption; ask only if the answer
   would change the structure.
2. **Take inventory and cut.** List what could be shown and done; keep what the job needs, move the
   rest one click away or drop it.
3. **Show two or three directions in the chat.** They differ in structure (navigation, what comes
   first, number of steps, list or table or cards, page or panel), not in styling. Each has a
   descriptive name, a one-sentence idea, a grayscale wireframe with real labels, what it is best
   at and what it costs. Say which one you recommend and why.
   - If the environment can render HTML inline for the user (an HTML preview or render tool, an
     artifact), build the wireframes from `assets/wireframe.html`.
   - Otherwise draw them as ASCII in a code block.
4. **Stop and let the user choose.** Do not write UI code or pick visual details before they answer.
   When they do, restate the agreed structure in three to five lines.

The directions should already follow the rules in `references/ux.md` section 6, which come from
how the four reference products behave. The ones that shape structure most:

- **The user can always tell where they are:** selected navigation, breadcrumb, title and URL agree.
- **The main task comes first:** usable before any signup or choice, from one entry point.
- **One primary action per screen;** at most two actions per card; rows carry facts, not buttons.
- **Ask less:** one question per screen in guided flows, pre-filled defaults, creation with one
  field, "not now" as a real answer.
- **Every action answers back:** the change itself is the feedback, undo instead of confirmation
  where possible, and typed text is never lost.
- **Outcome first, in the user's words:** the result, then a breakdown that adds up.
- **Data in its shape:** things with a start and an end go on a timeline, amounts per category
  become sorted bars, stages become a funnel, and one to three numbers stay numbers. A chart has to
  answer a question the rows cannot; the rows stay below it for acting. Draw the chart in the
  wireframe.
- **Generated content in fixed blocks:** when a model writes what a panel says, it returns data
  and the app draws it with its own components, one block per question, with facts the app read
  itself marked apart from facts the model reports. See "Generated panel" in `references/ux.md`
  section 8.

Skip Part 1 only when the user asks to go straight to the UI, or when the task changes the look of
an existing screen without changing its structure. Say that you are skipping it.

**Before and after, for every change to an existing screen.** Even a one-line CSS fix ("fix that,
it's ugly") gets this before any code is edited, and skipping Part 1 does not skip it:

1. **Before:** the screen as it is now. Use the user's screenshot or a capture of the running app.
   A mock that does not reproduce the problem is not a before.
2. **After:** the minimal fix, rendered with the project's real tokens and font.
3. **Two or three better proposals:** other UX or UI answers to the same problem (another control,
   another structure, another layout), each with a name, one line on what it is best at and what it
   costs. Reuse the project's own components first. Say which one you recommend and why.
4. Show all of them side by side, inline (HTML render or artifact; ASCII when nothing renders), and
   stop until the user picks. Never describe a visual change in words only: the user needs to see it.
5. A picked wireframe is not the final pick. Build two or three variants of that direction in the
   real app, screenshot each, show them side by side and wait for a second pick before committing,
   pushing or opening a pull request.

Why: a user asked for a quick fix to wrapping tabs, got a CSS change and a text summary, and could
not see what changed or whether something better existed.

For right-click or row action menus, read [Context menus](references/context-menus.md). Decide
what the menu acts on, how users open it, and which actions need a submenu before styling it.

For music libraries, sample browsers and audio players, use **Music library** in
[UX §8](references/ux.md#8-patterns-to-reach-for) instead of the usual button-free rows. Show
what keeps playing while the user browses. For waveforms and floating players see **Audio player**
in [UI §9](references/ui.md#9-other-components).

## Part 2: UI

Read `references/ui.md` before writing code. It holds every value: colour, type, spacing, radius,
buttons, form controls, components, motion, dark mode, and the list of things that make a screen
look generated. The rules that shape everything else:

- **Ink on white.** Text and the primary button are `#0d0d0d` on a `#ffffff` page. Hierarchy comes
  from three text greys, size and weight (400, 500, 600 only).
- **One filled button per screen.** It is ink-coloured and labelled with what it does. Other actions
  are outlined, soft or ghost.
- **Colour means status.** Green, amber, red and blue appear only for success, warning, error and
  information. No accent colour by default; a brand colour is limited to the logo and small state
  signals.
- **Charts are grey with one ink mark.** Five pale tints exist only to tell categories apart inside
  a chart, and a category keeps its tint in the rows below it. Every mark has its name and value in
  text.
- **Borders on the page, shadows above it.** Static surfaces get a 1px border at 8 to 16% ink and no
  shadow. Menus, dialogs and toasts get a shadow and no border.
- **Fixed, generous sizes.** Buttons and inputs are 28, 32, 40, 48 or 56 high with radius about a
  third of the height: rounded rectangles, not pills. On touch screens every target is at least 44.
  Spacing is on a 4px grid (2, 6 and 10 only inside one control).
- **Type is small and plain.** Inter or the system font, 14px base, sentence case everywhere,
  tracking that tightens only on large sizes. Sizes are in rem and controls have minimum heights,
  so the whole screen grows with the reader's text size instead of clipping.
- **Every state can be seen.** The keyboard-active menu row is filled with ink; empty checkboxes
  and switches have a 3:1 outline; Increase Contrast and forced colours each get an answer in
  `tokens.css`.
- **Motion answers the user.** Hover appears at once and fades over 150ms; nothing animates on load
  or scroll.
- **One component per job, reused everywhere.** Every dropdown, picker, switcher and row menu opens
  the same menu; every floating surface uses the same popover. A second look for the same job is a
  bug, even when each one looks fine alone.
- **One thing of its own.** Each product gets one element that belongs to it (its own typeface, its
  brand colour in state signals, or its real content shown large), so two products built with this
  system do not look the same.

Start from the bundled files instead of rewriting them:

- `assets/tokens.css`: all tokens as CSS variables for light and dark, plus reference classes for
  buttons, fields, cards, menus, dialogs, badges, tabs, tables, the app shell and the conversation
  layout. Copy it into the project, or map its variables onto the project's Tailwind or shadcn/ui
  theme as described in `references/ui.md` section 13.
- `assets/components.html`: every component on one page. Open it to see the intended result, and
  copy markup from it.

In a project that already has a design system, keep its components and apply these rules through
its tokens.

**Reuse before you build.** Before writing any control, search the project for one that already does
the job: grep for `menu`, `popover`, `role="menu"`, `dialog`, the class names in `tokens.css`. If
one exists, use it. If it carries a one-use name (`.ws-menu`, `positionWorkspaceMenu`), rename it to
a general one and use it in both places; do not copy it, and do not reach for a different primitive
such as a native `<select>`. Judge the open state too: a styled `<select>` looks right closed, but
the browser draws its open list. See `references/ui.md` section 9, "One component per job".

Write the interface's words with the same care as its layout: name things as the user would, make
button labels say what happens, keep one name per thing through a flow, and make errors and empty
states say what to do next.

## Finish

Take a screenshot of the result when the environment allows it: at desktop and phone width, in both
themes, once with the text size at 200% and once with increased contrast. Then go through the
checklist in `references/ui.md` section 15. Fix what fails, then
remove one more thing that is not earning its place. Tell the user what was built and anything left
unverified.

## Reference files

| File | Read it when |
|---|---|
| `references/ux.md` | Starting any task: the UX method, wireframe rules, the rules that keep users oriented, common patterns |
| `references/ui.md` | Building or reviewing the UI: all tokens and component specifications |
| `references/context-menus.md` | Designing, implementing or reviewing right-click, row action or cascading menus |
| `references/sources.md` | The user asks why a rule exists, or a rule needs adapting: what each product contributed to the UX and to the UI |
| `references/research/ux/*.md` | A detail of how Linear, ChatGPT, Mistral or Alan structure a flow or word a state is needed |
| `references/research/ui/*.md` | A visual detail from one of them is needed that the summary lacks |
