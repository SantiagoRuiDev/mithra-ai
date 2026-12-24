# Commercial README Patterns

Patterns for presenting a product inside its repository, taken from the dForms README ([Dapta-Tech/dapta-forms](https://github.com/Dapta-Tech/dapta-forms)). The goal: a visitor understands what the product is, sees it working, and can run it — all within one scroll.

## Anatomy, top to bottom

| # | Block | What it does |
|---|-------|--------------|
| 1 | Centered wordmark | Brand first; `<picture>` with light/dark variants so it works on both GitHub themes |
| 2 | One-liner tagline | One bold sentence: category + the three things it does |
| 3 | Supporting line | What you do with it + the one deployment promise ("Self-host it anywhere") |
| 4 | Badge row | CI, license, stack versions, node version, PRs welcome — metadata at a glance |
| 5 | Nav links | `Website · Quickstart · Self-hosting · Contributing` — anchors into this README |
| 6 | "What is X?" | One bold definition sentence + one paragraph of substance |
| 7 | Hero screenshots | 2 images side by side with captions |
| 8 | Demo video | Optional, one attachment |
| 9 | Features table | Grouped capability rows |
| 10 | Screenshots | 6–8 captures, 2 per row, each with a bold title + one-line description |
| 11 | Quickstart | Clone → install → run in 3 commands; then what to open |
| 12 | Dev modes / config / scripts tables | The developer surface, still scannable |
| 13 | Deploy, docs, contributing, license | Everything deeper lives in linked docs |

Everything before the first `##` heading is a **marketing block**: keep it under ~10 rendered lines.

## The one-liner and the definition

Two different jobs — do not merge them:

- **Tagline (block 2)**: compresses the product into one line. Formula: `[category] that [verb 1], [verb 2] and [verb 3]` → "Open-source forms that qualify, score and route your leads." Verbs are the product's core loop, in order.
- **Definition (block 6)**: starts with a **bold sentence** a newcomer can repeat ("**dForms is a form builder for teams that sell.**"), then one paragraph: the user journey in plain words, then one sentence of stack honesty (monorepo, Next.js + NestJS, Postgres or SQLite) — engineering facts, not marketing.

## Features table

Two columns, no header text in them: bold **group name** left, dense description right.

| | |
|---|---|
| **Build** | 13 question types, live WYSIWYG canvas, desktop and mobile preview. |
| **Logic** | Show/hide conditions, hidden fields from `?param=value`, a visual map of the whole flow. |
| **Score and route** | Points per option, score ranges mapped to outcomes, booking steps per outcome. |

Rules:

- 8–12 rows; each row is a capability *group*, ordered by what the user does first.
- Lead with concrete nouns and counts ("13 question types"), not adjectives ("powerful").
- Code terms (`?param=value`) in backticks — technical credibility without leaving the marketing tone.
- The last rows may carry operations features (analytics, sharing, spam protection) — users evaluate those too.

## Screenshots

HTML tables give image + caption pairs GitHub renders compactly:

```html
<table>
  <tr>
    <td width="50%"><img src="docs/images/builder.png" alt="Builder: question list, live canvas and settings" /><p><b>Build.</b> Questions, live canvas and per-question settings.</p></td>
    <td width="50%"><img src="docs/images/logic.png" alt="Logic map with three scored outcomes" /><p><b>Logic.</b> The whole flow on one canvas.</p></td>
  </tr>
</table>
```

- **Alt text describes the image content** ("Builder: question list, live canvas and settings"); the caption tells what it *means* ("**Build.** Questions, live canvas…"). Both are required.
- One bold word titles each capture — the feature name it demonstrates.
- A trailing `<sub>` footnote keeps honesty visible: *"The brand in these screenshots is fictional, and so are the respondents."*
- If captures don't exist yet, ship the table structure with placeholders and list the captures needed — never fake them.

## Quickstart

The commercial quickstart optimizes for **zero-friction first run**:

```bash
git clone <repo> && cd <repo>
pnpm install          # Node >= 20.9, pnpm >= 10
pnpm dev              # builds packages, seeds a SQLite DB, starts both apps
```

Then a short "Then open:" list — web URL, demo form path, admin path, API health URL, docs URL. One line of relief after the commands: *"No Docker, no Postgres, no accounts. The database is a file, email is log-only."*

Follow with a **modes table** when a heavier-but-faithful option exists:

| Mode | Command | Database | Use it for |
|---|---|---|---|
| **Fast** | `pnpm dev` | SQLite file | Zero-infra onboarding |
| **Parity** | `pnpm dev:pg` | Postgres in Docker | Same engine as CI and production |

Inline the known friction: "If port 5432 is taken, run `PG_PORT=5433 pnpm dev:pg`."

## Configuration and scripts tables

| Variable | Default | What it does |
|---|---|---|
| `DATABASE_URL` | `file:./.data/dev.db` | A `postgres://` URL switches to Postgres |

| Command | What it does |
|---|---|
| `pnpm dev` | Build packages, migrate and seed, run web and api |

- Every row must be true *now*; generate from `.env.example` / package.json, don't transcribe from memory.
- "Every variable has a safe default; `.env.example` documents all of them" — one sentence, then the table only picks the interesting ones.
- Add the warning the reader will otherwise hit: "`NEXT_PUBLIC_*` values are frozen into the image at build time."

## Where commercial ends

A commercial README still needs a spine of trust, in this order:

1. **Docs table** — `Document | For` (self-hosting, architecture, contributing, security policy).
2. **Contributing summary** — the 3–4 rules that get a PR merged (commit signing, conventional titles, CI green).
3. **A section for the internal team** — branch/merge/release rules that only make sense to them, clearly last.
4. **License** — link, not essay.

Anything longer than that belongs in the linked docs, not the README.
