# Department Definitions (one file per department)

Departments that work unattended (`claude -p` runs driven by the daily plan) are defined here.
One YAML file tells you which agent, model and tools a department uses, and what it must satisfy
before its work counts as done.

- Read by `.company/scripts/run-department.sh` through `scripts/lib/dept-config.py`
- After editing, validate with `python3 .company/scripts/lib/dept-config.py --check` (needs PyYAML)
- Agents you call interactively from the Orchestrator are defined by the frontmatter of `.claude/agents/*.md`; they do not need a file here

## Fields

| Field | Meaning |
|---|---|
| `id` / `name` / `role` | Department id (same as the file name and the plan's `dept` column), display name, scope |
| `agent` | The brain. The body of `.claude/agents/<agent>.md` becomes the system prompt (`claude -p --agent`) |
| `model` / `effort` | `opus` / `sonnet` / `haiku`, and `low` to `max` |
| `max_minutes` | Upper limit of one run. Longer runs are stopped and recorded as failed (safety valve) |
| `tools` | Allowed tools (MCP tools as `mcp__<server>__*`). Anything not listed cannot be used |
| `deny` | Explicitly forbidden tools/commands, e.g. `Bash(git push --force:*)` |
| `rules` | Department-specific instructions (`rules/*.md`), appended to the prompt |
| `quality_gate` | Acceptance criteria. When the department marks a row done, a separate agent without the worker's context checks the real deliverable against the row's done-when condition and these items (`scripts/lib/quality-gate.sh`). A first failure sends the row back once with the reason; a second marks it failed |
| `escalate_to` | Where unclear decisions, external actions and spending go: `approval-queue` |

## Collaboration between departments

Write `(after: #3)` in a task of the daily plan and the row is not handed out until row #3 is done
(e.g. Engineering builds a page, then Marketing writes the announcement). If #3 ends failed or skipped,
the row is skipped too. See `steering/daily-plan.md`.
