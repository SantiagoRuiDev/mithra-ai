# Third-party content

The following 13 skills are vendored from
[coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills)
(commit `2bf95edb4ebd37198ab7fd18b99ba95c2145ec64`), licensed under the
[MIT License](https://github.com/coreyhaines31/marketingskills/blob/main/LICENSE)
(Copyright (c) 2025 Corey Haines).
| Skill | Adaptations made by Mithra |
|-------|----------------------------|
| `seo-audit` | Context block extended to also read `.agent/context-sources.md` (intake); Related Skills marked bundled vs upstream. |
| `ai-seo` | Same as above. |
| `programmatic-seo` | Same as above. |
| `schema` | Same as above. |
| `site-architecture` | Same as above. |
| `content-strategy` | Same as above; description pointers to un-bundled skills (`copywriting`, `social`) removed. |
| `emails` | Same as above; description pointers to un-bundled skills (`onboarding`, `sms`) removed. |
| `cold-email` | Same as above; description pointers to un-bundled skills (`prospecting`, `sales-enablement`) removed. |
| `copywriting` | Same as above; description pointers to un-bundled skills (`copy-editing`, `offers`) removed. |
| `cro` | Same as above; description pointers to un-bundled skills (`popups`, `ab-testing`) removed. |
| `signup` | Same as above (no `references/` folder upstream). |
| `onboarding` | Same as above. |
| `launch` | Same as above; description pointers to un-bundled skills (`marketing-ideas`, `offers`) removed. |

The `evals/` folders of the upstream skills are not vendored (they belong to the
upstream repo's own CI). Content of the skills themselves is kept as close to
upstream as possible so future updates are easy to apply.

---

The following 2 skills are vendored from
[obra/superpowers](https://github.com/obra/superpowers)
([MIT License](https://github.com/obra/superpowers/blob/main/LICENSE),
Jesse Vincent). Upstream commit hash was not recorded at vendoring time;
upstream `main` (2026-10) is the reference.

| Skill | Adaptations made by Mithra |
|-------|----------------------------|
| `brainstorming` | Upstream hand-off to `superpowers:writing-plans` (not bundled) replaced with the Mithra hand-off: plan with per-task IDs (ODD) for multi-task deliveries, then execution under the active profile (`tdd-cycle` when the `tdd` module is enabled). Design-doc path `docs/superpowers/specs/` moved to Mithra's artifact home `docs/changes/`. Everything else kept as upstream. |
| `writing-plans` | Plan path `docs/superpowers/plans/` moved to `docs/changes/`. Plan header and execution hand-off: the upstream `superpowers:subagent-driven-development` / `superpowers:executing-plans` / `using-git-worktrees` references (not bundled) replaced with Mithra equivalents — task-by-task execution under `tdd-cycle`, subagents only for independent tasks with real parallelism advantage, whole-branch review per `review.level`. Everything else kept as upstream. |

The skill's runtime workspace for visual-companion sessions is `.mockups/`
(Mithra adaptation; upstream uses `.superpowers/brainstorm/`): project-local,
outside Mithra's own `.mithra/`, and `mithra remove` never touches it.
