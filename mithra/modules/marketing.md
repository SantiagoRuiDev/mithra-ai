---
id: marketing
short: Product marketing — landing pages, onboarding, email, launches
summary: Initiative-level product marketing — landing copy and conversion, signup/onboarding flows, email formats and sequences, launch GTM and content strategy. Loads on explicit request.
triggers:
  - writing or rewriting landing page, homepage, or pricing copy (headlines, promises)
  - a page, form, or flow is not converting and needs diagnosis
  - designing signup, registration, or trial-start flows
  - designing in-app onboarding, activation, or first-run experience
  - planning a product or feature launch or its go-to-market
  - explicit request to plan content, a calendar, or a content roadmap
  - designing or auditing automated email sequences or flows
  - B2B cold outbound campaigns or cadences
depends_on: []
skills:
  - copywriting
  - cro
  - signup
  - onboarding
  - launch
  - content-strategy
  - emails
  - cold-email
---

# Marketing

This module serves product-marketing initiatives, not everyday development: it
loads when the user explicitly asks for copy, conversion, signup/onboarding flow,
launch, content, or email work.

## Task routing

- Landing/homepage/pricing copy, headlines, promises → `copywriting`
  (claims must be supportable; input is diagnosed before editing).
- A page or form does not convert → `cro` (diagnose first, change one thing at a time).
- Signup/registration/trial flows (fields, steps, SSO, drop-off) → `signup`.
- First-run experience, activation, aha moments, empty states → `onboarding`.
- Launch planning, go-to-market, announcements, release notes → `launch`.
- Content planning, topic clusters, editorial priorities → `content-strategy`.
- Welcome, onboarding, nurture, win-back email flows → `emails`.
- B2B cold outbound: deliverability, cadences, follow-ups → `cold-email`
  (permission-based lifecycle email is `emails`, not cold outreach).

## Ground rules

- Ground every deliverable in the project's declared sources (`intake`):
  product context, audience, and existing positioning come from
  `.agent/context-sources.md` and the upstream skills' context file — ask only
  for what is missing.
- Marketing artifacts (copy, flows, sequences) are product surface: shipping
  them follows the same rules as any change — spec when contracts change,
  tests-first where logic is verifiable, `ui` for the pages themselves.
