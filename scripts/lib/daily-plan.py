#!/usr/bin/env python3
"""Read and update today's plan (.company/daily-plan/YYYY-MM-DD.md).

Plan rows: | # | dept | state | task | impact | done when | measure on | result |
States: todo / doing / done / awaiting-approval / skipped / failed

Usage:
  daily-plan.py path              path of today's plan
  daily-plan.py has <dept>        exit 0 if the department has a runnable "todo" row
  daily-plan.py next <dept>       mark the first runnable "todo" row "doing" and print "<num><TAB><task>" (exit 1 if none)
  daily-plan.py finish <num>      if the row is still "doing", mark it "failed" (the agent ended without writing a state)
  daily-plan.py row <num>         print "state, task, done when, result" separated by \\x1f (for the quality gate)
  daily-plan.py gate <num> pass|reject <reason>
                                  record the quality gate verdict. The first reject sends the row back to "todo"
                                  with the reason; a second reject marks it "failed"

Collaboration between departments: write "(after: #3)" or "(after: #3, #5)" in a task and the row is not
handed out until those rows are "done". If one of them ends "failed" or "skipped", this row is "skipped" too.
"""
import datetime as dt
import os
import re
import sys
from pathlib import Path

REJECTED = "rejected once"
PREREQ = re.compile(r"after:\s*((?:#\d+[\s,]*)+)", re.IGNORECASE)
PLAN_DIR = Path(__file__).resolve().parents[2] / "daily-plan"


def plan_path():
    """Today's plan. DAILY_PLAN_FILE overrides it (for dry runs and tests)."""
    override = os.environ.get("DAILY_PLAN_FILE")
    return Path(override) if override else PLAN_DIR / f"{dt.date.today():%Y-%m-%d}.md"


def rows(lines):
    """Yield (line index, cells) for every table row whose first cell is a number."""
    for i, line in enumerate(lines):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if line.startswith("|") and len(cells) >= 4 and cells[0].isdigit():
            yield i, cells + [""] * (8 - len(cells))


def write_row(lines, i, cells, state=None, result=None):
    if state is not None:
        cells[2] = state
    if result is not None:
        cells[7] = result
    lines[i] = "| " + " | ".join(cells) + " |"


def prerequisites(task):
    match = PREREQ.search(task)
    return re.findall(r"#(\d+)", match.group(1)) if match else []


def blocked(task, states):
    """Return (wait, skip_reason) for a task whose prerequisites are not all done."""
    for num in prerequisites(task):
        state = states.get(num)
        if state in ("failed", "skipped"):
            return True, f"skipped: prerequisite #{num} is {state}"
        if state != "done":
            return True, ""
    return False, ""


def pick(lines, dept, take):
    """Find the first runnable todo row of the department. Rows with a failed prerequisite become skipped."""
    states = {cells[0]: cells[2] for _, cells in rows(lines)}
    for i, cells in rows(lines):
        if cells[1] != dept or cells[2] != "todo":
            continue
        wait, skip_reason = blocked(cells[3], states)
        if skip_reason:
            write_row(lines, i, cells, "skipped", skip_reason)
            continue
        if wait:
            continue
        if take:
            write_row(lines, i, cells, "doing")
        return cells
    return None


def gate(lines, num, verdict, reason):
    for i, cells in rows(lines):
        if cells[0] != num or cells[2] != "done":
            continue
        result = cells[7]
        if verdict == "pass":
            write_row(lines, i, cells, result=f"{result} (quality gate passed)")
        elif REJECTED in result:
            write_row(lines, i, cells, "failed", f"{result} -> rejected again: {reason}")
        else:
            write_row(lines, i, cells, "todo", f"{REJECTED}: {reason} / previous result: {result}")
        return True
    return False


def main():
    cmd, *args = sys.argv[1:] or ["path"]
    path = plan_path()
    if cmd == "path":
        print(path)
        return 0
    if not path.exists():
        return 1
    lines = path.read_text(encoding="utf-8").splitlines()
    before = list(lines)
    code = 1

    if cmd in ("has", "next"):
        cells = pick(lines, args[0], take=cmd == "next")
        if cells:
            code = 0
            if cmd == "next":
                note = f" ({cells[7]}. Fix this before marking the row done.)" if REJECTED in cells[7] else ""
                print(f"{cells[0]}\t{cells[3]}{note}")
    elif cmd == "row":
        for _, cells in rows(lines):
            if cells[0] == args[0]:
                print("\x1f".join([cells[2], cells[3], cells[5], cells[7]]))
                code = 0
    elif cmd == "gate":
        reason = " ".join(args[2:]).replace("|", "/")
        code = 0 if gate(lines, args[0], args[1], reason) else 1
    elif cmd == "finish":
        for i, cells in rows(lines):
            if cells[0] == args[0] and cells[2] == "doing":
                write_row(lines, i, cells, "failed")
        code = 0
    else:
        print(__doc__, file=sys.stderr)
        return 2

    if lines != before:
        path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return code


if __name__ == "__main__":
    sys.exit(main())
