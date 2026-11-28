# Profile: production

For projects that run in production or when the cost of failure is high.

- **Simple:** execute directly; run the **full** validation suite (all project checks, not only affected ones). Rigor goes into validation, not documentation.
- **Medium & complex:** ODD planning is mandatory; a spec section is required when touching public contracts (API, schemas, permissions). Independent review of the diff before considering the work done.
- **Complex:** full route — spec/ADR, tasks with measurable acceptance criteria, subagents with independent responsibilities, integration review, serious validation at each checkpoint. Commits verifiable, never automatic.

Independent review: required for medium and complex (`review.level: always`, configurable). Security/infra audit at closure is not optional for changes in their domain.
