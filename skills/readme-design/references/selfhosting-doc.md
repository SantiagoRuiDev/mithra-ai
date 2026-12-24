# Self-Hosting Document (SELF-HOSTING.md)

Deploy and operate the system on your own infrastructure. The README's quickstart gets a developer a *dev* environment; this document gets an operator a *running service* — images, environment, proxy, upgrades, rollback, troubleshooting. Written for whoever runs it: dry, command-driven, every claim verifiable.

## Structure

| # | Section | Content |
|---|---------|---------|
| 1 | Scope statement | What this covers ("Docker deployment on a single host"), what it assumes, what it doesn't (Kubernetes charts, managed-marketplace installs) |
| 2 | Requirements | CPU/RAM floor, versions, network assumptions — before any command |
| 3 | Deployment architecture | Mermaid `flowchart` of the running topology: containers, volumes, networks, trust boundaries |
| 4 | First deploy | Build/pull → configure → migrate → run → verify, as an ordered checklist |
| 5 | Environment reference | The complete variable table — the README table links here |
| 6 | Reverse proxy and TLS | One worked example (Caddy or nginx) + the header/redirect requirements |
| 7 | Integration options | Auth, email, storage, captcha — per-option table (empty = safe fallback) |
| 8 | Upgrades and rollback | The sequence with the backup step drawn in — and what breaks if skipped |
| 9 | Troubleshooting | Symptom → cause → fix table |
| 10 | Security notes | What must never be exposed; what to check before going public |

## The deployment diagram

A `flowchart TB`/`LR` of what actually runs: containers as nodes, **volumes** as cylinders, the reverse proxy at the edge, and the trust boundary as a subgraph (see [mermaid-diagrams.md](mermaid-diagrams.md) § Layered architecture). It differs from the README's architecture diagram: this one shows *runtime* — ports, volumes, one-shot jobs (migration), what talks to the internet.

```mermaid
flowchart LR
    INET[Internet] --> RP[Reverse proxy :443]
    subgraph docker["Docker network (private)"]
        RP --> WEB[web :3000]
        RP --> API[api :4000]
        WEB -->|HTTP| API
        MIG[migrate one-shot] --> PG
        API --> PG[(PostgreSQL volume)]
        API --> S3[(Object storage)]
    end
```

Pair it with the operational semantics: which container owns which volume, what happens when the migration job fails mid-way, and which services must never be published (`bind to loopback or the private network; only the proxy is public`).

## First deploy

An ordered checklist where each step's verification is in the step:

- [ ] `docker compose -f docker-compose.prod.yml up -d postgres` → check: `pg_isready` inside the network
- [ ] Configure `.env` from `.env.example` → check: `docker compose config` reports no errors
- [ ] Run migrations (one-shot) → check: exit code 0, "N migrations applied" in the log
- [ ] Start web + api → check: `/health` returns `{"status":"ok"}` through the proxy
- [ ] Create the admin / first account → check: sign-in works from the public domain

State the restore-from-scratch command near the top — operators delete state early and often, on purpose.

## Environment reference

The complete table, generated from `.env.example` — this is the document the README's summary table links to. Columns: **Variable | Default | What it does**.

- Include the *interaction* rules prose can't show in a row: "`NEXT_PUBLIC_*` values are baked at build time — set `API_URL` per environment when one image is promoted across stages."
- Include the **enabling condition** per integration: "`HUBSpot_TOKEN` + `STORAGE_BUCKET`: both empty → the feature stays off and the app runs with safe fallbacks" — the empty-default design is a feature; document it as one.
- Never print a real credential; document the *shape* (`postgres://user:pass@host:5432/db`).

## Reverse proxy and TLS

One complete, copy-pasteable example (Caddy: 4 lines; nginx: a commented block), then the requirements as a short list: proxy `Host` correctly, forward `X-Forwarded-For`/`X-Forwarded-Proto` (attribution and rate-limiting depend on it), WebSocket upgrade where applicable, redirect HTTP→HTTPS, and the health-check path excluded from auth.

## Upgrades and rollback

The sequence, with the point of no return marked:

1. Back up the database **before** pulling the new image (`pg_dump` to a mounted volume).
2. Pin the image tag being deployed (`app:1.14.2`, never `:latest`).
3. Pull, run migrations, start — in that order; **the old image against new migrations is the state that breaks rollback**. If migrations already ran, rollback = restore the backup, not revert the image.
4. Watch the signals before announcing done: health endpoint, error rate, the one metric the release touches.

State what each upgrade assumes (the previous version, the schema) and what the rollback *is* (restore backup + previous tag).

## Troubleshooting

Symptom → cause → fix, one row per failure an operator will actually hit. Ordered by how early they appear:

| Symptom | Likely cause | Fix |
|---|---|---|
| `/health` unreachable from outside | Proxy routes to the wrong port | Match the published port, check the Docker network |
| Login loops back to the form | `PUBLIC_APP_URL` unset or wrong scheme | Set the public URL; restart web |
| Emails never arrive | `EMAIL_PROVIDER=log-only` (default) | Set `smtp`/`http` + credentials; see the env table |
| Migration job fails on start | DB volume from an older version | Check the migration log; restore backup, do not delete the volume |

The last row of every good troubleshooting table is the dangerous "fix" to *not* use: **"Delete the volume to bypass the error" is never the fix** — say so explicitly, the way patient-management does ("never delete its volumes to bypass a migration error").

## Security notes

The pre-public checklist: nothing but the proxy is published; demo seeds removed; admin paths behind auth; rate limiting at the proxy; secrets out of the image and out of logs; the one sentence about what this document does **not** harden (OS, disk, backups strategy — link the guide that does).
