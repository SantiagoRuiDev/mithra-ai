---
name: security-audit
description: "Audit the security of changes: multi-tenant isolation, effective auth/authorization, input validation, secrets, data leaving the system, trust in external data, dependencies. Every finding is reproduced before being reported and leaves a rule that catches its return. Two modes: feature (one diff/change) or periodic (a time window). Use when implementing anything touching auth, tenants, new entry points, or integrations, or when the user requests an audit."
---

# Security Audit

**Core principle: no finding without reproduction, no fix without a rule.** An audit is a hypothesis: applying recommendations blindly breaks real flows (billing, onboarding, invitations). Every finding is verified before being reported, and every verified finding leaves something that prevents its return.

**Source of truth:** the project's architecture and conventions. The checklist is the generic floor; if the project defines its own authorization model, tenancy, or secret handling, those rule.

## When to use

- **Feature mode:** a change touching auth/authz, tenants/organizations, new public entry points, persistence/migrations, external integrations, or file/personal-data handling.
- **Periodic mode:** monthly or before a large release: audit the delta since last time.
- Does not replace functional verification: this skill audits *security properties*, not acceptance criteria.

## 1. Scope

**Feature:** the diff (BASE..HEAD) and its exposed surface:

- New entry points (endpoints, handlers, crons, webhooks, queue/job consumers, public tools).
- Changes to authorization checks, queries, migrations, or permission models.
- Data flows crossing a boundary (client→server, service→service, system→external: logs, telemetry, emails).

**Periodic:** everything above, over the accumulated delta.

## 2. Checklist (in order of exploitability)

1. **Authorization:** every server-side path re-checks permissions; the UI hiding an option is not a control. Object-level checks (can this user touch *this* resource?) — IDOR is the most common exploit.
2. **Tenancy:** cross-tenant access through manipulable IDs (path params, body fields, headers).
3. **Input:** external input validated and typed before touching the DB or shell; no string-built queries or commands.
4. **Secrets:** nothing in the repo, logs, error messages, or client bundles; env substitution in config (`{env:VAR}`), not literals.
5. **Data leaving the system:** uncontrolled URL fetch (SSRF), stack traces to clients, emails/reports carrying third-party data, telemetry with PII.
6. **Dependencies:** new deps reviewed for scope and maintenance; lockfile updated by the manager (`pnpm`), never hand-edited.

## 3. Every finding is reproduced

Reproduce → minimize → classify severity and impact → **then** report. A finding you cannot reproduce is a question, not a finding.

## 4. Every verified finding leaves a rule

Convert the finding into something that catches its return:

- a regression test (pair with `tdd-cycle`),
- a validation/invariant at the boundary,
- a documented convention in the contract (pair with `api-design`).

## 5. Report

```text
## Security audit: <scope>
Mode: feature | periodic
| Severity | Location | Finding | Reproduction | Rule added |
- Explicitly reviewed with no findings: <list> (with evidence)
- Residual risk: what was out of scope and why
```

At task closure inside the Mithra flow: if the change touches auth/tenant/payments, report specifically what you reviewed even with zero findings.
