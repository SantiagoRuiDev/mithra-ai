# Mermaid Diagrams for READMEs

GitHub and GitLab render Mermaid natively from ` ```mermaid ` fenced blocks. Diagrams earn their place when they encode *structure or flow that prose would take ten lines to say*. One diagram, one message.

## The architecture flowchart (the workhorse)

From the patient-management README — one node per service/store, cylinder shapes for databases, edge labels naming the protocol:

````markdown
```mermaid
flowchart LR
    Client[Client / Swagger] --> Gateway[API Gateway]
    Gateway -->|HTTP login / JWT validation| Auth[Auth service]
    Gateway -->|HTTP CRUD| Patient[Patient service]
    Gateway -->|HTTP summary| Analytics[Analytics service]
    Auth --> AuthDB[(Auth PostgreSQL)]
    Patient --> PatientDB[(Patients + durable work)]
    Patient -->|gRPC account creation| Billing[Billing service]
    Billing --> BillingDB[(Billing PostgreSQL)]
    Patient -->|Protobuf events| Kafka[Kafka]
    Kafka --> Analytics
    Analytics --> AnalyticsDB[(Analytics PostgreSQL)]
```
````

Why this one works:

- **`LR` direction** for pipelines: systems read left→right like a request flows.
- **Edge labels carry the protocol** (`HTTP CRUD`, `gRPC account creation`, `Protobuf events`) — the transport is part of the architecture.
- **Databases use the cylinder shape** `[( )]`, so persistence is visible at a glance.
- **Same-layer nodes on the same level**: readers can trace a request without hunting.

Always follow with the narrative the diagram can't show (ownership, async boundaries, failure semantics) — see [technical-patterns.md](technical-patterns.md).

## Choosing the diagram type

| Type | Use for | Signature |
|------|---------|-----------|
| `flowchart LR` | System architecture, request paths, data pipelines | `A[Service] -->|label| B[(DB)]` |
| `flowchart TB` | Hierarchies with depth: module layers, decision trees, folder-level structure of a runtime | `A[Parent] --> B[Child]` |
| `sequenceDiagram` | Interactions across services where order and retries matter (auth handshake, outbox delivery) | `A->>B: POST /login` |
| `stateDiagram-v2` | Lifecycles: order status, submission state, subscription phases | `[*] --> Draft` |
| `classDiagram` | Domain model: entities, relationships, cardinalities (in `ARCHITECTURE.md`) | `Patient -->-- Account : owns` |
| `erDiagram` | Persistence shape: tables, keys, relations — when data, not behavior, is the point | `PATIENT ||--o{ ACCOUNT : has` |
| `graph` vs `flowchart` | Prefer `flowchart` — `graph` is the legacy alias with fewer shapes | — |

Do **not** use Mermaid for what a code block says better: directory trees (`apps/`, `packages/` with inline comments), command sequences, config samples.

## Sequence diagram (request flow)

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant G as Gateway
    participant A as Auth service
    C->>G: POST /login
    G->>A: validate credentials
    A-->>G: JWT
    G-->>C: 200 + JWT
    C->>G: GET /patients (Bearer)
    G->>G: verify JWT
    G-->>C: 200 patients
```

- `autonumber` gives readers stable step references to cite ("step 4 fails when…").
- `-->>` for responses, `->>` for requests: dashed arrows make request/response legible.
- Use it when the *order and alternatives* matter (timeouts, retries, fallbacks); use the flowchart when only topology matters.

## State diagram (lifecycle)

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Published: publish
    Published --> Closed: close
    Closed --> [*]
```

Label the *transitions* (the events that cause them), not just the states.

## Style rules

- **≤ 12 nodes.** Past that, split into two diagrams (request path / data path) or move the full map to `docs/architecture.md` and keep a zoomed slice in the README.
- **Every meaningful edge gets a label.** Unlabeled edges are fine only between obviously-adjacent nodes (`Kafka --> Analytics`).
- **Consistent naming**: pick one vocabulary (service names as in the code) and don't abbreviate differently per node.
- **Highlight what matters with styling** only when there's one thing to say: `classDef focus fill:#e8f5e9,stroke:#2e7d32;` then `class Billing focus;`. At most one focus group per diagram.
- **One takeaway per diagram.** If a second takeaway matters, it's a second diagram.

## Syntax pitfalls (these break rendering)

- Wrap labels containing spaces, parentheses, commas, or quotes in double quotes: `Billing["Billing (gRPC server)"]`.
- The cylinder shape `[( )]` conflicts with parentheses inside the label — combine both fixes: `DB[("PostgreSQL")]`.
- The fence must be exactly ` ```mermaid ` with no leading spaces; a stray indent renders raw text.
- `end` as a node id terminates subgraphs — rename it (`endState`).
- Special characters that need escaping: `;`, `#`, `%%` (comment), and `{}` inside labels.
- Avoid `/click`, `/subgraph` and exotic features unless you test them on GitHub — the renderer supports a subset, and old cached renders can lag the live library.
- **Verify before shipping**: paste the block into [mermaid.live](https://mermaid.live) or open the pushed file on GitHub. A broken diagram shows raw source and undermines the whole section.

## Sizing and placement

- Architecture diagram lives under the `## Architecture` heading, immediately followed by the narrative.
- Keep the README's diagram **zoomed to the boundary the reader cares about** (how services talk), not the internal class structure of one service — that belongs in the linked architecture doc.
- For monorepos, a `flowchart TB` of *runtime* dependencies between packages (web → engine, api → db) is often more valuable than a folder tree, because it shows what can be deployed independently.

---

# The full set for /docs

The README holds **one** architecture diagram. The architecture document is where the complete Mermaid set lives, at full depth. Each diagram type answers a different question — pick by question, not by decoration.

## Layered architecture (structure by depth)

When the system has layers or deploy groups, wrap the flowchart in **subgraphs** so boundaries are drawn, not implied:

````markdown
```mermaid
flowchart TB
    subgraph edge["Edge (public)"]
        RP[Reverse proxy / TLS]
        WEB[Web app]
    end
    subgraph core["Core (private network)"]
        API[API server]
        WORKER[Outbox worker]
    end
    subgraph data["Data"]
        PG[(PostgreSQL)]
        S3[(Object storage)]
    end
    RP --> WEB
    WEB -->|HTTP only| API
    API --> PG
    API --> S3
    WORKER --> PG
```
````

- Title the subgraphs by *deployment or trust boundary* (public / private, sync / async) — that's the line incidents and security reviews care about.
- Edge labels name the rule that holds across the boundary (`HTTP only`, `signed URLs`).
- This is also the pattern for monorepo package graphs: one subgraph per deployable, arrows as allowed dependencies.

## Event-driven flow (async semantics)

Async boundaries deserve their own diagram — the failure mode ("did my message get delivered?") is invisible in a static architecture map. Two patterns, pick one per flow:

**Sequence with async arrows** — when ordering and retries matter:

```mermaid
sequenceDiagram
    autonumber
    participant API as API
    participant OB as Outbox
    participant K as Kafka
    participant AN as Analytics
    API->>OB: enqueue event (same tx)
    OB-->>K: deliver, retry with backoff
    K-->>AN: consume (at-least-once)
    AN->>AN: dedup by event id
```

**Flowchart with the broker in the middle** — when routing matters more than timing:

```mermaid
flowchart LR
    PUB[Publishers] -->|envelope v1| TOPIC{{Kafka topic}}
    TOPIC --> C1[Consumer A]
    TOPIC --> C2[Consumer B]
    C1 --> OKQ{{ack}}
    C1 -->|after N attempts| DLQ{{DLQ}}
```

Rules for event diagrams:

- **Draw the delivery guarantee** (`at-least-once`), the dedup point, and the DLQ — if they exist and aren't drawn, readers assume stronger guarantees than reality.
- Dashed arrows `-->>` are async/returns; reserve `->>` for synchronous calls. Consistency across all sequence diagrams in the doc.
- Name the envelope/schema version on the edge (`envelope v1`) — schema evolution is the #1 hidden coupling.

## Class diagram (domain model)

For the entities the whole team argues about — invariants become visible:

```mermaid
classDiagram
    class Patient {
        +UUID id
        +string fullName
        +validate() void
    }
    class Account {
        +UUID patientId
        +string status
        +isIdempotentFor(id) bool
    }
    Patient "1" --> "0..1" Account : owns
    note for Patient "Uniqueness enforced at DB level"
```

- **Cardinality on every relation** ("1" → "0..1") — it encodes the business rule.
- Methods in the diagram are the *important* operations only (validate, dedup, transition); a class box with 15 accessors is noise.
- Visibility markers: `+` public, `-` private, `#` protected, `~` generic (e.g. `+List~Submission~ answers`).
- `note for X "..."` carries the rule prose can lose ("Uniqueness enforced at DB level").
- If the model exceeds ~8 classes, diagram the *core* and link the full one; the README-level audience needs the spine, not the exhaust.

## erDiagram (persistence shape)

When the point is tables and keys rather than behavior:

```mermaid
erDiagram
    PATIENT ||--o| ACCOUNT : "has"
    PATIENT ||--o{ SUBMISSION : "makes"
    SUBMISSION {
        string form_id FK
        string session_id
        int score
    }
```

- Use `classDiagram` for the domain and `erDiagram` for the database only when the two genuinely differ (e.g. upsert keys, join tables) — drawing both for the same model is duplication.

## Composition rules for the architecture doc

- **Each diagram answers one question**: How does a request travel? Who owns which data? What happens when the broker is down? Write the question as the heading, the diagram as the answer, and 2–4 sentences of semantics after it.
- **Diagrams must agree with each other.** Node names, service names, and event names are the same strings across every diagram and the prose. An agent reading three diagrams with three different names for the same service will trust none.
- **Failure paths are diagrams too**: a retry/outage flow is worth more than a happy-path diagram in a system with async delivery.
- Number the invariants the diagrams encode (see the skill's `/docs` rules) so prose, diagrams, and tests reference the same identifiers (`I1`, `I2`…).
