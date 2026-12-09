# Checkout service health: UX directions

Job: an on-call engineer opens the page and must answer, in this order, "is checkout healthy right
now?", "what broke?" and "since when?". Period: last 24 hours, now 20:00. Read-only, so no primary
action. Style: Sentry mode (Scraps 0.9.0).

## A. Verdict, then evidence (dashboard)

One sentence at the top states the answer from the data ("errors rose at 14:00, 8 min after
v2.41.0, still high"). Then three stats (error rate, p95, throughput) with their change, then the
two "what broke" widgets side by side (top issues, errors by endpoint), then "since when": errors
per hour with the deploy marked under the axis, next to the deploy list. Latency per hour, with the
eu-west-1 gap drawn as a gap, and Apdex / crash-free sessions close the page.

```
[checkout v] [All envs v] [24h v]                          Data to 20:00
! Errors rose from ~30 to ~650/hr at 14:00, 8 min after v2.41.0. Still high.
[Error rate 0.42% +133%] [p95 812ms +26.9% !eu-west-1] [Throughput 1.28K/min]
[Top issues: title | status | events | users | first seen ] [Errors by endpoint ▇▇▇▅▁ ]
[Errors per hour  ▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁███████  ^v2.41.0      ] [Deploys v2.41.0, v2.40.3]
[p95 per hour ‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾/‾‾‾‾‾ ┆gap┆                    ] [Apdex 0.91 | Crash-free 99.6%]
```

Best at: all three answers above the fold, in the order asked. Costs: five numbers compete; two of
them have to step down into a smaller widget.

## B. Incident timeline

One shared 24-hour axis down the whole page: error bars, p95 line, deploy marks, issue first-seen
marks and the eu-west-1 gap stacked as tracks, numbers in a strip above.

Best at: "since when" and cause-and-effect. Costs: "what broke" becomes marks on a track; the
issue and endpoint numbers lose their rows, so acting on them needs another page.

## C. Issue stream first

Sentry's issue list scoped to checkout, sorted by events, with a stats header and a small error
chart above it.

Best at: "what broke" and acting on it. Costs: "is it healthy" and "since when" shrink to a header,
and endpoints and deploys fall out.

## Pick

A: it answers the three questions in the order the on-call engineer asks them, on one screen,
and keeps the rows they act on next to the charts.
