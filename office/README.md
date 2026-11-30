# Office Screen

A live 3D office that shows what each AI department is doing right now: idle, working, waiting for permission, done or error.
It is driven by Claude Code hooks and by the unattended runner's audit log. One Node file, no dependencies.

![Office screen](../docs/office.png)

## Start

```bash
node office/server.mjs          # http://localhost:4317 (badge turns LIVE)
node office/server.mjs --demo   # or DEMO=1: fake events, no Claude needed
```

Requires Node 18+. The page loads three.js from cdnjs.

| Variable | Default | Purpose |
|---|---|---|
| `PROJECT_DIR` | parent of `office/` | Project that holds `.company/` |
| `PORT` | `4317` | Port |
| `HOST` | `127.0.0.1` | Listen address (see Security) |
| `OFFICE_TOKEN` | random, saved to `office/.token` | Token for other devices |
| `DEMO` | unset | `1` = demo mode |

## Connect Claude Code (hooks)

Merge the `hooks` object from `claude-settings-hooks.json` into your project's `.claude/settings.json`
(append to existing hook arrays instead of replacing them). Claude Code then posts each event to `http://127.0.0.1:4317/hook`.
If the server is not running, the hooks time out after 2 seconds and Claude Code continues.

| Claude Code event | Office |
|---|---|
| `UserPromptSubmit` | Orchestrator -> working, shows the prompt |
| `PreToolUse` (Agent/Task) | Target department -> working; an envelope flies from desk to desk |
| `PostToolUse` | Line in the department's live log |
| `PermissionRequest` | Department -> waiting (raises a hand) |
| `SubagentStop` | Department -> done (back to idle after 15 s); a report flies back |
| `Stop` / `StopFailure` | done / error |

Agent names map to desks with `DEPT_RULES` in `server.mjs` (for example `cto-agent` -> Engineering, `biz-dev-agent` -> Sales,
`publisher-agent` -> Publishing). Agents that match nothing, such as `hr-agent` or `morning-digest-agent`, sit at the Orchestrator desk.
Names, colors and seats are in `DEPTS` at the top of the script in `index.html`.

## Unattended runs (`events.jsonl`)

The server tails `.company/scripts/logs/events.jsonl`, which `scripts/lib/claude-run.sh` and `scripts/lib/quality-gate.sh` append to
(see [`steering/daily-plan.md`](../steering/daily-plan.md)). No setup is needed:

- `{"job":"dev","state":"working"}` -> Engineering is working on its `doing` row from today's plan; `done` / `error` follow
- `{"job":"gate-dev","state":"gate","verdict":"VERDICT: pass"}` -> a check badge over the desk
- `"verdict":"VERDICT: reject: <reason>"` -> a send-back badge; the department waits with the reason

On start, recent lines fill the live log without changing desks.

## Today panel

**Today** shows today's plan (`.company/daily-plan/YYYY-MM-DD.md`) and the pending items in `.company/approval-queue.md`. It is read-only.

## Other tools

```bash
curl -X POST localhost:4317/event -H 'content-type: application/json' \
  -d '{"agent":"marketing","state":"working","task":"Draft the launch post"}'
curl localhost:4317/state
```

`state` is `idle / working / waiting / done / error`. `agent` is a desk id or an agent name.

## Security

- By default the server listens on `127.0.0.1` only. Nothing is reachable from other machines.
- `HOST=0.0.0.0` lets a phone or tablet on the same network watch. Requests from other machines must come from a private
  address (10.x, 172.16-31.x, 192.168.x) **and** carry the token. The page on the server machine shows an **Other device** button
  with the link (`?token=...`); the device remembers it.
- The office shows prompts, task names and file paths. Use `HOST=0.0.0.0` only on a network you trust, never on public Wi-Fi
  and never behind port forwarding. There is no TLS.
- `office/.token` is git-ignored. Delete it (or set `OFFICE_TOKEN`) to rotate the token.
