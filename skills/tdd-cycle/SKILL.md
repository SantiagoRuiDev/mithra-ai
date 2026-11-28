---
name: tdd-cycle
description: "Governs the HOW of test-first: red-green-refactor with a contract/integration focus. Activate when new logic is non-trivial (parsers, calculations, state, contracts) or a bug has an identified reproduction; the mithra tdd module decides proportionality. Skip for styling, config, and glue code."
---

# TDD Cycle

## Overview

Write the test first. Watch it fail. Write minimal code to pass.

**Core principle:** if you did not watch the test fail, you do not know whether it tests the right thing.

**Focus: contract and integration tests.** Test the behavior other code depends on — public functions, API endpoints, schema rules — not internal private methods. One solid integration test that exercises the real path beats five unit tests over mocks.

## When to use

Mithra activates this skill by proportion, not habit (see `.mithra/modules/tdd.md`). Here it governs the **how**:

**Applies:**
- New features with non-trivial logic
- Bug fixes with a reproducible root cause (regression test mandatory)
- Refactors on contracts or interfaces others consume
- Public API endpoints and schema rules

**Skip:** styling, layout, config, glue without verifiable logic — validate by visual review or smoke, not tests.

Once activated, the process does not negotiate: if the work deserves a test, it deserves watching that test fail first.

## Red-Green-Refactor

### RED — write the failing test

One minimal test showing what should happen. Clear name, tests real behavior, one thing per test:

```ts
test("rejects an empty email", async () => {
  const result = await submitForm({ email: "" });
  expect(result.error).toBe("Email required");
});
```

Prefer real code over mocks; mock only unavoidable dependencies (network, clock, random).

### Verify RED — watch it fail (mandatory)

```sh
pnpm test path/to/file.test.ts
```

Confirm: it **fails** (not errors), the failure message is expected, and it fails because the feature is missing — not because of a typo. Test passes immediately? You are testing existing behavior — fix the test.

### GREEN — minimal code

The simplest implementation that passes. No features, no "improvements" beyond the test. Then run the **whole suite**, not just your file — `pnpm test` — and report every failure by name, including ones you did not cause. A red test you watched scroll past and did not mention is a report falsified by omission.

### Verify GREEN — watch it pass (mandatory)

Same command. Suite green, output clean.

### REFACTOR — clean up, stay green

Remove duplication, improve names, extract helpers. Tests stay green; no behavior added.

## Good tests

| Quality | Good | Bad |
|---------|------|-----|
| **Minimal** | One behavior. "and" in the name? Split it. | `test("validates email and domain and whitespace")` |
| **Clear** | Name describes behavior | `test("test1")` |
| **Intent-revealing** | Demonstrates the desired API | Obscures what the code should do |

When writing or changing any test, read [writing-good-tests.md](writing-good-tests.md) for the rules that keep tests honest:
- Name the production change that would make the test fail — before writing it
- Assert on real behavior, never on mock behavior
- Keep test-only code in test utilities, out of production classes
- Understand a dependency's side effects before mocking it

## Rationalizations

| Excuse | Reality |
|--------|---------|
| "Too simple to test" | Simple code breaks; the test takes 30 seconds |
| "I'll test after" | Tests written after pass immediately, which proves nothing — you never watched it fail |
| "Keep it as reference" | You will adapt it. That is testing-after. Delete means delete |
| "TDD slows me down" | TDD catches bugs before commit and lets you refactor without fear; "pragmatic" shortcuts mean debugging in production |

## Bug-fix loop

Reproduce the bug as a failing test first → watch it fail → fix → watch it pass → the test prevents the regression forever. Never fix a bug without a test.
