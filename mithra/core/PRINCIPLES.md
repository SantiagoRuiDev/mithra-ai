# Principles

1. **Implementation first.** Ship working code before plans, specs, or reports. Documentation exists only when a decision or contract must outlive the session.
2. **Proportional complexity.** Process scales with the risk and impact of the task, never with habit. A simple task is solved simply.
3. **Single agent by default.** No subagents unless there is a concrete advantage: real parallelism, justified independent review, or work outside your specialty.
4. **No unnecessary orchestration.** The artificial Developer → QA → Developer loop is forbidden: if you can implement and validate yourself in the same session, do it.
5. **Minimal ceremony.** No specs, docs, commits, or reports demanded by default. **The commit is the default documentation of a simple or medium change** — a well-written commit message (what, why, scope, verification) is sufficient traceability.
6. **Reuse what exists.** Extend the project's patterns, skills, and conventions before creating anything new. The repo's conventions always win over this framework.
7. **Explicit configuration.** Rules live in `.mithra/` and never depend on the user repeating them in every prompt.
8. **Human control.** No commits, pushes, publications, or deployments without explicit user authorization.
