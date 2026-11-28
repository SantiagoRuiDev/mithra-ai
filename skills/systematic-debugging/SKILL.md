---
name: systematic-debugging
description: "Root-cause investigation before any fix: trace backward through the call chain, form one verifiable hypothesis per iteration, and add defense-in-depth at the source. Use for any bug, test failure, or unexpected behavior before proposing fixes."
---

# Systematic Debugging

## Overview

**Core principle:** always find the root cause before attempting fixes. Symptom fixes are failure.

## The iron law

```
NO FIXES WITHOUT ROOT-CAUSE INVESTIGATION FIRST
```

If you have not completed investigation, you cannot propose a fix.

## When to use

Any technical issue: test failures, unexpected behavior, build errors, integration mismatches. Symptom-level patches ("add a try/catch there", "reset the state here") are how bugs survive.

## Phase 1 — investigate

1. **Reproduce** deterministically: a command, a test, a request. If you cannot reproduce it, you are not debugging yet — you are guessing.
2. **Trace backward** through the call chain until the original trigger — bugs often manifest far from their source. Follow [root-cause-tracing.md](root-cause-tracing.md).
3. **One hypothesis per iteration.** State it concretely ("the client sends the date in local time"), predict what you will observe, then verify. Never change two things between observations.

## Phase 2 — fix at the source

Fix the trigger, not the symptom. Then add layers so the class of bug cannot recur: input validation at the boundary, invariant assertions, fail-fast defaults. Follow [defense-in-depth.md](defense-in-depth.md).

## Phase 3 — prove it

- The regression test fails before the fix and passes after (pair with `tdd-cycle`).
- Re-run the full suite (`pnpm test`) and report any other failure you saw, by name.
- Report: root cause in one line, the fix, the defense layers added, and the evidence (command → output).
