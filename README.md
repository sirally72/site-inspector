# Site Inspector

Client-side webpage quality auditor. Paste HTML markup and get an automated audit of its structure, SEO, accessibility, and link quality — with a 0–100 score and a prioritized issue list. Nothing is sent to a server; everything runs in your browser.

## What it checks

- **Document structure**: `<title>` presence and length, meta description, character encoding, viewport meta tag, page language, canonical link
- **Headings**: `<h1>` presence, multiple `<h1>` warnings, heading-level skips (e.g. h1 → h3), full heading outline
- **Images**: total count and images missing `alt` text
- **Links**: internal vs external split, empty `href` attributes, links without anchor text
- **Markup**: duplicate `id` attributes, HTML parsing errors
- **Content**: word count and estimated reading time

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173)
npm run dev

# Run the test suite
npm test

# Type check
npx tsc -b

# Lint
npm run lint

# Production build
npm run build
```

Scripts:

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check then build to `dist/` |
| `npm test` | Run Vitest suite |
| `npm run lint` | Run oxlint |
| `npm run preview` | Preview the production build locally |

## Tech Stack

- React 19, TypeScript (strict mode)
- Vite, Tailwind CSS
- Vitest (jsdom), oxlint
- wouter for client-side routing

## How the score works

Each detected issue adds a weighted deduction (errors 15, warnings 7, info 2) from 100, clamped to 0–100. The score is a heuristic aid, not a guarantee of accessibility conformance or search-engine ranking.

## Limitations

- Client-side only: you paste markup to inspect. Live URL fetching is not supported because browsers block cross-origin requests (CORS) from a local dev server.
- Scores are heuristic; verify accessibility claims with dedicated assistive-technology testing.
- No accounts, history, or export beyond JSON download/copy.

## Security

No network requests are made. No credentials, API keys, or secrets are used or stored. Your markup never leaves your browser.

## License

MIT
