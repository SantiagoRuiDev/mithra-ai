# mithra docs-web

Single landing page for the Mithra framework, built with Nuxt 4 (static
generation). Not part of the published package; this directory is gitignored.

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

## Deploy

Static output — deployable to any static hosting (Vercel, Netlify, GitHub Pages):

```sh
pnpm generate   # output in .output/public
```

## Notes

- Aesthetic: monochrome terminal (blackice-inspired). Self-hosted Silkscreen
  pixel font (OFL) for the headline; system mono for the rest.
- The terminal demo animates client-side and falls back to the full output
  without JS or with `prefers-reduced-motion`.
- Verified end to end with REA browser captures (desktop, tall, and 390px mobile).
