# Benchmark 3: three dashboards, before and after Sentry mode

Third run, on 9 December 2026. Each of three dashboard briefs was built twice:

- **Before:** `clear-ui` 1.6.1, the default black-and-white style.
- **After:** `clear-ui` 1.7.0 in Sentry mode ("build it like Sentry"), with Sentry's real Scraps
  components from npm (`@sentry/scraps` 0.9.0, `@sentry/icons` 0.1.0), loaded from a CDN.

Every page was built by its own agent following one skill version, with the same brief and the
same data. The UX step normally waits for the user to pick a wireframe; here each agent wrote two
or three directions in its notes file and picked one itself.

Read it as an illustration, not a ranking: one run per brief, set up by the author of `clear-ui`.

## The briefs

| Project | Who uses it | Questions it answers |
|---|---|---|
| Checkout service health | On-call engineers of an online shop | Is checkout healthy now, what broke, since when |
| Bookshop sales | The owner of a small online bookshop | How the week is going, what needs action today |
| CI/CD pipelines | A platform team | Is delivery slower or flakier, which repo, what is running |

Each brief has one value with no data (an agent outage, broken tracking, a metrics exporter that
was down), to see how each version shows missing data.

## Checkout service health

| Before (1.6.1) | After (1.7.0, Sentry mode) |
|---|---|
| ![](shots/checkout-before.png) | ![](shots/checkout-after.png) |

## Bookshop sales

| Before (1.6.1) | After (1.7.0, Sentry mode) |
|---|---|
| ![](shots/bookshop-before.png) | ![](shots/bookshop-after.png) |

## CI/CD pipelines

| Before (1.6.1) | After (1.7.0, Sentry mode) |
|---|---|
| ![](shots/cicd-before.png) | ![](shots/cicd-after.png) |

Phone screenshots (390 × 844) are in [`shots/`](shots/), as `<project>-before-phone.png` and
`<project>-after-phone.png`. Dark mode for the after pages is in `<project>-after-dark.png`.

The pages and the agents' notes are in [`runs/`](runs/). The after pages need a network
connection, since they load React and Scraps from esm.sh and jsDelivr.

## What changed

- **Missing data.** The 1.6.1 pages each invented their own badge ("Incomplete", "No data"). All
  three Sentry-mode pages use one pattern: a warning icon with a sentence that says what is missing
  and why, a muted "—" where a value is missing, and a hatched gap where a chart has no data.
- **One widget card.** Every block sits in the same card on a 6-column grid, and each card
  reflows by its own width.
- **Numbers.** Changes are signed and coloured by whether they are good, and terms such as p95,
  Apdex and change failure rate carry a definition tooltip.
- **The Sentry look.** Tactile buttons and selectors from the real Scraps components. The checkout
  and CI/CD pages also take Sentry's shell: a rail with boxed icons and a scope bar for project,
  environment and period. The bookshop page has one fixed period and no app around it, so it
  keeps only a top bar.

## What the first run found, fixed before 1.7.0

The first Sentry-mode run exposed six problems in the skill. They were fixed, and the three after
pages were rebuilt with the fixed skill:

1. Elapsed times were rounded ("11.3 min"). They are now written as a clock reads them: "11m 20s".
2. "Three significant digits" hid exact values in headline stats ("€48.2K", "99.6%"). Headline
   stats that fit are now written in full ("€48,230", "99.62%").
3. The grid docs lacked `Container`'s `column`, `row` and `area` props, and fixed 120px rows
   clipped widgets. Rows are now `minmax(120px, auto)`, and widgets span columns with `column`.
4. Sentry mode had no chart guidance. It now names the `--scraps-dataviz-*` variables to use.
5. Sentry's "Add widget" filled button conflicted with "a read-only dashboard has no filled
   button". It now appears only on a dashboard the user edits.
6. The docs said standalone links have no underline, but 0.9.0 `Link` draws one. The rule now
   keeps the underline.

## Not checked

200% text size, Increase Contrast and forced colours were not tested on these pages. The
per-repo success rates in the CI/CD brief add up to about 91.9%, not the 91.4% total; that is an
error in the brief, not in either skill.
