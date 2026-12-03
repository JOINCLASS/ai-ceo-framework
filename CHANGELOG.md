# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.1.0] - 2026-12-03

### Added
- **Unattended departments (optional).** `org/*.yaml` defines each department's agent, model, effort,
  allowed/denied tools, a per-run time limit and acceptance criteria. `scripts/run-department.sh <dept>`
  hands the department its next task from today's plan (`steering/daily-plan.md`)
- **Independent quality gate** (`scripts/lib/quality-gate.sh`). A read-only agent that never saw the
  worker's conversation checks each task marked done against the real deliverable. One send-back with the
  reason, then failed
- **Collaboration between departments.** `(after: #3)` in a plan row waits for row #3; if #3 fails, the row is skipped
- Audit log of every run and gate verdict in `.company/scripts/logs/events.jsonl`
- `setup.sh` installs `org/` and `scripts/` into `.company/`
- **Office screen (optional)** (`office/`). A live 3D office showing each department's state (idle / working /
  waiting / done / error) from Claude Code HTTP hooks and from `.company/scripts/logs/events.jsonl`, so unattended
  runs and quality-gate verdicts appear live. Read-only "Today" panel with today's plan and pending approvals.
  `--demo` plays fake events. Node 18+, no dependencies, localhost only by default; other devices need a token.
  `setup.sh` copies it into the project

### Changed
- **`CLAUDE.md` is smaller.** The step-by-step flows for `/ai-ceo:init`, `morning`, `status`,
  `approve` and `reject` moved to the new skill `skills/ai-ceo-command-execution/SKILL.md`, which
  loads only when one of these commands runs (201 -> 149 lines loaded at every session start).
  Based on #6 by @Wadakai-97
- CTO, CSO, CMO, CFO, Legal and Publisher agents can use `Glob`, `WebSearch` and `WebFetch`
  (agents run with `--agent` are limited to the tools in their frontmatter)

### Fixed
- **Quality gate could pass a cut-off or hollow verdict.** It took a `VERDICT:` line from anywhere in the
  reply, so a reply cut off after an early `VERDICT: pass` passed. It now reads only the last non-blank line
  (anything else is "no verdict", and the row stays done as before). The gate now asks for `[MUST-FIX]` at the
  start of each problem line, and a `pass` with a `[MUST-FIX]` line left in the reply becomes a reject with that
  reason. Thanks to a reader comment on our Qiita article for pointing this out
- **Skills were never loaded.** Claude Code reads skills as `skills/<name>/SKILL.md`
  directories, but the framework shipped them as flat `.md` files and `setup.sh`
  copied them flat. Every user who ran `setup.sh` ended up with five skills that
  silently did nothing — including `validate-hypothesis`, which `CLAUDE.md`
  requires before acting on a new initiative. Skills are now directories and
  `setup.sh` copies them as such. Verified end-to-end: after `setup.sh`,
  all five skills are listed by Claude Code.
- Removed `user_invocable: true` from skill frontmatter (not a recognized key)
- README (en/ja/zh-CN): the skills section claimed "11 Skills" while the header
  claimed 5. There are five. Directory diagrams now show `<name>/SKILL.md`
- setup.sh: `replace_placeholder` now only modifies framework files, not user's existing `.md` files
- setup.sh: Added guard to prevent running inside the framework repo itself
- setup.sh: Added missing `departments/tax` directory creation

### Changed
- setup.sh: Input prompts now have sensible defaults (press Enter to accept)
- setup.sh: Company name and CEO name are now required fields with validation

## [1.0.0] - 2026-04-12

### Added
- **16 AI Agents** for full C-suite coverage
  - CTO (Sprint management, code review, architecture)
  - CMO (Content strategy, SEO, ads, analytics)
  - CFO (Monthly P&L, cost optimization, invoicing)
  - CSO (Pipeline management, proposals, leads)
  - Legal (Contracts, compliance, OSS audits)
  - CS Lead (Escalations, FAQ, onboarding)
  - HR (Agent skill audits, training plans)
  - Publisher (Book planning, writing, multi-channel publishing)
  - Content Engine (SEO articles, books, LP copy, social)
  - Growth (Funnel optimization, A/B tests, monetization)
  - Consulting (AI automation diagnostics, proposals)
  - BizDev (Lead generation, partnerships, upsell)
  - Tax Advisor (Journal review, tax prep, optimization)
  - Morning Digest (Daily CEO briefing)
  - Setup Wizard (Interview-based initial configuration)
- **5 Core Skills**
  - validate-hypothesis: 6-phase business hypothesis validation
  - write-blog: SEO-optimized blog article creation with scoring
  - polish-content: Content editing and quality improvement
  - upgrade-automation: Claude Code feature detection and adoption
  - generate-cover: HTML+CSS+Playwright book cover generation
- **Orchestrator (CLAUDE.md)** with natural language command routing
  - Approval pipeline (draft -> approve -> execute)
  - Hypothesis validation gatekeeper
  - Cross-department task coordination
  - Thin context principle (10-15% utilization)
- **Steering Files** (permissions.md, policies.md)
- **Interactive setup script** with cross-platform support (macOS + Linux)
- **Multi-language README** (English, Japanese, Chinese)

[Unreleased]: https://github.com/JOINCLASS/ai-ceo-framework/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/JOINCLASS/ai-ceo-framework/releases/tag/v1.1.0
[1.0.0]: https://github.com/JOINCLASS/ai-ceo-framework/releases/tag/v1.0.0
