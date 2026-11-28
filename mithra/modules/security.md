---
id: security
short: Attack surface, authenticity, secrets
summary: Reproduced findings before reporting — authorization per server-side path, untrusted inputs, secrets, and data leaving the system.
triggers:
  - auth, sessions, permissions, multi-tenancy
  - payments or sensitive data
  - new entry points, integrations, or dependencies
  - handling secrets or data leaving the system
depends_on: []
skills:
  - security-audit
---

# Security

When implementing in sensitive areas, ask before finishing the task:

- **Authorization on every server-side path**, not just the UI that hides it. Any cross-tenant access through a manipulable ID?
- **External inputs are not trusted**: validated and typed before touching the database or the shell.
- **Secrets**: nothing in the repo, nothing in logs, nothing interpolated into errors.
- **Data leaving the system**: uncontrolled URL fetch (SSRF), stack traces to the client, emails with third-party data.

On completion: if the change touches auth/tenant/payments, **report specifically what you reviewed** (with evidence) even when there are no findings. For a deeper sweep, run `security-audit` as an independent review — not as a default ritual.
