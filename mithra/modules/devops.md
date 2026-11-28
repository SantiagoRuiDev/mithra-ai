---
id: devops
short: Pipelines, Docker hygiene, safe deploys
summary: The existing pipeline rules; Docker and migration hygiene; branch closure; deployment only with explicit human authorization.
triggers:
  - changes to the CI/CD pipeline
  - defining which checks run or stop running
  - build/deploy problems
  - Docker images, compose files, or DB migrations
  - production regressions or alerts surfaced after a change
depends_on: []
skills:
  - infra-deploy
---

# DevOps

- **Do not patch CI blindly and do not change the pipeline to "make it pass"**: identify the failing check, reproduce it locally, fix the cause.
- The checks in `config.yaml → validation.commands` must be reflected in (or be a subset of) what the project already runs in CI.
- **Deploy: always an explicit human step.** If CI auto-deploys and the user did not ask for a deploy, do not trigger or force it.
- Docker and migration hygiene, plus safe branch closure, live in the `infra-deploy` skill — apply it whenever the change touches images, compose, migrations, or the release flow.
- **Production feedback loop:** after a deploy, observe the change's signals; on regression, diagnose root cause and **propose** the fix (hotfix path when urgent). Mitigations are proposals — executing them is always a human decision.
