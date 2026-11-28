---
name: spec-delta
description: "Write a one-page change delta (goal, anti-goals, contracts, acceptance criteria) under docs/changes/ before coding a medium or complex task; when requirements are ambiguous ask at most 3 concrete questions in plain text; wait for explicit human approval before writing production code. Skip for simple tasks — the commit is their documentation."
---

# Spec Delta

**Core principle:** the smallest artifact that records the decision is enough. A delta that fits on one page and gets a human OK beats a long spec nobody reads.

**Source of truth:** the repo first — existing code, conventions, documented decisions (ADRs, README, docs). The delta extends what exists; it never redesigns from zero what the repo already settled.

## When to use

- Medium or complex tasks touching public contracts, architecture, or several modules.
- Requirements ambiguous enough that guessing would be expensive.
- The user explicitly asks for a proposal before code.

**Skip when:** the task is simple (the commit documents it), or everything relevant is already settled in the conversation.

## The three-question rule

If something is genuinely ambiguous, ask **at most 3 concrete questions** in plain text — in the chat, no servers, no forms, no questionnaires. Each question must name the exact decision you need ("Should `DELETE /projects/:id` hard-delete or soft-delete?"), offer your recommended default, and explain the cost of guessing wrong in one line. If more than 3 decisions are open, group them and propose a default for each; let the human strike down only what they disagree with.

## Delta format

Save as `docs/changes/YYYY-MM-DD-<slug>.md`:

```markdown
# <Change title>

**Date:** YYYY-MM-DD · **Status:** PROPOSED → APPROVED → IMPLEMENTED

## Goal
One paragraph: what this changes and why now.

## Anti-goals
What this explicitly does NOT do (prevents scope creep).

## Contracts
Exact signatures, endpoints, schema changes, or events — what clients may assume.
Each contract change states backward compatibility.

## Acceptance criteria
Measurable, checkable statements. Each becomes a test during TDD execution.

## Risks
What can break and the mitigation, if any.
```

## The approval gate

Present the delta to the human and **stop**. Do not start implementing until they explicitly approve (or correct it — apply corrections and re-present if the change is substantial). Only after the OK does the flow move to TDD execution. If the human approves with modifications, fold them into the delta and mark `Status: APPROVED`.
