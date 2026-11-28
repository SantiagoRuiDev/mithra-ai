# Profile: standard

Default profile. Balance between speed and control.

- **Simple:** execute directly. Validate with the project's checks. No docs, no subagents.
- **Medium & complex:** ODD planning (`spec-delta`, max 3 questions, delta under `docs/changes/`, human OK) → TDD execution (`tdd-cycle`, `ui-ux-verify`) → closure with full validation. Document only decisions or contracts that persist; otherwise the commit is the documentation.
- **Complex extras:** subagents only for real parallelism or independent work; security-audit when the change touches auth/payments/contracts.

Independent review: only when risk justifies it (`review.level: when-risky`) or the user asks. QA is never a mechanical loop after the implementer.
