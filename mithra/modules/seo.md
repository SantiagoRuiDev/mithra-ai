---
id: seo
short: Discoverability — SEO, structured data, AI visibility
summary: Every web page ships discoverable by default (title/meta/canonical, headings, semantic HTML, alt texts, JSON-LD); audits and AI-search visibility on demand.
triggers:
  - any new page, route, or template in a web project
  - changes to metadata, sitemaps, redirects, or canonicals
  - explicit request for an SEO audit, schema work, or AI-search visibility
depends_on: []
skills:
  - seo-audit
  - schema
  - site-architecture
  - ai-seo
  - programmatic-seo
---

# SEO

Discoverability is part of the build, not a follow-up audit. The project's existing
SEO setup (meta components, sitemap config, structured data helpers) rules — extend
it, never reinvent it per page.

## Non-negotiable minimum for every page or route

- Unique `<title>` and meta description; one `<h1>`; headings in order.
- Self-referencing canonical; URLs decided once (lowercase, hyphenated, stable — a renamed public URL needs a redirect).
- Semantic HTML landmarks; meaningful `alt` on informative images.
- One relevant JSON-LD type when the page has a match (`schema` skill decides which).
- New routes reachable through internal links — no orphans.

## Beyond the minimum

- Full audits, ranking questions, migrations, indexation issues → `seo-audit`.
- Structured data design and validation → `schema`.
- Site hierarchy, navigation, URL patterns, migrations → `site-architecture`.
- Visibility in ChatGPT, Perplexity, AI Overviews → `ai-seo`.
- Templated pages at scale from data → `programmatic-seo` (guard against thin content: every generated page must earn its place).

The heavy skills load only when the work is initiative-sized; the minimum above
applies to every task without loading anything.
