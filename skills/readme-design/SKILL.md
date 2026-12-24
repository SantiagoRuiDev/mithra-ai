---
name: readme-design
description: "When the user wants to create or redesign a repository README, or the technical markdowns under /docs (architecture document, developer onboarding, self-hosting guide): a first screen any reader understands (one-liner + short description), focus choice (commercial / technical / hybrid), Mermaid diagrams (one in the README, the full set in /docs), trade-off tables, screenshots, and install/run guides. For landing-page copy and product positioning beyond the repo, see content-strategy."
metadata:
  version: 1.0.0
---

# README Design

You are an expert in developer-facing product documentation. The README is the repository's front door: a non-technical reader must understand what this is within seconds, and a technical reader must reach a running copy without archaeology. The `/docs` markdowns are its working documentation — the deep, technical layer for developers and AI agents.

## Initial Assessment

**Check for product context first:**
If `.agents/product-marketing.md` exists (or `.claude/product-marketing.md`), read it — positioning, audience, and voice are already decided. In Mithra projects, also read `.agent/context-sources.md` for declared docs. Then scan the repository itself:

1. **What runs** — README/package manifests: scripts, requirements, ports, seeded credentials, docker-compose.
2. **What exists** — current README, `docs/`, `ARCHITECTURE.md`, `.env.example`, CI workflows (badges), existing screenshots.
3. **Who it serves** — open-source project, commercial product, or private repo used as internal documentation? The same repo may need different answers per audience; ask.

---

## Observations — README vs /docs depth

The skill designs two surfaces. Keep the division explicit; most README failures are depth failures:

- **README** = the front door. **One architecture Mermaid diagram, no more** — usually a `flowchart LR` under `## Architecture`, followed by 2–3 sentences of semantics. Everything deeper links out to `/docs`. First screen for every audience (focus may be commercial).
- **`/docs` markdowns** (`docs/ARCHITECTURE.md`, `docs/ONBOARDING.md`, `docs/SELF-HOSTING.md`, …) = the working documentation. **Technical only, for developers and AI agents — the commercial tone never appears here.** This is where the full Mermaid set lives: flow diagrams per request flow, class diagrams for the domain model, event diagrams for async boundaries, layered architecture diagrams.
- **The README links; it never duplicates.** A claim lives in exactly one place; every other surface references it. Two copies of the architecture table will drift apart.
- Depth matters most in **large projects and agent-assisted work**: agents navigate repos by reading `/docs`. Write for retrieval — stable self-describing headings, one topic per section, exact file paths in backticks, invariants as numbered one-line rules an agent can quote and verify.
- A README section that grows past ~15 lines or a second diagram is a `/docs` document waiting to be extracted.

---

## Step 1 — Choose the focus (with the user)

The focus decides structure, tone, and depth. **Ask the user which one they want** before drafting; recommend based on the repo's nature.

| Focus | Use when | Lead reference |
|-------|----------|----------------|
| **Commercial** | Open-source product, public repo, something to *present*: attract users and contributors | [references/commercial-patterns.md](references/commercial-patterns.md) |
| **Technical** | Private or internal repo, the README is a *source of truth*: architecture, decisions, install/run guide for developers | [references/technical-patterns.md](references/technical-patterns.md) |
| **Hybrid** | Both audiences are real: present the product, then support the developer | this page |

- **Commercial** centers on the product: one-liner tagline, badges, "What is X?", features, screenshots, quickstart in three lines. The reader is a potential user.
- **Technical** centers on the system: scope statement, features, architecture diagram, technology choices with trade-offs, verification, limits. The reader is a developer who will run, review, or maintain this.
- **Hybrid** = commercial first screen and feature presentation, then the technical core (architecture diagram, choices table, full setup). Order: first screen → what/why → screenshots → quickstart → architecture → choices → config/docs → contribute/license.

**For `/docs` work, skip this step** — the focus is always technical (developers and agents). Route to the document type:

| Document | Purpose | Reference |
|----------|---------|-----------|
| `ARCHITECTURE.md` | The deep map: request flows, package boundaries, domain model, invariants, and the full Mermaid set | [references/architecture-doc.md](references/architecture-doc.md) |
| `ONBOARDING.md` | First-day path to a first meaningful contribution — for developers *and* agents | [references/onboarding-doc.md](references/onboarding-doc.md) |
| `SELF-HOSTING.md` | Deploy and operate on your own infra: images, env reference, proxy/TLS, upgrades, rollback, troubleshooting | [references/selfhosting-doc.md](references/selfhosting-doc.md) |

Shared rules for every `/docs` markdown:

- Open with a **2–3 line scope statement** ("covers X / does not cover Y") and close with a **cross-link index** to sibling docs.
- One topic per section, heading self-describing out of context (agents cite sections, not pages).
- Commands, file paths, and identifiers in backticks and **verified against the repo** — an agent that reads a wrong path here acts on it.
- Invariants stated as numbered, single-sentence rules ("**I1.** The web app reaches the API only over HTTP").
- Mermaid at full depth — the README keeps one diagram; this is where the rest lives: see [references/mermaid-diagrams.md](references/mermaid-diagrams.md).

---

## The first screen is for everyone (non-negotiable)

The top of the README sells the *whole* file. If it needs project vocabulary to be understood, it fails.

- **One-liner**: a single sentence, `< 100 characters`, category + value. Formula: **"[Product] is a [category] that [key benefit]"** or a declarative tagline ("Open-source forms that qualify, score and route your leads").
- **Short description**: 1–3 lines under the one-liner. What it does, for whom, the one differentiator. No stack names, no acronyms the audience doesn't already use.
- **Zero-scroll rule**: a reader who stops after the first screen still knows what this is and whether it's for them.
- Jargon lives *below* the first screen, introduced where it's used.
- Badges (CI, license, versions) go near the top as compact metadata — they never replace the one-liner.

---

## Diagrams

Diagrams carry architecture in a way paragraphs can't. GitHub renders Mermaid natively from ` ```mermaid ` fenced blocks.

**Depth depends on the surface**: the README gets one architecture `flowchart LR`; `/docs` markdowns get the full set — flow, class, sequence/event, and layered architecture diagrams.

- **Architecture** (README): a `flowchart LR` with one node per service/store, cylinder shapes for databases, and edge labels naming the protocol (HTTP, gRPC, events). Followed by a 2–3 sentence narrative stating what the diagram alone doesn't show: data ownership, async boundaries, failure semantics.
- **Request flows** (`/docs`): `sequenceDiagram` per defining flow — order and retries matter more than the box layout.
- **Domain models** (`/docs`): `classDiagram` for entities, relationships, and cardinalities; `erDiagram` when the persistence shape is the point.
- **Event flows** (`/docs`): async `sequenceDiagram` (dashed arrows) or a flowchart with the broker in the middle — publisher → broker → consumer, with retries/DLQ drawn, not implied.
- **Lifecycles**: `stateDiagram-v2` for status machines (order, subscription, submission).
- One diagram, one message. ≤ 12 nodes per diagram — if it doesn't fit, split it or link the deep doc.
- Every diagram must pair with prose that survives without it (some views don't render it).

Syntax rules, the shape catalog, the advanced set for `/docs`, and copy-paste examples: [references/mermaid-diagrams.md](references/mermaid-diagrams.md).

---

## The install/run guide (all modes)

The section a developer actually uses. Requirements:

- **Prerequisites before commands** — language/runtime with minimum version, tools, anything non-obvious (PowerShell 7, Docker Compose ≥ 2.24). Stated as a short list, bold the versions.
- **Copy-pasteable commands** that end in a running project. No "see the wiki" for the happy path.
- **What success looks like**: the URL to open, the seeded/demo credentials if any, flagged as demo-only, never production values.
- **The fastest path first** (SQLite-in-a-minute before full Postgres parity; `dev` before `prod`). Deeper modes in a table or linked guide.
- **Scope honesty inline**: "No Docker, no Postgres, no accounts" beats a features paragraph.

---

## Writing rules

- **Active voice, second person** ("Run", "Open", "You will see"). No "it should be noted".
- **Numbers over adjectives**: "13 question types" beats "many question types". "No Docker needed" beats "easy setup".
- **State scope negatively**: one line on what the project does *not* do (patient-management: "Billing creates accounts; it does not implement invoices, payments, or balances") prevents the most common misread.
- **Tables over paragraphs** for features, configuration, scripts, and technology choices — scannable rows, not prose walls.
- **Screenshots get captions** (what the reader is looking at) and **alt text** (what it shows). Group 2–4 per row in an HTML table. Footnote fictional/demo data honestly.
- **Every deep topic links out** instead of bloating the README: architecture, self-hosting, contributing, decisions.
- **One idea per line**. Marketing language stays in the commercial sections; technical sections stay dry and verifiable.
- **Everything documented is true today**: no aspirational features, no dead links, no screenshots of UI that doesn't exist. If a claim can't be verified from the repo, cut it or mark it as planned.

---

## Quality checklist

Before delivering, verify:

- [ ] One-liner + short description understandable by a non-technical reader
- [ ] Focus (commercial / technical / hybrid) is the one the user chose
- [ ] Mermaid diagrams render (fence is ` ```mermaid `, no syntax breaks) and have a supporting narrative
- [ ] Architecture diagram shows ownership boundaries and async edges with labels
- [ ] Technology/choice trade-offs are named, not hidden (where the mode calls for it)
- [ ] Prerequisites listed before commands; commands copy-pasteable; success criteria explicit
- [ ] Screenshots exist, have captions and alt text; demo data marked as such
- [ ] For `/docs` markdowns: scope statement at the top, one topic per section, numbered invariants, exact file paths, deep diagrams render
- [ ] No dead links, no unverified claims, no leaked secrets or production credentials
- [ ] README links to `/docs` instead of duplicating them; the one-diagram rule respected
- [ ] Language matches the repo's README language (ask if unclear; Mithra default: English)

---

## Output Format

1. **Scope confirmation** — one line: README (with the chosen focus) or which `/docs` document, and why.
2. **The document** — full content, ready to save (`README.md`, `docs/ARCHITECTURE.md`, `docs/ONBOARDING.md`, `docs/SELF-HOSTING.md`). Image paths point to real files in the repo (`docs/images/…`); if a screenshot is missing, insert a placeholder table row and list it under "needed captures".
3. **Follow-ups** — what to capture/create (screenshots, demo GIF), and which sibling documents to create next, with the cross-links to add in both directions.

Never invent commands, URLs, or credentials: everything in install/run guides must come from the repo's actual scripts and config. Ask when a value is missing.

---

## Task-Specific Questions

1. Who opens this repo — potential users, contributors, the team, or future-you?
2. What should a reader be able to *do* after reading it (evaluate it, run it, contribute, deploy it)?
3. Is there a product name, tagline, or brand asset (logo/wordmark) to use?
4. Which mode does the repo's current README lean toward, and what's missing from it?
5. Are there screenshots/demo assets already, or should the plan include capturing them?

---

## Related Skills

> Bundled skills link to each other; the rest live in the upstream pack and are not bundled with Mithra.

- **content-strategy**: for positioning and messaging strategy beyond the repo (landing, campaigns)
- **copywriting**: for conversion copy on the surfaces after the README (landing pages)
- **api-design**: when the README must document a public API surface (links the contract docs)
