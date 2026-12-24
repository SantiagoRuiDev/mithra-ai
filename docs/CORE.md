# Mithra Core Behavior

> Reference for how the core evaluates a prompt, classifies complexity, and decides when ODD/TDD applies. Canonical rules live in `mithra/core/` and `mithra/workflows/`. Last updated: 2026-11-28.

## 1. How the agent "sees" a prompt (the full pipeline)

When you open an agent (OpenCode, Claude Code, Cursor, Codex) in a project with Mithra:

```text
AGENTS.md (always in context, ~2.5k tokens)
 ├─ Language Policy (technical artifacts in English; conversation in cfg.language)
 ├─ Principles (8 non-negotiable rules)
 ├─ Task classification (simple / medium / complex)
 ├─ Base workflow (the cycle + golden rules)
 ├─ Active modules (only the ones you selected: name + trigger + skills)
 ├─ Project validation commands (pnpm)
 └─ Roles/subagent policy
        │
        ▼ when the prompt arrives
0. Context intake: read the project's declared sources (`.agent/context-sources.md`,
   `context-intake` skill) and consult only what they enable — never unrelated docs or MCPs
1. Classify the task mentally (no ceremony)
2. Apply the level's protocol (adjusted by the project profile)
3. If a module's trigger applies → read .mithra/modules/<id>.md
4. If the module calls for it → load its skill (SKILL.md on demand)
5. Subagents only with a concrete advantage
6. One consolidated validation pass at the end
7. Nothing external (commit/push/deploy) without explicit authorization
```

## 2. Complexity classification (`mithra/core/CLASSIFICATION.md`)

| Level | Signals | Protocol |
|-------|---------|----------|
| **Simple** | Bug fix, validation tweak, small UI change, settled CRUD, rename, config | Execute directly. No plan, no spec, no subagents. Single-pass validation (`pnpm test`, `pnpm run lint`, `pnpm run typecheck`). Report with real evidence: command → output |
| **Medium** | New functionality, several modules or non-contiguous files, existing schemas/APIs | ODD + TDD: inspect, max 3 questions, short delta, human OK, tests-first execution |
| **Complex** | New architecture, auth, payments, destructive migrations, critical integrations, public contracts | Same ODD + TDD route plus: coherent task splits, subagents with real advantage, stricter validation, security-audit / infra-deploy at closure |

**Classification rules:**

- In doubt between two levels → the **lower** one (escalate if the work proves otherwise).
- If the user explicitly requests a process (plan, spec, PR) → **their decision wins**.
- The project profile may only **raise** the minimum (medium→complex in `production`), never lower it.
- **The commit is the default documentation of a simple or medium change.**

## 3. When ODD applies (proportionality rule)

From module `odd.md` — an artifact is produced **only if the decision must outlive the person who made it**:

| Change | Documentation |
|--------|---------------|
| Simple / routine | The commit itself |
| Medium with session-level decisions | Commit + conversation; recurring decision → paragraph in README or code comment |
| Public contract / architecture / payments / auth | One-page delta via `spec-delta` (max 3 questions, `docs/changes/`, human approval) |
| Multi-task or multi-session delivery | Plan with per-task IDs (traceability, no parallel documents) |

Firing ODD for a basic task is bureaucracy and is **forbidden** by the framework.

## 4. Workflows (profiles in `mithra/workflows/`)

Three profiles, set with `mithra profile`:

### `minimal` — maximum speed, zero ceremony

- Simple: direct, fastest checks, one-sentence report.
- Medium: 3-line plan; no specs, no subagents.
- Complex: spec only for structural decisions; review only on request.

### `standard` (default) — balance

- Simple: direct + project checks.
- Medium & complex: ODD planning (`spec-delta`) → human OK → TDD execution (`tdd-cycle`, `ui-ux-verify`) → closure with full validation.
- Complex extras: subagents only for real parallelism; `security-audit` for auth/payments/contracts.
- `review.level: when-risky`

### `production` — high rigor

- Simple: direct but **full** validation suite.
- Medium & complex: ODD mandatory; spec required for public contracts; independent diff review.
- Complex: full route — spec/ADR, measurable tasks, independent subagents, integration review.
- `review.level: always`

Fine-tuning in `config.yaml`: `review.level` (`always | when-risky | off`), `commits.mode: manual` (nothing external without authorization), `language` (conversational output).

## 5. Roles — when they stop being "the main agent"

| Role | Activates as its own entity only when… |
|------|----------------------------------------|
| Architect | the decision is long-lived / crosses modules / profile demands an ADR |
| Tech Lead | 3+ interdependent tasks or coordinating subagents |
| Developer | parallelizable work or outside the main agent's specialty (never for what the main agent already knows) |
| QA | own-bias risk: security, contracts, or `review.level: always` — **never** a mechanical loop |
| Reviewer | full-branch review on large deliveries |
| DevOps | pipelines/deploys — always with human authorization |

## 6. Modules and their triggers (loaded on demand)

| Module | Read when… | Skills it activates |
|--------|------------|---------------------|
| `odd` | medium/complex touching contracts or architecture · ambiguous requirements · explicit spec request | spec-delta, api-design, brainstorming, writing-plans |
| `tdd` | non-trivial logic · reproducible bug · consumable contracts | tdd-cycle, systematic-debugging |
| `ui` | any visible UI change · user-decision flows · closing a non-trivial UI change | ui-ux-verify |
| `security` | auth/tenancy · payments · entry points · secrets | security-audit |
| `devops` | pipeline changes · Docker/compose/migrations · build/deploy problems | infra-deploy |
| `git` | any task ending in a commit/branch/merge/PR/tag · deciding feature vs release vs hotfix | git-flow |
| `intake` | starting a new task before planning or implementing · searching tickets/specs/context | context-intake |
| `docs` | creating or rewriting README.md or `/docs` markdowns (architecture, onboarding, self-hosting) · presenting a project · a change that alters what the docs claim | readme-design |
| `seo` | any new page/route in a web project · metadata, sitemaps, canonicals · explicit audit or AI-visibility request | seo-audit, schema, site-architecture, ai-seo, programmatic-seo |
| `marketing` | landing/pricing copy · conversion diagnosis · signup/onboarding flows · launch GTM · content planning · email flows · cold outbound | copywriting, cro, signup, onboarding, launch, content-strategy, emails, cold-email |

Each module declares its skills in `.mithra/modules/<id>.md` frontmatter; only read when the trigger applies. 26 predefined skills total (15 vendored under MIT — 13 from [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) plus `brainstorming` and `writing-plans` from [obra/superpowers](https://github.com/obra/superpowers), see `docs/THIRD-PARTY.md` — plus Mithra-authored `accessibility-audit` and `readme-design`); installed only for enabled modules (`git`, `intake`, and `docs` in every profile; `seo` and `ui` default in standard/production; `marketing` opt-in).

## 7. Honest design note

Classification is **heuristic, not code-automated**: it lives as instructions the LLM applies when reading `AGENTS.md` (a deterministic classifier cannot judge "public contract risk" better than the model itself with clear rules). What is deterministic and verifiable:

- which modules/skills are installed (`lock.json`),
- the profile that forces the minimum rigor (`config.yaml`),
- the commit/push/deploy prohibition without authorization (`commits.mode: manual`).

## 8. CLI commands (summary)

```sh
mithra init                       # install (interactive module selector with TTY; --lang for output language)
mithra init --yes --modules a,b   # no TTY: profile defaults or flags
mithra update [--force]           # sync framework, preserving user edits
mithra profile <name>             # minimal | standard | production
mithra module list|enable|disable|pick
mithra agent list|add|remove      # opencode, claude-code, codex, cursor
mithra skills list
mithra validate                   # config, module dependencies, installed skills
mithra remove [--force]           # uninstall everything Mithra installed (alias: uninstall)
```

## 9. Reference: the agentic software factory pipeline

Mithra's rules map onto the ASF pipeline popularized by OpenAI's internal Codex operation (Pragmatic Engineer, Sep 2026), scaled down to real projects without OpenAI's unlimited token budget or 10x-PR infra load. What Mithra adopts:

| ASF stage | Mithra implementation |
|-----------|----------------------|
| Human defines the outcome | ODD + `spec-delta` human approval (medium/complex); the user's decision always wins |
| Documentation lives in source | the commit is the default documentation of simple/medium changes |
| Babysit the PR until green | `git-flow` skill §4: watch CI, fix causes, update the same PR |
| Agentic review by domain lenses | Reviewer (architecture) / QA (security, contracts) / DevOps (infra) as risk-gated lenses |
| Risk-classified paths | simple/medium/complex classification + `review.level` (off / when-risky / always) |
| Handhold the deploy, observe per change | `infra-deploy` skill §4: signals before/after, propose — never execute |
| Production feedback into development | `devops` module trigger: regressions → root-cause → propose fix |
| Incident agent proposes, never executes | hard human-authorization rule (`commits.mode: manual`, deploy always human) |

Deliberately **not** adopted (they break proportionality or the human-authorization principle): auto-approving low-risk PRs without human acceptance, autonomous deploys / "autonomous SRE", multi-agent review on every change, and automated production mitigations. In Mithra, judgment and external actions stay with the human; agents gather context, implement, validate, and propose.
