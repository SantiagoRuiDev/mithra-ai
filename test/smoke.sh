#!/usr/bin/env bash
# Mithra CLI smoke test over a fake project.
set -euo pipefail

FRAMEWORK="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
T="${TMPDIR:-/tmp}/opencode/mithra-smoke-$$"
CLI="node $FRAMEWORK/bin/mithra.js"

rm -rf "$T"
mkdir -p "$T"
cd "$T"

cat > package.json <<'EOF'
{ "name": "fake-project", "scripts": { "test": "node -e 0", "lint": "echo LINT", "typecheck": "echo TS" } }
EOF

# 1. init: welcome banner, clean output, stack detection, skills per enabled modules
OUT=$($CLI init 2>&1)
echo "$OUT" | grep -q "Initialize Mithra AI Framework"
if echo "$OUT" | grep -qE "^  [+·] "; then echo "FAIL: init must not list files"; exit 1; fi
if echo "$OUT" | grep -qE "generated$"; then echo "FAIL: init must not announce generated files"; exit 1; fi
echo "$OUT" | grep -q "active modules: core, intake, git, docs, odd, tdd, seo, ui, security"
echo "$OUT" | grep -q "installed skills: 17"
test -f .mithra/config.yaml
test -f .mithra/core/CLASSIFICATION.md
test -f .mithra/modules/odd.md
test -f .mithra/modules/git.md
test -f .mithra/modules/intake.md
test -f .mithra/modules/docs.md
test -f .mithra/modules/seo.md
test -f .mithra/modules/marketing.md
test -f .mithra/roles/devops.md
test -f AGENTS.md
test -f .opencode/skills/spec-delta/SKILL.md
test -f .opencode/skills/api-design/SKILL.md
test -f .opencode/skills/tdd-cycle/SKILL.md
test -f .opencode/skills/tdd-cycle/writing-good-tests.md
test -f .opencode/skills/systematic-debugging/SKILL.md
test -f .opencode/skills/systematic-debugging/root-cause-tracing.md
test -f .opencode/skills/git-flow/SKILL.md
test -f .opencode/skills/context-intake/SKILL.md
test -f .opencode/skills/readme-design/SKILL.md
test -f .opencode/skills/readme-design/references/mermaid-diagrams.md
test -f .opencode/skills/brainstorming/SKILL.md
test -f .opencode/skills/brainstorming/builder-check-prompt.md
test -f .opencode/skills/brainstorming/scripts/server.cjs
test -f .opencode/skills/writing-plans/SKILL.md
test -f .opencode/skills/seo-audit/SKILL.md
test -f .opencode/skills/seo-audit/references/rankings-push.md
test -f .opencode/skills/schema/SKILL.md
test -f .opencode/skills/site-architecture/SKILL.md
test -f .opencode/skills/ai-seo/SKILL.md
test -f .opencode/skills/programmatic-seo/SKILL.md
test -f .opencode/skills/ui-ux-verify/SKILL.md
test -f .opencode/skills/accessibility-audit/SKILL.md
test -f .opencode/skills/security-audit/SKILL.md
test ! -e .opencode/skills/content-strategy        # marketing module disabled by default
test ! -e .opencode/skills/emails
test ! -e .opencode/skills/cold-email
test ! -e .opencode/skills/infra-deploy          # devops disabled → none
grep -q "profile: standard" .mithra/config.yaml
grep -q "pnpm run test" .mithra/config.yaml
grep -q "pnpm run lint" .mithra/config.yaml
grep -q "modules/odd.md" AGENTS.md
grep -q "Language Policy" AGENTS.md
grep -q "spec-delta/SKILL.md" AGENTS.md
grep -q "git-flow/SKILL.md" AGENTS.md
grep -q "context-intake/SKILL.md" AGENTS.md
if grep -qE "\bnpm\b" AGENTS.md .mithra/config.yaml; then echo "FAIL: npm found (must be pnpm)"; exit 1; fi
echo "ok init"

# 2. validate passes as-is
$CLI validate
echo "ok validate"

# 2b. odd: commit-first rule + human-approval wording present
grep -q "commit is the default documentation" .mithra/modules/odd.md
grep -q "commit is the default documentation" .mithra/core/CLASSIFICATION.md
grep -q "spec-delta" AGENTS.md
echo "ok odd-commit-first"

# 3. dependency/bogus module fails; enabling a module installs its skills
cp .mithra/config.yaml /tmp/config.bak
python3 - <<'EOF'
import re
s = open(".mithra/config.yaml").read()
open(".mithra/config.yaml","w").write(s.replace("  - tdd", "  - tdd\n  - nope"))
EOF
if $CLI validate 2>/dev/null; then echo "FAIL: bogus module must fail validation"; exit 1; fi
cp /tmp/config.bak .mithra/config.yaml
$CLI module enable ui
test -f .opencode/skills/ui-ux-verify/SKILL.md
test -f .opencode/skills/ui-ux-verify/scripts/capture.mjs
test -f .opencode/skills/accessibility-audit/SKILL.md
$CLI module enable marketing
test -f .opencode/skills/content-strategy/SKILL.md
test -f .opencode/skills/emails/SKILL.md
test -f .opencode/skills/cold-email/SKILL.md
test -f .opencode/skills/copywriting/SKILL.md
test -f .opencode/skills/cro/SKILL.md
test -f .opencode/skills/signup/SKILL.md
test -f .opencode/skills/onboarding/SKILL.md
test -f .opencode/skills/launch/SKILL.md
$CLI validate
echo "ok modules"

# 4. update preserves customizations
echo "# customized by the user" >> .mithra/modules/odd.md
OUT=$($CLI update 2>&1)
echo "$OUT" | grep -q "customized"
grep -q "customized by the user" .mithra/modules/odd.md
echo "ok update preserves"
rm .mithra/modules/odd.md # force a fresh copy in the next update
$CLI update >/dev/null
grep -q "customized by the user" .mithra/modules/odd.md && echo "FAIL: file was lost" && exit 1
test -f .mithra/modules/odd.md
echo "ok update restores"

# 5. hand-edited AGENTS.md is respected
echo "# MY VERSION" >> AGENTS.md
OUT=$($CLI update 2>&1)
echo "$OUT" | grep -q "hand-edited"
grep -q "MY VERSION" AGENTS.md
echo "ok AGENTS.md preserved"

# 6. --force regenerates
$CLI update --force >/dev/null 2>&1
! grep -q "MY VERSION" AGENTS.md
echo "ok --force regenerates"

# 7. multiple agents: adapters + skill targets
$CLI agent add claude-code cursor codex
$CLI update >/dev/null
test -f CLAUDE.md
test -f .cursor/rules/mithra.mdc
test -f .claude/skills/spec-delta/SKILL.md
test -f AGENTS.md
echo "ok adapters"

# 8. profiles
$CLI profile production
grep -q "profile: production" .mithra/config.yaml
grep -q "level: always" .mithra/config.yaml
test -f .opencode/skills/ui-ux-verify/SKILL.md
test -f .opencode/skills/security-audit/SKILL.md
test -f .opencode/skills/infra-deploy/SKILL.md
$CLI profile minimal --exact
grep -q "profile: minimal" .mithra/config.yaml
if grep -q "^  - odd" .mithra/config.yaml; then echo "FAIL: minimal should drop odd"; exit 1; fi
if grep -q "^  - seo" .mithra/config.yaml; then echo "FAIL: minimal should drop seo"; exit 1; fi
if grep -q "^  - ui" .mithra/config.yaml; then echo "FAIL: minimal should drop ui"; exit 1; fi
grep -q "^  - git" .mithra/config.yaml # branch discipline and intake stay on in every profile
grep -q "^  - intake" .mithra/config.yaml
grep -q "^  - docs" .mithra/config.yaml
echo "ok profiles"

# 9. skills: list, restore, preserve
$CLI module enable tdd >/dev/null
rm .opencode/skills/tdd-cycle/SKILL.md
if $CLI validate 2>/dev/null; then echo "FAIL: tdd module without its skill must fail"; exit 1; fi
$CLI update >/dev/null
test -f .opencode/skills/tdd-cycle/SKILL.md
$CLI agent remove claude-code >/dev/null && $CLI update >/dev/null
test -f .claude/skills/systematic-debugging/SKILL.md
test -f .opencode/skills/systematic-debugging/SKILL.md
echo "# mine" >> .opencode/skills/systematic-debugging/SKILL.md
$CLI update >/dev/null
grep -q "# mine" .opencode/skills/systematic-debugging/SKILL.md
echo "ok skills"

# 10. corrupted config fails validate
cp .mithra/config.yaml /tmp/config.bak
echo "profile: [[[" >> .mithra/config.yaml
if $CLI validate 2>/dev/null; then echo "FAIL: corrupted config must fail"; exit 1; fi
cp /tmp/config.bak .mithra/config.yaml
echo "ok corrupted config"

# 11. remove/uninstall: removes Mithra, preserves foreign content
mkdir -p .opencode/skills/my-own && echo "x" > .opencode/skills/my-own/SKILL.md
echo "# mine" >> .mithra/modules/tdd.md
$CLI remove 2>remove.warn
grep -q "# mine" .mithra/modules/tdd.md                                     # customized preserved
test -f .opencode/skills/my-own/SKILL.md                                   # foreign skill untouched
test ! -e .opencode/skills/spec-delta/SKILL.md                             # Mithra skill file gone
test ! -e .opencode/skills/api-design/SKILL.md
test ! -e .opencode/skills/git-flow/SKILL.md
test ! -e .opencode/skills/context-intake/SKILL.md
test ! -e .opencode/skills/readme-design/SKILL.md
test ! -e .opencode/skills/brainstorming/SKILL.md
test ! -e .opencode/skills/writing-plans/SKILL.md
test ! -e .opencode/skills/seo-audit/SKILL.md
test ! -e .opencode/skills/accessibility-audit/SKILL.md
test ! -e .opencode/skills/content-strategy/SKILL.md
test -d .opencode/skills                                                   # survives: foreign content inside
test -d .mithra                                                            # preserved file inside
$CLI remove --force 2>/dev/null
test ! -e .opencode/skills/systematic-debugging                            # preserved → force removes it
test ! -e .mithra                                                          # now empty → pruned
test -f .opencode/skills/my-own/SKILL.md                                   # foreign content is never touched
$CLI remove 2>/dev/null | grep -q "No Mithra traces"
echo "ok remove"

rm -rf "$T"
echo "SMOKE OK"
