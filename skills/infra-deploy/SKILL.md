---
name: infra-deploy
description: "Infrastructure and delivery hygiene for closing a change safely: Docker best practices (multi-stage builds, non-root users, compose with healthchecks and safe env vars), DB migration verification, and branch closure (green suite before integration; branch, merge, and PR rules live in the git-flow skill). Use when the change touches images, compose, migrations, CI, or the release flow."
---

# Infra Deploy

**Core principle:** the existing pipeline rules. Do not patch CI to "make it pass" — identify the failing check, reproduce it locally, fix the cause. **Deploy is always an explicit human step.**

## 1. Docker hygiene

- **Multi-stage builds:** a `build` stage with toolchains, a slim runtime stage copying only artifacts. Never ship compilers and dev dependencies to runtime.
- **Non-root user:** create and switch to an unprivileged user (`USER app`); no `chmod 777`, no root-owned volumes.
- **Pinned bases:** digest or exact version tags, not `latest`; rebuild on base updates deliberately.
- **Compose:**
  - `healthcheck` on every long-running service (and `depends_on: condition: service_healthy` for dependencies).
  - Secrets via env files or `{env:VAR}` substitution, never inline literals; `.env` gitignored.
  - Volumes for persisted state; no anonymous volumes for data you care about.

## 2. Migration verification

- Migrations are forward-only in production; every migration has a tested rollback plan or is documented as irreversible.
- Verify against a copy of realistic data (or at least a populated dev DB), not an empty schema: missing `NOT NULL` backfills, locks on large tables, and index creation timeouts only appear with data.
- Never edit an already-applied migration; add a new one.

## 3. Branch closure

Run the full suite first (`pnpm test`, lint, typecheck, build). **If tests fail, report and stop — integration comes after a green suite.**

Then follow the `git-flow` skill — it is the authority on branches, merges, and PRs: the right branch path (feature/release/hotfix), the push + PR default, and the integration options presented to the human for an explicit decision. This skill adds nothing to those rules; its only job here is guaranteeing the suite is green before any of them happen.

## 4. Deploy observation (handholding)

A change is not delivered when it merges — it is delivered when it behaves in production.

- **Before a human-authorized deploy:** state what success and failure look like for the change (signals, thresholds). If there is nothing to observe, the deploy is blind — say so.
- **After it:** watch the relevant signals during the rollout window — the project's existing dashboards, or a minimal monitoring of the change when the deploy warrants it.
- **On regression:** diagnose the root cause (`systematic-debugging`), then **propose** mitigations with evidence. Executing a rollback or any production mitigation is always a human decision — never an autonomous action.
- If the fix is urgent, route it through the hotfix path (`git-flow` skill): branch from `main`, merge back into both `main` and `develop`, with human authorization.

## 5. Deliverable

One short report: suite status, infra changes reviewed (Docker/migrations/CI), integration option chosen by the human, and residual risk. No ceremony beyond that.
