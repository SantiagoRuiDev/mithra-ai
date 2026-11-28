---
name: accessibility-audit
description: "Audit a UI change or a full surface against WCAG 2.2 AA: semantic HTML and landmarks, keyboard navigation with visible focus, ARIA only where HTML falls short, contrast, text alternatives, forms and errors, zoom/reflow. Every finding is reproduced (keyboard walk, axe-core, computed styles) before it is reported. Use when a change touches interface structure, a user reports an accessibility problem, or the profile demands an a11y pass before shipping UI."
---

# Accessibility Audit

**Core principle:** accessibility is a property of the running interface, not of the intent. A finding that cannot be reproduced with a keyboard walk, a computed style, or an audit tool output is a question, not a finding.

**Source of truth:** the project's design system and component library first — fix the shared component, not one instance. The generic rules below are the floor.

## 1. Scope

- **Feature mode:** the diff and the surfaces it touches (pages, dialogs, flows).
- **Surface mode:** a full route or component family, when the user reports a problem or before shipping a major UI change.

## 2. Checklist (in order of impact)

1. **Structure:** semantic HTML first — real `<button>`, `<a href>`, `<label>`, headings in order, landmarks (`header`, `nav`, `main`, `footer`) once. No `div`s with click handlers doing a button's job.
2. **Keyboard:** every interactive element reachable and operable by keyboard alone, in DOM order; visible focus everywhere (`:focus-visible`), no focus traps without an Escape route; skip link on long pages.
3. **ARIA:** only where HTML cannot express it. Prefer native elements; if ARIA is needed, roles/states (`aria-expanded`, `aria-current`, `aria-live`) must match the real behavior. An `aria-label` that contradicts visible text is a defect.
4. **Text alternatives:** meaningful `alt` on informative images, `alt=""` on decorative ones, no text baked into images that carries meaning.
5. **Contrast & zoom:** text ≥ 4.5:1 (large text ≥ 3:1), focus indicators visible, layout usable at 200% zoom and 320px width (WCAG 1.4.10 reflow) — no horizontal scrolling to reach content.
6. **Forms & errors:** real labels associated to inputs, errors announced (`aria-live` or focus management), error text explains how to fix — not just "invalid field".
7. **Motion & timing:** prefers-reduced-motion respected, no content flashing > 3 times/s, no time limits without a way to extend.

## 3. Verify, do not assume

- **Keyboard walk:** unplug the mouse, tab through the affected flow, and record where focus gets lost or trapped.
- **axe-core** (browser extension or `axe` in the project's test stack) on the affected routes; treat violations as findings, but verify each one manually — automated tools catch ~40% of WCAG issues.
- **Computed styles** for contrast and focus visibility claims; screenshots (`ui-ux-verify`) are not sufficient for keyboard behavior.

## 4. Every verified finding leaves a fix at the source

Fix the shared component or the pattern, not the instance. Where the project's component library is at fault, propose the library fix and note affected usages. Pair regression protection with `tdd-cycle` when the project has component tests.

## 5. Deliverable

A short report: scope audited, findings by severity with reproduction steps (what was pressed, what was expected, what happened), what was fixed at the source, and residual risk. Pair with `ui-ux-verify` for visual evidence.
