# CI/CD pipelines: UX directions

Job: a platform team checks whether delivery is getting slower or flakier, which repo causes it,
and what is running right now. Period: Dec 2-8 (last 7 closed days) against the 7 days before.
Read-only dashboard, so no primary button. Style: Sentry mode.

## A. Trend, then culprit, then live (dashboard grid)

Scope bar (repos, period). Row 1: three big numbers (success rate, median duration, p90). Row 2:
runs per day, succeeded and failed as stacked columns, with "running now" and the runner queue
beside it. Row 3: repos table sorted worst first, with production delivery (deploys, change
failure rate, time to restore) beside it.
- Best at: answers the three questions in the order they are asked, all on one screen.
- Costs: the live part is a side widget, not the centre.

## B. Repo stream (Sentry issue stream for repos)

One table, one row per repo: three-line row (name, last run, flaky tests), success rate, median,
a 7-day failure sparkline. The numbers sit in a header band; running runs open in a side panel.
- Best at: "which repo is the problem", and it scales to 60 repos.
- Costs: the team-wide trend is only a header number; the per-day shape is lost.

## C. Live board first

Running runs as wide cards with their stage steps, the runner queue, then the 7-day trend and
repos folded below.
- Best at: on-call glance at what is running.
- Costs: the trend question, the main one, is below the fold.

## Picked: A

The brief asks trend first, then repo, then live; A answers them in that order on one screen.

## Data notes

- Daily runs (filled in): Dec 2-8: 312/22, 334/27, 298/26, 74/8, 61/5, 371/33, 396/38
  (runs/failed). Totals 1,846 runs, 159 failed = 91.4% success.
- The per-repo success rates in the brief add up to about 1,697 succeeded runs (91.9%), not 1,687
  (91.4%). Shown as given; flagged here, not "fixed".
- The mobile-ios p90 gap is placed on Dec 5-6 (filler). The team p90 is marked partial.
- "11m 20s" is written "11.3 min" (skill: three significant digits, never "m"); the exact value
  is in the tooltip.
