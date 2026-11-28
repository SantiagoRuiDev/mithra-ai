---
id: git
short: Branch strategy, PR and merge discipline (GitFlow)
summary: Branch and integration discipline for every change — GitFlow as the default model (feature/release/hotfix), when a PR is required, and merge/push/tag only with human authorization.
triggers:
  - any task that will end in a commit, branch, merge, PR, or tag
  - deciding where a change belongs (feature vs release vs hotfix)
  - preparing or stabilizing a release
depends_on: []
skills:
  - git-flow
---

# Git

Branch discipline is not optional and is not a profile extra: it applies from the first task, in every profile.

- Every change starts from the right base branch and integrates through the right path (GitFlow default: feature → `develop`, release → `main` + `develop`, hotfix → `main` + `develop`).
- **Never commit directly to `main` or `develop`.** Shared branches receive code only through merges of properly named branches or reviewed PRs.
- Which branch to create, from where, and the exact merge path — that lives in the `git-flow` skill. Load it whenever you create a branch, merge, open a PR, or tag.
- If the repo already follows a different established flow (GitHub Flow, trunk-based), follow it — never mix models in one repo.
- Merge, push, tag, and branch deletion are external actions: explicit human authorization, always (`commits.mode: manual`).
