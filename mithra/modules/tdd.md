---
id: tdd
short: Test-first where it pays off
summary: Contract/integration tests first for non-trivial logic and reproducible bugs; systematic root-cause debugging; never as bureaucracy.
triggers:
  - non-trivial logic with verifiable output (parsers, calculations, state, contracts)
  - a bug with an identified reproduction
  - APIs or schemas other code will consume
depends_on: []
skills:
  - tdd-cycle
  - systematic-debugging
---

# TDD

Decide with judgment, not inertia:

- **Yes:** pure logic with edge cases, bugs to reproduce (a regression test is mandatory), contracts others will consume. Test-first there saves debugging and communication time.
- **No:** layout, styles, config, glue code. Forcing test-first there is ceremony without return.

## Rules

1. Confirmed bug: first the failing regression test, then the fix. A test that never failed proves nothing.
2. Debugging: one verifiable hypothesis per iteration, not "try a couple of changes and see".
3. Existing tests: do not delete, do not weaken assertions, do not silence types to make them pass. Fix the cause, or explain in the report why the test was wrong.

The `tdd-cycle` skill governs the how (red-green-refactor, contract/integration focus); `systematic-debugging` governs root-cause work when tests fail for reasons you do not yet understand.

TDD does not require ODD: bugs and self-contained logic follow test-first with no spec. When the ODD approval gate applies (medium/complex, public contracts), TDD execution starts after the human OK — the pairing is enforced by the profile, not by a hard dependency.
