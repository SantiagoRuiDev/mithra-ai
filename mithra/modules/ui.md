---
id: ui
short: Usable UI, verified in the running app
summary: Usability heuristics, accessibility minimums, and interface states applied to every visible change; verified with desktop + mobile screenshots and console/network errors.
triggers:
  - any visible UI change
  - flows with user decisions (forms, wizards, errors)
  - closing a non-trivial UI change or a reported visual defect
depends_on: []
skills:
  - ui-ux-verify
  - accessibility-audit
---

# UI

**The project's design system rules.** Detect first what the repo uses (tokens, existing components, styling library) and extend that. The `ui-ux-verify` skill supplies the underlying principles — heuristics, perception laws, accessibility — to evaluate and extend what exists, never to impose an outside aesthetic. For a deeper accessibility pass (WCAG 2.2 AA, keyboard walks, axe-core), use the `accessibility-audit` skill — required before shipping UI when the profile or the user demands it.

## Non-negotiable minimum for every UI change

- States defined for empty / loading / error, not just the happy path.
- Action feedback (disabled button while processing, result message) — no double submit.
- Basic accessibility: visible focus, real labels, contrast, keyboard navigation.
- Coherence with the existing visual language (spacing, typography, component pattern) over personal ideals.

## Verify in the running app, not in the code

1. Walk the affected screens on desktop and mobile; capture screenshots for non-trivial changes (`ui-ux-verify`).
2. Console: zero new errors. Network: zero new 4xx/5xx.
3. States: empty, loading, error, and the happy path with real data.

When in doubt about a design decision, apply the skill's heuristic checklist instead of debating taste: the criterion is observable usability, not opinion.
