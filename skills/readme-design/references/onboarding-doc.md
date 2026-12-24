# Onboarding Document (ONBOARDING.md)

The first-day path to a first meaningful contribution — for developers *and* for AI agents. It complements, not duplicates: agent instruction files (`AGENTS.md`, `CLAUDE.md`) hold the operating rules; this document holds the **path** — environment, map, conventions, and the first task.

## Structure

| # | Section | Content |
|---|---------|---------|
| 1 | Scope statement | What this covers ("from clone to first merged change"), audience, time budget ("≈ 45 min to a running app") |
| 2 | Prerequisites | Runtime with minimum version, tools, accounts — table, versions bold |
| 3 | Environment setup | Steps with a **verification check after each** |
| 4 | Codebase map | Tree with inline comments + "where things live" table |
| 5 | Core flows | How a request travels, where a new endpoint/component goes |
| 6 | Conventions | Naming, commits, tests, i18n — what review will actually check |
| 7 | Commands | Dev, test, lint, typecheck, db lifecycle, e2e — one table |
| 8 | First tasks | 2–3 concrete starter tasks with exact file touchpoints |
| 9 | Help | Where to ask, glossary of project-specific terms |

## The difference between setup steps and setup promises

Every setup step ends with a **check the reader can run** — setup without verification produces a broken environment that fails three sections later:

```bash
pnpm install        # ~2 min
pnpm dev            # builds packages, seeds the SQLite DB, starts web + api
```

Check: web at `http://localhost:3000` shows the seeded demo form (`/acme/f/lead-qualifier`); API health at `http://localhost:4000/health` returns `{"status":"ok"}`. If port 5432 is taken: `PG_PORT=5433 pnpm dev:pg`.

- The check states **what success looks like** — a URL, an output string, a file path.
- **Inline the known failure** (port taken, Windows shell quirk) right where it happens, not in a troubleshooting appendix the reader won't reach.
- End the setup with the reset command (`pnpm db:reset restores the demo data`) — beginners break state; give them the undo before they need it.

## Codebase map

The tree-with-comments pattern (see [architecture-doc.md](architecture-doc.md) § Package boundaries), then the **task → location** table — the section both species of reader will use most:

| If you need to… | Look in |
|---|---|
| Add a question type | `packages/engine` (logic), `apps/web` builder (UI) |
| Change the public API | `apps/api` controllers + `packages/types` (zod contract) |
| Add an env variable | `packages/config` (zod env schema) + `.env.example` |

One row per common task, pointing at the *first file to open*, not at everything involved.

## Core flows

One `sequenceDiagram` for the single most instructive request (see [mermaid-diagrams.md](mermaid-diagrams.md)) plus 3–5 sentences: where a request enters, the layers it crosses, where validation lives, where the response forms. This is the "you are here" map — deep flows belong in ARCHITECTURE.md, linked.

## Conventions

Only the ones **review enforces** — each with the why in one clause:

- Every commit is DCO-signed: `git commit -s` (CI rejects unsigned commits).
- PR titles follow Conventional Commits (`feat:`, `fix:`, `docs:`) (drives the changelog).
- A change to a published package's behavior ships a changeset (`pnpm changeset`) (release notes are generated, not written).

The test: if nothing fails when the convention is broken, it doesn't belong in this section — it's a preference, and preferences don't cost onboarding time.

## Commands table

| Command | What it does |
|---|---|
| `pnpm dev` / `pnpm dev:pg` | Run web + api (SQLite / Postgres in Docker) |
| `pnpm test` / `pnpm qa` | Unit tests (Vitest) / e2e (Playwright) |
| `pnpm db:migrate` / `pnpm db:seed` / `pnpm db:reset` | Database lifecycle |

Plus the operational footgun in the same section: "`pnpm dev` migrates before it starts the apps. If you start an app by hand against a fresh database, run `pnpm db:migrate` first."

## First tasks

2–3 concrete tasks, ordered easy → instructive, each with:

- **The outcome** in one sentence.
- **Exact touchpoints**: files to open, in order, with the rule that governs the change.
- **How to verify**: the command + the expected result.

> **Add a form question type.** Open `packages/engine/src/question-types.ts` (add the type + validation) → `packages/types/src/form-config.ts` (zod schema) → `apps/web` builder palette. Verify: `pnpm test` passes and the new type renders in a seeded form at `/acme/f/lead-qualifier`.

This section is what turns a reader into a contributor; a map without a first step is a museum.

## For agents

Agents read this document the same way, with different failure modes — make it agent-clean:

- **Commands are runnable as-is** (no placeholders like `<your-branch>` inside command blocks).
- **File paths are exact** — same rule as ARCHITECTURE.md; an agent that reads a path acts on it.
- **Checks are verifiable statements** ("health returns `{"status":"ok"}`"), so an agent can confirm its environment the same way a human would.
- **State the boundaries agents break most**: which files are generated (never hand-edit), which tests must pass before proposing a PR, which commands are safe to run unprompted vs. which need the user's go-ahead.
- Link, don't inline, the operating rules: "Agent invariants and commit discipline live in `AGENTS.md` / `CLAUDE.md`."
