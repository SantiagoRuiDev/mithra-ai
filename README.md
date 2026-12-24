<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/mithra_wordmark_dark.svg" />
    <img src="assets/mithra_wordmark.svg" alt="Mithra AI Framework" width="260" />
  </picture>
</p>

<p align="center"><strong>An agentic software factory you install into an existing project — working from day 1.</strong><br />
Complexity-proportional rules, GitFlow discipline, agentic code review and deploy handholding, shipped as installable content for OpenCode, Claude Code, Codex and Cursor.</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-pre--release-f59e0b.svg" alt="Pre-release" />
  <img src="https://img.shields.io/badge/version-0.4.0-8b5cf6.svg" alt="v0.4.0" />
  <img src="https://img.shields.io/badge/node-%3E%3D18-5FA04E.svg?logo=nodedotjs&logoColor=white" alt="Node 18+" />
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen.svg" alt="Zero dependencies" />
  <img src="https://img.shields.io/badge/modules-11-blue.svg" alt="11 modules" />
  <img src="https://img.shields.io/badge/skills-26-purple.svg" alt="26 skills" />
  <img src="https://img.shields.io/badge/license-MIT-lightgrey.svg" alt="MIT" />
</p>

<p align="center">
  <a href="#what-is-mithra">What is Mithra?</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#current-status">Status</a> ·
  <a href="#documentation">Documentation</a>
</p>

## What is Mithra?

**Mithra is a layer of rules and context that lives inside each repository**, installed by a CLI, loaded by AI coding agents, and updated without losing your edits.

It replaces two things that fail in real projects:

- **Hand-written `AGENTS.md` / `CLAUDE.md` files** that drift, contradict each other and cannot be upgraded. Mithra generates them from a versioned source of truth (`.mithra/`), and regenerates them with one command — preserving whatever you hand-edited.
- **Heavy orchestration frameworks** that add ceremony to every task. Mithra scales process to risk: a rename executes directly; a payments integration gets a spec, tests-first execution and independent review. Nothing in between is forced.

It proposes a different working model, inspired by the agentic software factory pipeline:

- **Humans own judgment and external actions.** Agents gather context, implement, validate and propose; commits, pushes, merges and deploys always require explicit human authorization.
- **Every change has git discipline from the first task** — GitFlow by default (feature → `develop`, release/hotfix → `main` + `develop`), PR babysitting until green, never a direct commit to shared branches.
- **Review by lenses, not ritual.** Independent review is split by domain focus (architecture, security, infra) only when the risk justifies it.
- **The deploy is observed, not fired and forgotten.** State the success signals before shipping, watch them after, and propose — never auto-execute — mitigations.

## Who is it for?

- **Developers and small teams** working with AI coding agents who want a consistent process instead of per-project prompting folklore.
- **Projects that must be maintainable**, not demos: specs where decisions outlive the session, tests before implementation, honest validation evidence.
- **Multi-agent environments**: the same rules generate instructions for OpenCode, Claude Code, Codex and Cursor.

It is not a runner, an orchestrator or a hosted service: it is content plus a thin, dependency-free CLI. The project's own pipelines and CI rule — Mithra does not replace them.

## Features

| Area | What is included |
| --- | --- |
| **Core behavior** | Prompt evaluation, three-level complexity classification (simple / medium / complex), base workflow with golden rules, always in context via the generated `AGENTS.md`. |
| **Modules (load on demand)** | `intake` (declared context sources, always on) · `docs` (README + /docs design, always on) · `odd` (specs when decisions outlive the session) · `tdd` (tests first, root-cause debugging) · `ui` (UI/UX verification, accessibility) · `seo` (discoverability: SEO, structured data, AI visibility) · `security` (auth, payments, secrets) · `devops` (pipelines, migrations, deploy observation) · `git` (branch discipline, always on) · `marketing` (opt-in: landing copy, conversion, signup/onboarding flows, launches, content, email). |
| **Profiles** | `minimal` (zero ceremony) · `standard` (default balance) · `production` (full rigor) — the profile only ever raises the minimum rigor. |
| **Roles** | Architect, Tech Lead, Developer, QA, Reviewer, DevOps — activated by risk, not by label; lenses for independent review on large deliveries. |
| **Skills (26)** | Mithra-authored: `context-intake`, `readme-design`, `spec-delta`, `api-design`, `tdd-cycle`, `systematic-debugging`, `ui-ux-verify`, `accessibility-audit`, `security-audit`, `infra-deploy`, `git-flow`. Vendored from [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) (MIT): `seo-audit`, `schema`, `site-architecture`, `ai-seo`, `programmatic-seo`, `content-strategy`, `emails`, `cold-email`, `copywriting`, `cro`, `signup`, `onboarding`, `launch`. Vendored from [obra/superpowers](https://github.com/obra/superpowers) (MIT): `brainstorming`, `writing-plans`. Installed only for enabled modules; never overwriting project-local versions. |
| **Git discipline** | GitFlow as default model (detecting the repo's own convention first), feature/release/hotfix paths, PR babysitting until green, human-authorized merges. |
| **Context intake** | Every task starts from the project's declared sources (`.agent/context-sources.md`): which docs are authoritative and which MCP servers are enabled or discarded — so the agent never queries unrelated Notions, Trellos or ERPs. Declared once, consulted always. |
| **ASF pipeline** | Human defines the outcome → agent implements → validates → babysits the PR → risk-gated review → human-authorized deploy with post-deploy observation → production feedback as proposals. |
| **Web quality by default** | Every page/route ships discoverable (title/meta/canonical, heading hierarchy, semantic HTML, `alt` texts, JSON-LD when applicable) and accessible (WCAG 2.2 AA minimums in `ui`; full `accessibility-audit` pass when warranted) — part of the build, not a follow-up audit. |
| **CLI** | `init`, `update`, `profile`, `module`, `agent`, `skills`, `validate`, `remove` — with a lock mechanism that preserves user customizations. |
| **Language policy** | Framework and technical artifacts in English; conversational output per project (`--lang`). |

## Architecture

```text
bin/                      # CLI (Node >= 18, zero external dependencies)
lib/                      # config, sync, lock, generation, validation
mithra/                   # canonical content — the framework itself
  core/                   # principles, task classification, base workflow
  modules/                # odd · tdd · ui · security · devops · git · intake · seo · marketing
  roles/                  # activation policy per role
  workflows/              # behavior per profile: minimal | standard | production
  agents/opencode/        # reusable subagent definitions
skills/                   # canonical predefined skills (installed per module)
test/                     # end-to-end smoke test over a fake project
```

How a task flows once installed:

```text
prompt → classify (simple/medium/complex) → load modules whose trigger applies
      → load skills when called for → implement → single-pass validation
      → (review when risk justifies it) → human approval → commit/PR → CI/CD
```

- **`.mithra/` is the project's source of truth**; `AGENTS.md` (and equivalents) are generated artifacts.
- **On-demand loading**: modules and skills are read only when their trigger applies, keeping every session's context small.
- **Customizations are respected**: hand-edited files are detected via hashes and never overwritten without `--force`.

## Quickstart

Requirements: Node.js 18+ and pnpm.

### 1. Install into an existing project

```sh
pnpm dlx mithra-ai init        # or: pnpm add -g mithra-ai && mithra init
```

`init` detects the stack, prefills validation commands (pnpm first) and opens an interactive module selector (profile defaults preselected; `core` and `git` are always included). In non-TTY environments:

```sh
mithra init --yes --lang es --modules core,git,odd,tdd
```

### 2. Daily use

```sh
mithra profile production          # change rigor profile
mithra module enable security      # enable modules (or `mithra module pick`)
mithra skills list                 # installed predefined skills
mithra update                      # sync framework changes, preserving your edits
mithra validate                    # validate config, modules and skills
mithra remove                      # uninstall everything Mithra installed
```

Other agents: `mithra agent add claude-code|codex|cursor`.

### 3. Verify the framework itself (this repo)

```sh
pnpm install
pnpm run smoke                     # end-to-end test over a fake project
```

## Current status

Mithra is a **pre-release (v0.4.0)**. Implemented and covered by the smoke test:

- CLI: init, update with customization lock, profiles, module/agent/skill management, validation, clean uninstall.
- 11 modules, 26 skills (15 vendored under MIT: 13 from coreyhaines31/marketingskills and `brainstorming` + `writing-plans` from obra/superpowers — see `docs/THIRD-PARTY.md`), 3 profiles, 4 agent adapters.
- SEO and accessibility as default build quality in standard/production profiles.
- Git discipline always on (git-flow skill), ASF pipeline rules documented (`docs/CORE.md` §9).

Still planned before v1:

- npm publish and CI workflow.
- Refinement pass over the remaining modules (`odd`, `tdd`, `ui`, `security`) against the same rigor as `git`.
- Extended documentation site and per-agent examples.

## Documentation

| Document | What it covers |
| --- | --- |
| [`docs/CORE.md`](docs/CORE.md) | How the agent evaluates a prompt, classifies complexity, when ODD/TDD applies, profiles and the ASF reference pipeline. |
| [`mithra/core/`](mithra/core) | Canonical principles, classification and base workflow. |
| [`mithra/workflows/`](mithra/workflows) | Behavior per profile. |
| [`skills/`](skills) | The predefined skills (source). |
| [`test/smoke.sh`](test/smoke.sh) | End-to-end verification of the CLI. |

## Extend

1. **New skill:** create `skills/<name>/SKILL.md` — the CLI installs it with `init`/`update`. Keep it proportional: its `description` defines the trigger.
2. **New module:** create `mithra/modules/<id>.md` (frontmatter: `summary`, `triggers`, `depends_on`, `skills`); users get it with `mithra update` + `mithra module enable <id>`.
3. **New profile:** add the module defaults in `lib/core.js` and the workflow in `mithra/workflows/<profile>.md`.
4. **New agent:** implement its output in `lib/generate.js` (`outputsForAgent`) and add it to `SKILL_TARGETS` in `lib/skills.js`.

Do not run `mithra init` inside this repo: installation happens in consuming projects.
