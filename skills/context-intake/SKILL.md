---
name: context-intake
description: "Context and task intake, run before planning or implementing any request: read the project's context-sources file first, then search only the documentation and MCP servers enabled for this project (never unrelated ones). On first run, inventory the repo docs and connected MCP servers, ask the user which ones to enable and what space or board to use, and save the answers. Use at the start of every new task or request."
---

# Context Intake

**Core principle:** consult the sources this project declared — not everything
available. Every new task starts by knowing where this project's truth lives.

## 0. The sources file

`.agent/context-sources.md` — the project's declared sources. It records:

- which repo documentation is authoritative (paths, one line each),
- which MCP servers are **enabled** for this project and what space/board to
  use on each, and which were **discarded**, with a one-line reason.

The file belongs to the project. Update it when the user changes a decision;
never enable or discard a source silently.

## 1. First run (the file does not exist)

1. **Inventory, do not query:** list the repo's documentation (README, `docs/`,
   `.mithra/`) and detect the MCP servers connected in this environment.
   Do not call any of them yet.
2. **Ask, concisely:** which documentation to treat as authoritative, which
   MCPs to enable for this project, and for each enabled one, which space,
   board or project corresponds. Present the MCPs you propose to discard so
   the choice is informed.
3. **Save:** create `.agent/context-sources.md` from the minimal structure —
   enabled and discarded sources, with the user's answers.
4. Continue to step 2 with the sources just saved.

## 2. Every later run (the file exists)

1. **Read `.agent/context-sources.md` first** — before anything else.
2. **Gather context from exactly those sources:** repo docs and enabled MCPs
   only. Never query discarded or unlisted servers for this task.
3. Look for tickets, specs and prior decisions related to the request.
4. **Stop and ask when:** key information is missing to start, or a ticket
   contradicts the actual code/state. Report contradictions quoting both
   sides — never resolve them silently and never start on an assumption.

## 3. Deliverable

A short context summary before planning or implementing: sources consulted,
what was found (ticket/spec reference + one-line summary each), and open
questions if any. If the needed context is already in the conversation, say so
in one line and move on — no ceremony.

## Minimal structure of the sources file

```markdown
# Context sources

<!-- Maintained by the context-intake skill. Enabled sources are the only ones
     consulted for new tasks; discarded sources are recorded so the decision is explicit. -->

## Documentation

- README.md — project overview and install

## MCP servers

| Server | Status    | Space / board              | Used for            |
| ------ | --------- | -------------------------- | ------------------- |
| notion | enabled   | Workspace "Acme" → Product | specs, tickets      |
| trello | discarded | —                          | not used in project |

## Notes

- (project conventions about sources)
```
