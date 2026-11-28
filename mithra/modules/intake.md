---
id: intake
short: Context sources and task intake
summary: Before planning or implementing any request, consult the project's declared sources (.agent/context-sources.md) — never unrelated MCPs or docs.
triggers:
  - starting a new task or request, before planning or implementing
  - searching for tickets, specs, or project context
  - a new MCP server appears in the environment and it is unclear whether it belongs to this project
depends_on: []
skills:
  - context-intake
---

# Intake

Context intake is the first step of every task, in every profile.

- **Read the project's sources file first** (`.agent/context-sources.md`). On the
  first run it does not exist: inventory the repo's docs and the connected MCP
  servers, ask the user which ones to enable and what space/board to use, and
  save the answers — including the discarded ones.
- **Consult only what the file enables.** Doc paths and MCP servers listed as
  discarded are never queried, no matter how available they seem.
- The procedure — discovery, questions, contradiction handling — lives in the
  `context-intake` skill. Load it at the start of any non-trivial task.
- The sources file belongs to the project: update it when the user changes a
  decision, never silently.
