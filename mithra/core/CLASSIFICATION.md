# Task classification

On receiving a task, classify it and apply the matching protocol. Do not announce it ceremoniously — one line stating the level is enough only when it changes the treatment.

## Levels

**Simple** — bug fix, validation tweak, small UI change, settled CRUD, rename, configuration.
→ Execute directly. No plan, no spec, no subagents. Validate with the project's checks in a **single pass** (`pnpm test`, `pnpm run lint`, `pnpm run typecheck` — whatever exists). Report with real evidence: command → output.

**Medium** — new functionality, changes across several modules or non-contiguous files, changes to existing schemas or APIs.
→ ODD + TDD (see below): inspect the repo, ask at most 3 concrete questions if ambiguous, write a short delta, get human approval, then execute with tests.

**Complex / high risk** — new architecture, authentication, payments, destructive migrations, critical integrations, public contract changes.
→ Same ODD + TDD route, plus: split into coherent tasks, subagents only when they add real independence or parallelism, stricter validation, and security-audit / infra-deploy at closure when applicable.

## ODD + TDD (medium & complex)

1. **ODD planning** (skill `spec-delta`): inspect the repo; if requirements are ambiguous ask **at most 3 concrete questions** in plain text (no web servers, no UIs); write a one-page delta — goal, anti-goals, contracts, acceptance criteria — under `docs/changes/`; **wait for explicit human approval** before writing production code.
2. **TDD execution** (skills `tdd-cycle`, `ui-ux-verify`): with the OK, write failing contract/integration tests (RED), implement the minimum to pass (GREEN), refactor; verify visible UI changes in the running app on desktop + mobile when applicable.
3. **Closure** (skills `security-audit`, `infra-deploy`): run the full validation suite in one pass; audit security/infra when the change touches them; leave the work ready for a manual commit/PR.

## Classification rules

- In doubt between two levels, choose the **lower** and escalate if the work proves otherwise. The opposite costs tokens and time.
- If the user explicitly requests a process (plan, spec, review, PR), **honor it**: their decision overrides automatic classification.
- The project profile (`.mithra/config.yaml`) may only **raise** the minimum treatment: what is medium here can be treated as complex if the profile demands it. Never lower it.
- **The commit is the default documentation of a simple or medium change.** ODD artifacts exist only when a decision must outlive the person who made it.
