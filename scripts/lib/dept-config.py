#!/usr/bin/env python3
"""Read a department definition (.company/org/<dept>.yaml) and print its launch settings as shell variables.

Usage:
  dept-config.py <dept>     print assignments for eval (DEPT_AGENT, DEPT_MODEL, ...)
  dept-config.py --check    validate every department definition

Requires PyYAML (pip install pyyaml).
"""
import shlex
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[3]
ORG = ROOT / ".company/org"
REQUIRED = ("id", "name", "role", "agent", "model", "effort", "max_minutes", "tools", "quality_gate")
MODELS = ("opus", "sonnet", "haiku")
EFFORTS = ("low", "medium", "high", "xhigh", "max")


def load(dept):
    path = ORG / f"{dept}.yaml"
    if not path.exists():
        raise SystemExit(f"no department definition: {path}")
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def problems(dept, conf):
    found = [f"{dept}: missing {key}" for key in REQUIRED if not conf.get(key)]
    if conf.get("id") != dept:
        found.append(f"{dept}: id does not match the file name ({conf.get('id')})")
    if not (ROOT / ".claude/agents" / f"{conf.get('agent')}.md").exists():
        found.append(f"{dept}: agent file .claude/agents/{conf.get('agent')}.md does not exist")
    if conf.get("model") not in MODELS:
        found.append(f"{dept}: model must be one of {MODELS}")
    if conf.get("effort") not in EFFORTS:
        found.append(f"{dept}: effort must be one of {EFFORTS}")
    if conf.get("rules") and not (ORG / conf["rules"]).exists():
        found.append(f"{dept}: rules file {conf['rules']} does not exist")
    return found


def settings(conf):
    rules = (ORG / conf["rules"]).read_text(encoding="utf-8").strip() if conf.get("rules") else ""
    return {
        "DEPT_NAME": conf["name"],
        "DEPT_AGENT": conf["agent"],
        "DEPT_MODEL": conf["model"],
        "DEPT_EFFORT": conf["effort"],
        "DEPT_MAX_MINUTES": str(conf["max_minutes"]),
        "DEPT_TOOLS": ",".join(conf["tools"]),
        "DEPT_DENY": ",".join(conf.get("deny", [])),
        "DEPT_RULES": rules,
        "DEPT_GATE": "\n".join(f"- {item}" for item in conf["quality_gate"]),
    }


def main(args):
    if args[:1] == ["--check"]:
        depts = sorted(p.stem for p in ORG.glob("*.yaml"))
        found = [msg for dept in depts for msg in problems(dept, load(dept))]
        print("\n".join(found) or f"{len(depts)} department definitions OK ({' '.join(depts)})")
        return 1 if found else 0
    if not args:
        print(__doc__, file=sys.stderr)
        return 2
    conf = load(args[0])
    found = problems(args[0], conf)
    if found:
        print("\n".join(found), file=sys.stderr)
        return 1
    for key, value in settings(conf).items():
        print(f"{key}={shlex.quote(value)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
