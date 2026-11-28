# Base workflow

Task → Implement → Validate → (Review when warranted) → Human approval → Commit / Push (only when authorized) → CI/CD

No step is a mandatory chain of invocations.

- **Simple tasks:** direct execution by the main agent → single-pass validation (`pnpm test`, `pnpm run lint`, `pnpm run typecheck` — whatever the project defines) → report with real evidence.
- **Medium & complex tasks:** ODD planning (`spec-delta`) → human OK → TDD execution (`tdd-cycle`, `ui-ux-verify`) → closure (`security-audit` / `infra-deploy`) → ready for manual commit/PR.

Each stage:

- **Implement:** you (the agent) write and fix your own code. Do not delegate what you can do yourself.
- **Validate:** one consolidated pass at the end with the project's checks — never interleaved per piece.
- **Review:** independent review only if the change touches security, public contracts, or architecture; the user asks for it; or the project profile demands it. Reviewing means verifying against acceptance criteria with evidence, not re-implementing.
- **Human approval:** before external or irreversible actions. Never commit/push/deploy without an explicit user request.
- **CI/CD:** the project's existing pipelines rule. Mithra does not replace them.

## Golden rules

- **Evidence before claims.** Never declare PASS for a command you did not run in this session; report command → real output.
- **Git discipline from the first task:** every change lives on a properly named branch (feature/release/hotfix) and integrates through the right path. Never commit directly to `main`/`develop`; merge/push/tag only with authorization. Details in the `git` module and its `git-flow` skill.
- The commit is the default documentation of a simple or medium change.
- Skills and modules load on demand; never preload everything.
- Skills and subagents of the project are invoked when their trigger applies; this framework does not duplicate them.
- Finish what you start: do not leave half-done work unannounced. A commit must be coherent and self-sufficient.
- If a check fails, fix the root cause. Deleting or weakening tests to make them pass is forbidden.
