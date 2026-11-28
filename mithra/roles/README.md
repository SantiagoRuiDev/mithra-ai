# Roles

Development-cycle responsibilities. **A role does not imply a standalone agent**: by default the main agent covers Developer (implements) + QA (validates) + Tech Lead (orders) for simple and medium tasks.

Subagent activation is a decision of the *project profile*, not of the label's size. Single rule: if a task can be completed without subagents without losing quality, do it without subagents.

| Role | File | When it activates as its own entity |
|-----|-----|-----|
| Architect | `architect.md` | structural decisions with real dimensions and costs; specs/ADRs when the profile demands them |
| Tech Lead | `tech-lead.md` | coordinating N ≥ 2 dependent tasks; integration verdict on large deliveries |
| Developer | `developer.md` | parallelizable execution, or work outside the main agent's specialty |
| QA Engineer | `qa-reviewer.md` | high risk or validation requiring independence — not mandatory on every task |
| Reviewer | `reviewer.md` | full diff/branch review vs. criteria, without editing code |
| DevOps | `devops.md` | pipelines, deployments, secrets — always with human authorization |

Large deliveries can be reviewed by lenses — each domain role examines the same diff with its own focus, findings converge into one list (see `reviewer.md`).
