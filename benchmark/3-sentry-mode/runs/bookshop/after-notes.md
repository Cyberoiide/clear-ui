# Bookshop sales: UX directions (clear-ui, Sentry mode)

Job: the shop owner opens this every morning. Two questions, in this order of urgency:
what must I do today, and how is the week going against the week before.
Scope: last 7 closed days (Dec 2-8) vs. the 7 days before (Nov 25-Dec 1). Today is not in the
week's numbers, so a half-day never reads as a drop. Read-only page: no filled button.

## A. To-do first, then the week (picked)

```
| Bookshop sales                                              [moon] |
| [cal] Last 7 days: Dec 2-8, compared with Nov 25-Dec 1             |
|--------------------------------------------------------------------|
| Needs action today                                                 |
|  12 Orders to ship   3 Failed payments  7 Unpaid orders  4 Out of  |
|     today >             >                  >             stock >   |
|                                                   Piranesi, Circe..|
|--------------------------------------------------------------------|
| Sales, last 7 days                                                 |
|  Revenue €48.2K +7.39%   Orders 1.31K +5.81%   Conversion 2.8% -0.3|
|  Average order €36.76 | Refunds €1.14K | Newsletter signups — (no  |
|  data: tracking was broken)                                        |
|--------------------------------------------------------------------|
| Daily revenue          [■ last 7 days €48.2K] [-- before €44.9K]   |
|  ▆ ▇ ▇ █ █ ▆ ▇  (dotted line = same weekday last week)             |
|  Tue Wed Thu Fri Sat Sun Mon                                       |
|--------------------------------------------------------------------|
| Sales by category         | Top 5 books                            |
| Fiction     ████████ 38%  | The Salt Path            142   €1,846  |
| Non-fiction ████▌    22%  | Tomorrow, and ...        118   €1,652  |
| ...                       | ...                  View all books    |
```

Best at: the four things to act on are the first thing seen, each one click from its list.
Costs: the week's revenue sits one block lower on a phone.

## B. The week first, to-dos in a side column

Stats and the daily chart fill a wide left column; "Needs action today" is a 325px side panel on
the right (Sentry's issue-detail layout), dropping under the content below 1152px.
Best at: one screenful on desktop, week and to-dos side by side.
Costs: on a phone and a laptop the to-dos fall below the charts, so the urgent part comes last.

## C. Two tabs: Today and This week

"Today" holds only the four to-dos; "This week" holds the stats, chart, categories and books.
Best at: each tab is short and focused.
Costs: the morning check takes two views and a click; the week is hidden behind a tab.

## Pick

A: the to-dos are the only part that asks for action, so they come first at every width, and the
week still follows on the same page with no click.

Style: Sentry mode (Scraps 0.9.0 + @sentry/icons 0.1.0 from the CDN, override block from starter.html).
