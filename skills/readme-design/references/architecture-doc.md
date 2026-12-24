# Architecture Document (ARCHITECTURE.md)

The deep map of the system — the document developers and AI agents navigate by. The README's architecture section is a **zoomed slice** of this document; this is where the full Mermaid set and the invariant list live. Write it when the system has more than one service, a non-obvious boundary, or async delivery — the point where a README section stops being enough.

## Structure

| # | Section | Content |
|---|---------|---------|
| 1 | Scope statement | 2–3 lines: what this document covers, what it doesn't ("runtime architecture; not the deployment topology — see SELF-HOSTING.md") |
| 2 | System overview | One `flowchart LR` (or layered `TB` with subgraphs) + the ownership narrative |
| 3 | Request flows | One `sequenceDiagram` per defining flow (2–4 flows) |
| 4 | Event flows | Async delivery: broker, delivery guarantee, dedup, DLQ — drawn, not implied |
| 5 | Domain model | `classDiagram` of the core entities, cardinalities on every relation |
| 6 | Data ownership | Per-service storage table or `erDiagram` |
| 7 | Package boundaries | Monorepo tree with inline comments + the dependency rules |
| 8 | Invariants | Numbered one-line rules (`I1`, `I2`…) — the section agents and tests quote |
| 9 | Technology choices | Trade-off table (same 3-column pattern as the README, deeper) |
| 10 | Cross-link index | Links to decisions log, runbooks, onboarding, self-hosting |

## The overview diagram

The README's diagram, plus the depth a README can't afford: subgraphs for trust/deployment boundaries, internal queues and workers, and every edge labeled with its protocol. Rules in [mermaid-diagrams.md](mermaid-diagrams.md) (§ "The full set for /docs").

Follow the diagram with the semantics prose — the three paragraphs every architecture doc must have:

- **Ownership**: "Each service owns its data. No service reads another's database."
- **Async boundary**: "A successful registration confirms the patient, its billing account and durable event intent. Kafka delivery and analytics follow asynchronously."
- **Failure semantics**: "A timeout does not mean that all previous work was rolled back."

Then the **honest rationale** paragraph when the shape is a choice, naming the rejected alternative (patient-management: "Microservices are an intentional learning choice… A modular monolith would be a simpler operational alternative for this small functional scope").

## Request flows

One `sequenceDiagram` per flow that defines the system — the flows a new engineer must understand before touching code. With `autonumber` so reviews and incidents can cite steps ("step 4 is where the deadline hits").

Pick flows by **failure value**, not by frequency: the flow with retries, timeouts, or partial-commit risk earns its diagram before a trivial CRUD does. A happy-path-only request section lies by omission.

## Event flows

Every async boundary gets its own diagram (see [mermaid-diagrams.md](mermaid-diagrams.md) § Event-driven flow). State explicitly, next to the diagram:

- The **delivery guarantee** (at-least-once, exactly-once-within-a-window…)
- The **dedup mechanism** and where it lives
- What happens after **N failed attempts** (DLQ? quarantine? alert?)

## Domain model

`classDiagram` of the entities that appear in more than one service or more than one argument. Cardinalities and notes carry the rules ("uniqueness enforced at DB level"). If the domain and the database differ materially (upsert keys, join tables), add the `erDiagram` — otherwise skip it: two drawings of the same model is duplication, not depth.

## Package boundaries

A code block tree with inline comments (the dForms README pattern), followed by the **dependency rules** as prose:

```
apps/
  web/            Next.js (App Router): public forms, admin, builder
  api/            NestJS: public + admin API, outbox worker, OpenAPI
packages/
  engine/         pure form logic: skip-logic, validation, scoring (no I/O)
  types/          zod contracts shared by web and api
  db/             Drizzle schema, migrations, seed, repositories
```

- **The web app reaches the API only over HTTP**, so the two deploy independently.
- **The engine is pure and shared**, so the client preview and the server verdict always agree.

Rules are sentences, not diagrams — the tree shows what exists, the rules say what may depend on what. Both.

## Invariants (the section agents consume first)

Numbered, single-sentence, verifiable rules. This is the highest-leverage section for agent-assisted work: an agent loading this document should be able to check a diff against `I1…I7` mechanically.

> **I1.** The web app reaches the API only over HTTP.
> **I2.** Scores are always recomputed on the server.
> **I3.** One submission per session, enforced twice: app-level upsert + unique index on `(form_id, session_id)`.
> **I4.** Every side effect goes through the outbox — no direct webhook/CRM call from a request handler.

Rules for writing them:

- One sentence each, present tense, no hedging ("should" = not an invariant).
- Each invariant must be **checkable** in a review or a test — if it can't be checked, it's a value, not an invariant.
- Where the enforcement lives (unique index, CI job, lint rule, code review), say it in the same line or right after.

## Data ownership and technology choices

- **Ownership table**: rows = services, columns = store, owns, may read. Gaps in "may read" are the architecture.
- **Trade-off table**: same three columns as the README pattern ([technical-patterns.md](technical-patterns.md)), but one row per *decision* — including the rejected alternatives ("REST is an alternative" belongs in the gRPC row's trade-off cell).
- Link the decisions log (`docs/decisions.md`, ADRs) instead of narrating history here.

## Writing for agents

Agents consume this document without its surrounding context:

- **Headings are addresses** — "Event flows" out of context says nothing; "Event flows: registration → analytics (Kafka)" survives a search snippet.
- **File paths are exact and in backticks** (`packages/engine/src/scoring.ts`) — an agent that reads a path acts on it.
- **No temporal noise**: no "currently", no "for now" — write claims that survive until someone edits them.
- **Cross-link with anchors**: `[see Invariants](#invariants)`, not "as mentioned above".
- Keep one topic per section; agents retrieve sections, not pages.
