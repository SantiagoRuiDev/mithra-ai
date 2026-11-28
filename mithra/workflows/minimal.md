# Profile: minimal

For small projects, scripts, or when the user wants maximum speed with minimum ceremony.

- **Simple:** execute directly; validate with the fastest checks the project has (or ad-hoc if none exist). No structured report: one sentence on what changed and how it was verified.
- **Medium:** 3-line plan maximum. No specs, no subagents. Validate in the same session.
- **Complex:** spec only if there is a structural decision or public contract. Independent review only on explicit request.

Validation: the minimum commands the project requires (`config.yaml` → `validation.commands`). If no checks are defined, validate ad-hoc and say so.
