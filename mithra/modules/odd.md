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
  - brainstorming
  - writing-plans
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

## When requirements start genuinely unclear

When the request itself doesn't say what they want — not just a missing detail, but the why — load the `brainstorming` skill **before** writing anything: it runs the requirements conversation (one question at a time, approaches laid out, nothing built first) and produces the approved design doc under `docs/changes/`. The mesh with this module:

- The skill's hard gate (**nothing gets built before the human approves the design doc**) *is* this module's approval rule — one gate, not two.
- The **3-question cap applies to delta writing**; the brainstorming conversation happens when requirements, not wording, are what's missing. The skill self-gates: a quick, clear task skips it entirely.
- **An approved brainstorming design doc is the artifact of record** for that decision — write no second delta for it; link the doc where the delta would have gone.
- **After approval, the handoff to execution goes through the `writing-plans` skill** for multi-task deliveries: it produces the per-task plan (exact files, interfaces between tasks, test-first steps) under `docs/changes/`, with the approved design doc as its Spec header. A small change skips the plan file — straight to execution.
- Proportionality is preserved by profile: `odd` (and its skills) are off in `minimal`; the skill never turns a simple task into a conversation.

## Traceability without ceremony

In multi-task deliveries: plan with per-task IDs + acceptance criteria; progress is reported against those IDs. Independent execution via subagents applies only for ~3+ independent tasks with real parallelism advantage.
