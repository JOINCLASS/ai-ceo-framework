---
name: ai-ceo-command-execution
description: Step-by-step execution rules for the AI-CEO Framework commands /ai-ceo:init, /ai-ceo:morning, /ai-ceo:status, /ai-ceo:approve and /ai-ceo:reject. Use when any of these commands is invoked, or when the CEO asks to initialize the company, for a morning digest or status, or to approve or reject an approval-queue item.
---

# AI-CEO Command Execution

These flows were moved out of `CLAUDE.md` so that they are loaded only when a command runs,
which keeps the Orchestrator's startup context small (Thin Orchestrator Principle).


## /ai-ceo:init Flow
1. Interview the CEO (one question at a time, conversational):
   - Company name and business description
   - Mission and vision
   - Current product list with status of each
   - Tech stack
   - External tools in use (accounting, CRM, social media, etc.)
   - Which departments to prioritize for automation
   - AI operations budget
2. After collecting answers, generate all initial files:
   - `.company/VISION.md`
   - `.company/STATE.md`
   - `.company/ROADMAP.md`
   - `.company/steering/brand.md`
   - `.company/steering/tech-stack.md`
   - `.company/steering/policies.md`
   - `.company/steering/permissions.md`
   - `.company/approval-queue.md`
   - `.company/decisions/{current-month}.md`
   - `.company/products/{product-name}/STATE.md` (per product)
   - `.company/departments/{dept}/STATE.md` (all departments)
3. After generation, auto-run `/ai-ceo:status` to display initial state

## /ai-ceo:morning Flow
1. Read each department's `.company/departments/{dept}/STATE.md`
2. Read `.company/approval-queue.md` for pending items
3. Read each product's `.company/products/{name}/STATE.md`
4. Generate digest in the following format:

```
AI-CEO Morning Digest -- {date}

## Pending Approvals ({n} items)
- [AQ-xxx] {department}: {description} | {file_path}
...

## Department Status Summary
| Department | Status | Active Tasks | Notes |
|------------|--------|-------------|-------|
| Dev        | OK     | {task}      | {note}|
...

## Product Status
| Product | Phase | Next Milestone |
|---------|-------|----------------|
...

## Recommended Actions Today
1. {recommendation}
...
```

## /ai-ceo:status Flow
- Simplified version of `/ai-ceo:morning`. Shows pending approvals + department status only

## Approval Rules
- `/ai-ceo:approve <id>`: Remove item from approval-queue.md, record in decisions/{month}.md
- `/ai-ceo:reject <id> "reason"`: Remove from queue, record with reason in decisions, send back to department
