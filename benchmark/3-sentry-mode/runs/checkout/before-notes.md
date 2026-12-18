# Checkout service health: UX directions

Job: on-call engineer opens it during or after a page. Three questions, in this order:
is checkout healthy right now, what broke, since when. Read-only, so no primary action.
Period: last 24 hours, to 20:00 today.

## 1. Verdict, then one section per question (picked)
One sentence verdict on top, three numbers, then "What broke" (endpoint bars above the
issues table) and "Since when" (hourly error columns with the deploy marked, a log below).

```
Checkout service health                 Last 24 hours, to 20:00
[Degraded] Errors jumped at 14:00, 8 min after v2.41.0 shipped
 Error rate 0.42%   p95 812 ms [!eu-west-1]   Apdex 0.91
What broke
 POST /checkout        ████████████████ 3,412
 POST /payments/capt.  █████████        1,906
 ...
 Issue                          Events  Users  First seen  Status
 TypeError ... 'total'           2,980  1,204  today 13:55  New
Since when
 Errors per hour   ▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁│██████   v2.41.0 13:52 · ana
 13:52 ana deployed v2.41.0 / 13:55 TypeError first seen / ...
```
Best at: answers the three questions top to bottom in their order; chart above its rows.
Costs: a long scroll on a phone; "since when" is below the fold.

## 2. Incident log
The page is one log, oldest first: deploys, first-seen issues, the jump, the eu-west-1
gap, with the numbers inline. One small chart at the top.

```
20:00 yday ... flat, 20-40 errors/h
13:52 ana deployed v2.41.0
13:55 TypeError ... first seen          2,980 events
14:00 errors 20-40/h -> 600-700/h
14:02 DeadlockDetected first seen         266 events
18:00 eu-west-1 stops sending p95
```
Best at: "since when" and cause in one read. Costs: "healthy now" and per-endpoint
amounts become sentences instead of shapes; older issues (regressed, ongoing) have no slot.

## 3. Issue triage list with side panel
The issues table is the page; picking an issue opens a peek with its first seen, the
deploy before it and its hourly count. Numbers in a strip above.

```
[0.42%] [812 ms] [0.91]
| Issue            Events | Peek: TypeError ... 'total'      |
| > TypeError...    2,980 | First seen 13:55, 3 min after    |
|   PaymentProv...  1,640 | v2.41.0 · ana   ▁▁▁▁▁▁▁████      |
```
Best at: acting on one issue. Costs: one click before "since when"; the endpoint view
and the overall jump get no space; needs per-issue hourly data we do not have.

## Pick
Direction 1: it is the skill's dashboard pattern (three numbers, one chart per question in
the order asked, rows below) and it uses only the data we have.
