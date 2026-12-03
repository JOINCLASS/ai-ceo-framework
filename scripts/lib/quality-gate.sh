#!/bin/bash
# Quality gate: a separate claude, without the worker's context, checks a plan row the worker marked "done".
# It receives only the plan row (task, done-when, result) and the department's quality_gate, never the
# worker's conversation, so the worker cannot pass its own work by self-assessment.
# A first reject sends the row back to "todo" with the reason; a second reject marks it "failed".
# If no verdict comes back (claude failed, last line is not a verdict), the row stays "done". The gate never blocks work.
# Usage: quality-gate.sh <dept> <plan row number> <quality gate items, one per line>
set -uo pipefail

LIB="$(cd "$(dirname "$0")" && pwd)"
source "$LIB/claude-run.sh"
dept="$1"; num="$2"; gate="$3"

row=$(python3 "$LIB/daily-plan.py" row "$num") || exit 0
IFS=$'\x1f' read -r state task done_when result <<< "$row"
[ "$state" = "done" ] || exit 0

# Read-only: files, git history and public pages. No edits, no push, no curl (it can POST).
verdict=$(CLAUDE_MODEL="${GATE_MODEL:-sonnet}" CLAUDE_TIMEOUT_MIN=15 claude_run "gate-$dept" --effort low \
  --allowedTools "Read,Grep,Glob,WebFetch,Bash(git log:*),Bash(git show:*),Bash(git diff:*),Bash(ls:*)" \
  --disallowedTools "Edit,Write,NotebookEdit,Bash(git push:*),Bash(git commit:*)" -p "
You are the quality gate. Another agent reported the task below as done. Check it against the actual
deliverables. Do not trust the worker's description: open the files, commits and public pages yourself.
Only read; change nothing. Use Read, Grep and Glob for files and WebFetch for public pages. In Bash you may
only run a single git log / git show / git diff / ls (no cd, pipes, sed or git -C).

Task: ${task}
Done when: ${done_when}
Worker's result: ${result}

Department quality gate (all must hold; items unrelated to this task count as met):
${gate}

Verdict:
- pass if the done-when condition is met and nothing violates the quality gate
- reject if the deliverable is missing, part of the done-when condition is unfinished, or a gate item is violated
- do not reject over matters of taste; only for problems that must be fixed
- start every line that names a problem that must be fixed with [MUST-FIX]

End with exactly one of these as the last line, and write nothing after it:
VERDICT: pass
VERDICT: reject: <what must be fixed, in one sentence>
" 2>/dev/null)

# Read the verdict from the last non-blank line only. Picking a verdict line from anywhere in the output
# would pass a reply that was cut off after an early "pass".
# A "pass" with a [MUST-FIX] line still in the output is a hollow pass: treat it as a reject with that reason.
must_fix=$(printf '%s\n' "$verdict" | grep -E '^[[:space:]]*([-*][[:space:]]*)?\[MUST-FIX\]' | head -1 \
  | sed -E 's/^[[:space:]]*([-*][[:space:]]*)?\[MUST-FIX\][[:space:]]*//')
verdict=$(printf '%s\n' "$verdict" | grep -v '^[[:space:]]*$' | tail -1 | tr -d '\r' | sed 's/[[:space:]]*$//')
[ "$verdict" = "VERDICT: pass" ] && [ -n "$must_fix" ] && verdict="VERDICT: reject: $must_fix"

case "$verdict" in
  "VERDICT: pass") python3 "$LIB/daily-plan.py" gate "$num" pass ;;
  "VERDICT: reject: "*) python3 "$LIB/daily-plan.py" gate "$num" reject "${verdict#VERDICT: reject: }" ;;
  *) verdict="no verdict (left as done)" ;;
esac
echo "$(date): quality gate #$num: $verdict"
python3 -c 'import json,sys,datetime as d; print(json.dumps({"ts": d.datetime.now().astimezone().isoformat(timespec="seconds"), "job": "gate-"+sys.argv[1], "state": "gate", "plan": sys.argv[2], "verdict": sys.argv[3]}))' \
  "$dept" "$num" "$verdict" >> "$_CLAUDE_RUN_LOGS/events.jsonl"
