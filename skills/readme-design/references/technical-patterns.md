# Technical README Patterns

Patterns for a README that works as internal documentation and a developer's first map of the system, taken from the patient-management README ([rafag6320/patient-management](https://github.com/rafag6320/patient-management)). The reader will run, review, or maintain this code; every claim must survive contact with the repo.

## Anatomy, top to bottom

| # | Block | What it does |
|---|-------|--------------|
| 1 | H1 + CI badge | Name and proof the checks pass |
| 2 | Scope paragraph | What this is, in one sentence + **what it deliberately does not do** |
| 3 | "Start here" links | The 2–4 documents that matter first, one line |
| 4 | Features | Bullet list, one capability per bullet |
| 5 | Architecture | Mermaid diagram + ownership/failure narrative |
| 6 | Technology choices and trade-offs | 3-column table, trade-offs named |
| 7 | Quick start | Prerequisites, commands, what to open, demo credentials |
| 8 | Verification | How to prove it works without reading all the code |
| 9 | Origin and attribution | Honest authorship: what came from where, what was added |
| 10 | Limits and further reading | Explicit non-goals + links to the deep docs |

No marketing block before the first section — the first paragraph *is* the pitch.

## The scope paragraph

One sentence of what it is, then scope stated **negatively**:

> Billing creates accounts; it does not implement invoices, payments, or balances. All demo data is synthetic.

This prevents the most common misread of the system. Negative scope is stronger than positive scope lists because readers assume features by default.

Follow with a **"Start here:"** line linking the highest-value docs (demo guide, API docs, releases). A reader should reach the important documents without scrolling.

## Features

Bullet list, one capability per bullet, written so another engineer can tell what's implemented:

- "Patient CRUD with validation, database uniqueness constraints and controlled errors."
- "Persistent billing accounts created through gRPC, idempotent by patientId."
- "Kafka events with a persistent, deduplicated historical count in analytics."

Each bullet names the *mechanism* (JWT gateway authorization, Flyway migrations, durable registration work), not the ambition. If a bullet can't point at code, it doesn't belong here.

## Architecture

The Mermaid flowchart is the map; the prose is what the map can't show. See [mermaid-diagrams.md](mermaid-diagrams.md) for syntax and the shape catalog.

After the diagram, write the 2–4 sentences that carry the semantics:

- **Data ownership**: "Each service owns its data."
- **Async boundary**: "A successful registration confirms the patient, its billing account and durable event intent. Kafka delivery and analytics follow asynchronously."
- **Failure semantics**: "A timeout does not mean that all previous work was rolled back."

Then, when the shape of the system is a *choice*, say why honestly — and name the alternative you rejected:

> Microservices are an intentional learning choice here: they expose network failures and consistency boundaries. A modular monolith would be a simpler operational alternative for this small functional scope.

This paragraph does more for trust than any diagram: it shows the architecture was decided, not defaulted.

## Technology choices and trade-offs

Three columns: **Technology | Use and reason | Trade-off**. One row per deliberate choice.

| Technology | Use and reason | Trade-off |
| --- | --- | --- |
| gRPC + Protobuf | Typed internal account-creation contract | Code generation, deadlines and RPC error handling add complexity; REST is an alternative |
| Kafka | Decouple registration from analytics and retry delivery later | Eventual consistency and redelivery require idempotent effects |

Rules:

- **The trade-off column is the point.** A row without a trade-off is a list item, not a decision record. Name what the choice costs, and the alternative where one exists.
- Cover the full stack honestly, including the test stack (JUnit/Mockito/"Mocks and H2 do not replace real PostgreSQL/Kafka checks") and infra emulation ("LocalStack only checks CloudFormation and a synthetic secret").
- End the section with a link to the deeper docs (architecture guide, environment guide, decisions log).
- 8–12 rows. More than that: split infrastructure into its own table or move to `docs/architecture.md`.

## Quick start

Requirements **before** commands, with versions bolded:

> Requirements: Git, **PowerShell 7**, Docker Engine with Linux containers, and **Docker Compose >= 2.24.4**.

Then the minimum command sequence, then what to open and how to sign in:

- Open [Swagger UI](http://127.0.0.1:44004/swagger-ui.html). The seed uses `testuser@test.com` / `password123`. **These are demo-only values, never production credentials.**
- State what the script does *and doesn't* touch: "Only the gateway is published, on loopback. The demo owns its containers and volumes and does not reuse your normal Compose data."
- Offer the stop/cleanup command inline — it's the second thing people need.
- Link the complete guide for edge cases (expected output, failure handling, migration adoption).

## Verification

The proof section, unique to technical READMEs:

- The exact commands to run the checks locally (`./scripts/verify.ps1 -WithContexts`, `./scripts/verify-system.ps1`).
- What CI runs and what it retains ("reports even if a check fails"), linked to the workflow file.
- The **test matrix** summarized in one sentence: what categories the tests cover ("validation, conflicts, roles, contracts, RPC deadlines, lost replies, duplicate events and restart recovery"), linked to the full matrix.
- Honest scope: "A green run verifies its commit and scenarios, not production readiness."

## Origin, limits, further reading

- **Attribution**: name the starting point, its author, and what was added afterwards. Do not claim authorship of borrowed material.
- **Limits**: bullets of explicit non-goals and known caveats — no real deployment claimed, no mTLS internally, retention/purge is future work, seed settings must not be exposed publicly. This is the section that stops an internal user from assuming guarantees that don't exist.
- **Further reading**: the doc index (architecture, decisions, registration semantics, recovery operations, roadmap) — one line of links, nothing more.

## Tone

Dry, precise, verifiable. No adjectives that can't be measured, no promises beyond the repo. If a sentence would embarrass the author during an incident, rewrite it.
