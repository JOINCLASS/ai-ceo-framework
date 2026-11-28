# Daily Plan (all departments)

Unattended departments work from one plan per day instead of looking for work on their own.
Waking every department every few minutes to "find something useful" burns usage on checks and
bookkeeping; a plan keeps each run on work that moves revenue, promotion or the product.

## The day

1. **Morning: plan.** The Orchestrator (or a planning agent) writes `.company/daily-plan/YYYY-MM-DD.md` once
2. **Daytime: work.** `scripts/run-department.sh <dept>` (run by cron/launchd) hands each department its first runnable `todo` row. Work outside the plan is not done
3. **Evening: review.** Check each row's result and measure earlier work whose "measure on" date has come. Feed what worked, and what did not, into tomorrow's plan

## Writing the plan

- 0-3 rows per department. A department with nothing valuable to do gets 0 rows
- One row = something one run (up to `max_minutes`) can finish: build, fix, ship or put in the approval queue. Not "check" or "record" alone
- Only what the department's tools can do. No rows waiting on approval or on a later date
- **Collaboration:** a row that uses another row's output says so: `(after: #3)` or `(after: #3, #5)`. It waits until those rows are done and is skipped if one of them fails. Example: dev "Add a case-study section to the LP" -> marketing "Write the announcement (after: #1)"
- **Write done-when as acceptance criteria.** A separate agent checks every row marked done against its done-when condition and the department's `quality_gate` (`.company/org/<dept>.yaml`). Write "create X and save it to Y" or "Z is visible on the page", not "check X"
- New products, new channels and anything that costs money go to the approval queue with one recommendation instead

## Format

```
# Daily plan 2026-11-28

Goal today: <1-2 lines>

| # | dept | state | task | impact | done when | measure on | result |
|---|---|---|---|---|---|---|---|
| 1 | dev | todo | Add a case-study section to the LP | revenue | section live at /cases | 12/05 | |
| 2 | marketing | todo | Write the announcement (after: #1) | promotion | draft in approval queue | 12/05 | |
```

- `dept` is a file name in `.company/org/` (e.g. `dev`, `sales`)
- States: `todo / doing / done / awaiting-approval / skipped / failed`. The worker sets its own row's state and writes one line (the deliverable's path) in `result`
- A row left `doing` when the run ends becomes `failed`; it is not retried the same day
- A row rejected by the quality gate goes back to `todo` with `rejected once: <reason>` in `result`; the worker fixes it and marks it done again. A second rejection makes it `failed`. A passed row gets `(quality gate passed)`
- Every run and every gate verdict is appended to `.company/scripts/logs/events.jsonl`
