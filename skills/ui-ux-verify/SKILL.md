---
name: ui-ux-verify
description: "Verify visible UI changes in the running app against the acceptance criterion: desktop + mobile screenshots via the bundled Playwright script, console and network error collection, plus a usability checklist (heuristics, states: empty/loading/error, accessibility minimums). Use after implementing a UI change or when a PR lacks visual evidence."
---

# UI/UX Verify

**Core principle:** UI evidence is looking at the screen, not assuming it "should work". Always against a test environment, never production.

**The project's design system rules** — this skill evaluates and extends what exists; it never imposes an outside aesthetic.

## Checklist

```
- [ ] 1. App running against test data
- [ ] 2. Test session (storage state), never real customer credentials
- [ ] 3. Desktop + mobile screenshots of affected routes
- [ ] 4. States covered: empty, loading, error, happy path with real data
- [ ] 5. Console clean (no new errors), network clean (no new 4xx/5xx)
- [ ] 6. Screenshots checked against the acceptance criterion
- [ ] 7. Heuristic pass (below) on any layout/flow change
- [ ] 8. Report
```

## 1. Capture (bundled script)

Start the dev server if it is not responding, then run the capture script bundled **with this skill**, relative to its own folder — `.opencode/skills/ui-ux-verify/` in OpenCode installs, `.claude/skills/ui-ux-verify/` in Claude Code:

```sh
node "<skill-folder>/scripts/capture.mjs" --out .captures --state e2e/.auth/user.json /dashboard /settings
```

Requires `playwright` in the project (`pnpm add -D playwright`). The script captures 1440×900 (desktop) and 390×844 (mobile) full-page screenshots, collects console errors, page errors, failed requests, and ≥400 responses, and exits non-zero if any problem was found — pipe it as evidence, do not re-state it from memory.

## 2. States

Every screen must define or explicitly excuse: **empty** (first visit), **loading**, **success**, **recoverable error**, **network error**, **no permissions**, **partial content**, and **not-found**. A state nobody designed gets discovered out of hours, with real data.

## 3. Heuristic pass (fast checklist)

- Visibility of system status: async actions have progress feedback and disable re-submit.
- Match with the user's language, not the data model's.
- Control and freedom: destructive actions confirm or offer undo; multi-step flows go backward.
- Consistency: same action looks the same everywhere; platform conventions respected.
- Error prevention: constraints early (formats, ranges, defaults) over error messages after.
- Recognition over recall: prefill, defaults, context stays visible.
- Minimalist aesthetic: one primary action per view.
- Error messages: human cause + concrete next action + preserved work.

## 4. Accessibility minimums

- Contrast ≥ 4.5:1 normal text, ≥ 3:1 large text.
- Fully keyboard navigable; focus always visible.
- Real labels on inputs (`<label for>` / `aria-label`); accessible names on icons.
- Never color-only state (color + icon/text); tap targets ≥ 44px; zoom not blocked.

## 5. Report

Cheap and concrete: list of screens verified (desktop/mobile), problems found with route + severity, and a one-line residual risk. Formal written reviews only when the user or profile asks.
