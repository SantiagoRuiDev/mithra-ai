---
name: git-flow
description: "Git branching discipline for every change that ends in a commit: which branch to create (feature, release, hotfix), where it branches from and merges back, when a PR is required, and what never happens without human authorization. Use for any branch, merge, PR, tag, or release decision — not for writing the code itself."
---

# Git Flow

**Core principle:** every change lives on the right branch and integrates through the right path. Git history is the project's audit trail — a reader must be able to tell features, releases, and hotfixes apart without asking anyone.

## 0. Detect before you branch (30 seconds)

Do not impose a model blindly. Check the repo's existing convention first:

- `git branch -a` + `git log --oneline --graph -20` on the shared remote.
- PR requirements / protected branches in CI or platform config.

If the project already follows an established flow (GitHub Flow, trunk-based, GitFlow), **follow it** — never mix models in one repo. If there is no clear convention, GitFlow below is the default.

## 1. The model (GitFlow)

Two permanent branches:

- `main` — production. Every commit on it is a release, tagged with a version. Code never arrives directly.
- `develop` — integration. Finished features accumulate here for the next release; it is always slightly ahead of `main`.

Three temporary branch types:

| Branch | Branches from | Merges into | Name | Purpose |
|--------|---------------|-------------|------|---------|
| feature | `develop` | `develop` | `feature/<short-kebab>` | one coherent piece of new work |
| release | `develop` | `main` + `develop` | `release/<version>` | stabilize: QA, version bump, docs, release-only fixes |
| hotfix | `main` | `main` + `develop` | `hotfix/<short-kebab>` | urgent fix for live production |

Naming: lowercase, hyphenated, self-describing. Release/hotfix branches carry the version so the tag is obvious.

## 2. Deciding which branch

- **feature** — new functionality, or a bug fix that does not affect production and can wait for the next release.
- **hotfix** — the bug reproduces on `main` (live) AND cannot wait for the next scheduled release. Always branched from `main`, never from `develop`: the fix must be built on exactly what is live.
- **release** — `develop` is feature-complete for the target version and stabilization starts. Only stabilization commits allowed here; new features are forbidden (they wait in `develop` for the next cycle).
- Version bump (and changelog) happens at the moment a `release/*` or `hotfix/*` branch is cut — not earlier.

## 3. When a PR is required

- **Default:** push the branch and open a PR, so review and CI run before anything lands. Merging locally into a shared branch without review is forbidden unless the user explicitly asks for it.
- **Direct commits to `main` or `develop`: never.** Shared branches receive code only through merges of properly named branches or reviewed PRs.
- **Hotfix:** same rule — PR if the platform allows it fast enough; otherwise merge with `--no-ff` after explicit human authorization, and record why the PR was skipped.

## 4. Babysit the PR until green

Opening the PR is not the finish line — the change is delivered when the PR is green and reviewed:

- Watch CI on the PR. When a check fails, reproduce it locally, fix the cause, and push the update — never weaken a test or patch the pipeline to make it green.
- Answer review comments by fixing or by arguing with evidence; update the same PR instead of piling parallel branches.
- Merge, close, or re-request review happens only with explicit human authorization (§5).

## 5. Command sequences

Feature:

```sh
git checkout develop && git pull
git checkout -b feature/<name>
# ... coherent commits ...
git checkout develop && git merge --no-ff feature/<name>
git branch -d feature/<name>
```

In practice: push the feature branch and open the PR instead of the local merge.

Release:

```sh
git checkout -b release/<version> develop
# bump version, changelog, stabilization fixes only
git checkout main   && git merge --no-ff release/<version>
git tag -a v<version> -m "Release <version>"
git checkout develop && git merge --no-ff release/<version>   # double merge — never skip
git branch -d release/<version>
```

Hotfix:

```sh
git checkout -b hotfix/<name> main          # from main, never develop
# bump patch version, fix, coherent commits
git checkout main   && git merge --no-ff hotfix/<name>
git tag -a v<version> -m "Hotfix <version>"
git checkout develop && git merge --no-ff hotfix/<name>      # so the fix survives the next release
git branch -d hotfix/<name>
```

Exception: if a `release/*` branch is open, the hotfix merges into the release branch instead of `develop` (it reaches `develop` when the release finishes).

## 6. Rules that never bend

- **`--no-ff` on every merge into a shared branch** — the merge commit is the record that the feature/release/hotfix existed as a unit and makes reverts trivial.
- **One branch, one concern.** No unrelated commits on a feature branch.
- **Short-lived branches.** Days, not weeks; stale branches drift and merges become conflicts.
- **Tag every release on `main`** with an annotated semantic version — it is the rollback map.
- **Pull before branching** — features and hotfixes start from current shared state.
- **Merge, push, tag, and branch deletion are external actions: explicit human authorization, always** (consistent with `commits.mode: manual`). Present the integration options, wait for the choice.
- Commits in English, imperative mood, one concern per commit; the commit message documents the change.
- Never force-push to shared branches; discard work only on an explicit human request.

## 7. Deliverable

One short report: branch used and its base, integration path (PR or merge), suite status before integrating, what awaits human authorization, and residual risk. No ceremony beyond that.
