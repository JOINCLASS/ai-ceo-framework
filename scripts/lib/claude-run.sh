#!/bin/bash
# Shared wrapper for unattended `claude -p` runs.
#
# Usage:
#   source "$(dirname "$0")/lib/claude-run.sh"
#   RESULT=$(CLAUDE_MODEL=sonnet CLAUDE_TIMEOUT_MIN=60 claude_run dev --agent cto-agent -p "...")
#
# - Prints only the response text, so it can replace a plain `claude -p`.
# - CLAUDE_TIMEOUT_MIN stops a run that takes too long (exit code 124 is recorded as a failure).
# - Every start and finish is appended to .company/scripts/logs/events.jsonl (audit log).

_CLAUDE_RUN_LOGS="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/logs"
mkdir -p "$_CLAUDE_RUN_LOGS"

_claude_event() {
  printf '{"ts":"%s","job":"%s","state":"%s"}\n' "$(date '+%FT%T%z')" "$1" "$2" >> "$_CLAUDE_RUN_LOGS/events.jsonl"
}

claude_run() {
  local label="$1"; shift
  _claude_event "$label" working
  # macOS has no `timeout` unless coreutils is installed (then it may be `gtimeout`); without it, no limit
  local limit=() timeout_cmd
  timeout_cmd=$(command -v timeout || command -v gtimeout)
  [ -n "${CLAUDE_TIMEOUT_MIN:-}" ] && [ -n "$timeout_cmd" ] && limit=("$timeout_cmd" "${CLAUDE_TIMEOUT_MIN}m")
  ${limit[@]+"${limit[@]}"} claude --no-session-persistence \
    ${CLAUDE_MODEL:+--model "$CLAUDE_MODEL"} \
    "$@" 2>>"$_CLAUDE_RUN_LOGS/claude-run.err"
  local rc=$?
  [ "$rc" -ne 0 ] && echo "$(date '+%F %T') [$label] rc=$rc" >> "$_CLAUDE_RUN_LOGS/claude-run.err"
  _claude_event "$label" "$([ "$rc" -eq 0 ] && echo done || echo error)"
  return $rc
}
