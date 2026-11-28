---
id: odd
short: One-page change deltas, human-approved
summary: A short delta (goal, anti-goals, contracts, acceptance criteria) under docs/changes/ before coding a medium or complex task; at most 3 concrete questions; explicit human approval first.
triggers:
  - medium or complex tasks touching contracts, architecture, or several modules
  - ambiguous requirements that need a short written proposal
  - explicit user request for a spec
depends_on: []
skills:
  - spec-delta
  - api-design
---

# ODD (One-page Design Document)

This module exists so documentation **helps development**, never the other way around.

## The commit rule

**The commit is the default documentation of a simple or medium change.** A well-written commit message (what, why, scope, verification) is sufficient traceability: do not produce a file, spec, or ADR just because you can. Firing ODD for a basic task is pure bureaucracy and is **forbidden** by this framework.

| Change | Documentation |
|--------|---------------|
| Simple / routine | The commit itself (clear message, one topic, verification included) |
| Medium with session-level decisions | The commit + the conversation; if a decision will recur, a paragraph in the README or a code comment |
| Public contract / architecture / payments / auth | A one-page delta via `spec-delta` (the only formal artifact this module produces) |
| Multi-task or multi-session delivery | A plan with per-task IDs (source of traceability, no parallel documents) |

## When to produce a delta (the only criterion)

Produce one **only if the decision must outlive the person who made it**: it will affect future maintainers, changes something already public, or is hard to revert.

- **Delta** (≈1 page, `docs/changes/YYYY-MM-DD-<slug>.md`): goal → anti-goals → contracts → acceptance criteria.
- **At most 3 concrete questions** in plain text when requirements are ambiguous — never a web server, never a questionnaire.
- **Wait for explicit human approval** before writing production code. When the `tdd` module is also enabled, that OK is what releases TDD execution; TDD alone works without any spec.

## Traceability without ceremony

In multi-task deliveries: plan with per-task IDs + acceptance criteria; progress is reported against those IDs. Independent execution via subagents applies only for ~3+ independent tasks with real parallelism advantage.
