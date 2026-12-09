# CI/CD pipelines: UX directions

Job: a platform team opens this a few times a day to answer three questions, in this order:
is delivery getting slower or flakier, which repo is the problem, what is running right now.
Read-only screen, so no primary button. Period: 2 to 8 Dec (7 closed days), compared with
25 Nov to 1 Dec. Today is not in the trend; it only appears under "Running now".

## A. Three questions, one page (recommended)

Numbers, then the daily chart with the live runs beside it, then the repo table.

```
+--------+---------------------------------------------------------+
|Platform| Pipelines                                               |
|>Pipelin| Last 7 days: 2-8 Dec, compared with 25 Nov-1 Dec        |
| Deploys| Success rate     Median duration     Production deploys |
| Runners| 91.4%            11m 20s             38                 |
| Flaky  | was 94.0%        was 9m 50s          CFR 7.9% MTTR 42m  |
|        |                  p90 24m (incomplete: mobile-ios 5-6 Dec)|
|        | Runs per day                  | Running now             |
|        |  .  .  .        .  .           | web-app #8812  6m in    |
|        |  #  #  #        #  #  <- ink   | [x][x][>][ ][ ] test    |
|        |  #  #  #  .  .  #  #  = failed | mobile-ios #2207 11m in |
|        | W2 T3 F4 S5 S6 M7 T8           | payments #3390  9m in   |
|        | ok 279 290 ...  fail 19 22 ... | 4 jobs waiting, 2m 10s  |
|        | Repositories (lowest success first)                     |
|        | mobile-ios   Running  214  86.0%  22m 10s  6 flaky      |
|        | web-app      Failed   612  88.2%  14m 05s  9 flaky      |
|        | ...                                                     |
+--------+---------------------------------------------------------+
```
Best at: answers the three questions top to bottom with no clicks; trend and live state
visible together on desktop. Costs: long scroll on a phone; live runs sit below the chart there.

## B. Live board first

"Running now" and the runner queue as the top band, then one table of repos with the
7-day numbers as columns; the daily chart opens from the table header.
```
| Running now: web-app #8812 [x][x][>][ ][ ]  mobile-ios ...  queue 4 |
| Repo        Last   Runs  Success  Median  Flaky  (7-day totals row) |
```
Best at: an on-call glance at what is stuck. Costs: "is it getting worse" is hidden one
click away, and that is the first question the brief asks.

## C. Repo cards with their own trend

One card per repo (6), each with its success rate, median, a mini daily chart and its live
run; the org totals as a header line.
```
| web-app  88.2%  14m 05s  9 flaky | api-gateway 95.5% ... | payments ... |
| [mini columns]  #8812 test 3/5   | [mini columns]        | ...          |
```
Best at: comparing repos side by side. Costs: we have no per-repo daily data (would be
invented), six charts to read instead of one, and cards with actions per repo creep in.

## Pick

A: it follows the order of the team's questions, uses only the data we have, and draws the
one series that has a shape over time (daily runs) while keeping the six repos as sortable rows.
