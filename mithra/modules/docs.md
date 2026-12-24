---
id: docs
short: README and repository documentation design
summary: When the task is creating or rewriting the repository README or the technical markdowns under /docs (architecture, developer onboarding, self-hosting) — first screen any reader understands (one-liner + short description), focus choice (commercial / technical / hybrid), Mermaid diagrams (one in the README, the full set in /docs), and install/run guides.
triggers:
  - creating, rewriting, or redesigning README.md or the repository's landing documentation
  - creating or updating markdowns under /docs — ARCHITECTURE.md, ONBOARDING.md, SELF-HOSTING.md, developer guides
  - presenting a project (open-source release, product repo) or documenting it for the team
  - adding a feature/service/script that changes what the README or /docs claims (features, architecture, setup)
depends_on: []
skills:
  - readme-design
---

# Docs

The README is the repository's front door: a non-technical reader must understand what this is within seconds, and a technical reader must reach a running copy without archaeology.

- The procedure — focus choice (commercial / technical / hybrid, the user decides), first-screen structure, Mermaid diagrams, trade-off tables, install/run guides — lives in the `readme-design` skill. Load it whenever the task is creating or rewriting a README or a `/docs` markdown.
- The one-liner + short description at the top is not negotiable: if the first screen needs project vocabulary to be understood, it fails.
- **Depth division**: the README holds one architecture Mermaid diagram and links out; `/docs` markdowns (ARCHITECTURE.md, ONBOARDING.md, SELF-HOSTING.md) are technical-only — for developers and agents — and carry the full diagram set, the invariant list, and the operational guides. The README never duplicates them.
- README and `/docs` updates accompany the change that makes them necessary: new feature → feature mention; new service → architecture diagram; new script → quickstart; new deploy path → self-hosting. Never let the docs drift from the repo they describe.
- Everything the docs document must be verifiable in the repo: real commands, real paths, no aspirational features, no secrets.
