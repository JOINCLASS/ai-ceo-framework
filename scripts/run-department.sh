#!/bin/bash
# Hand one task from today's plan (.company/daily-plan/YYYY-MM-DD.md) to a department and let it work unattended.
# Usage: .company/scripts/run-department.sh <dept>     (dept = a file name in .company/org/, e.g. dev)
# Run it from cron/launchd every few minutes per department; it does nothing when the department has no task.
# Rules: .company/steering/daily-plan.md
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
source "$SCRIPT_DIR/lib/claude-run.sh"

dept="${1:-}"
[ -f "$PROJECT_ROOT/.company/org/$dept.yaml" ] || { echo "usage: $0 <dept in .company/org/>" >&2; exit 2; }

log="$_CLAUDE_RUN_LOGS/dept-$dept.log"
conf=$(python3 "$SCRIPT_DIR/lib/dept-config.py" "$dept") || { echo "$(date): cannot read the definition of $dept" >> "$log"; exit 1; }
eval "$conf"

# Never run the same department twice at once
lock="${TMPDIR:-/tmp}/ai-ceo-dept-$dept.lock"
mkdir "$lock" 2>/dev/null || exit 0
trap 'rmdir "$lock"' EXIT

item=$(python3 "$SCRIPT_DIR/lib/daily-plan.py" next "$dept") || exit 0
num=${item%%$'\t'*}
task=${item#*$'\t'}
plan=$(python3 "$SCRIPT_DIR/lib/daily-plan.py" path)

echo "$(date): === plan #$num ($dept) start: $task ===" >> "$log"
cd "$PROJECT_ROOT"
deny=()
[ -n "$DEPT_DENY" ] && deny=(--disallowedTools "$DEPT_DENY")
result=$(CLAUDE_MODEL="$DEPT_MODEL" CLAUDE_TIMEOUT_MIN="$DEPT_MAX_MINUTES" claude_run "$dept" \
  --agent "$DEPT_AGENT" --effort "$DEPT_EFFORT" \
  --allowedTools "$DEPT_TOOLS" ${deny[@]+"${deny[@]}"} -p "
Work on row #${num} (${DEPT_NAME}) of today's plan ${plan} until its done-when condition is met.
Task: ${task}
Follow .company/steering/permissions.md: anything external (sending, posting, deploying, spending) goes to
.company/approval-queue.md as a draft instead of being executed.
If the task turns out not to be worth doing or a prerequisite is missing, do not force it: mark it skipped with the reason.
When finished, set the state of row #${num} to done / awaiting-approval / skipped / failed and write one line
in its result column (the path of the deliverable). Do not touch other rows or work outside the plan.
${DEPT_RULES}
End with one line: \"plan #${num}: <what you did> (state)\".
" | tail -15)
echo "$(date): result: $result" >> "$log"

# A row left "doing" becomes "failed" (no retry the same day)
python3 "$SCRIPT_DIR/lib/daily-plan.py" finish "$num"
# A row marked "done" is checked by a separate agent against the done-when condition and the department's gate
"$SCRIPT_DIR/lib/quality-gate.sh" "$dept" "$num" "$DEPT_GATE" >> "$log" 2>&1
echo "$(date): === plan #$num ($dept) end ===" >> "$log"
