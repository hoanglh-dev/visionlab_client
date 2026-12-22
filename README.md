# VisionLab · Research portal

[Visit VisionLab](https://visionlab.ai.vn/) · Next.js · TypeScript · OpenNext

Researchers browse the lab’s publications, people and projects. Editors maintain those records in a dashboard. The same publication appears on its own page, in search results and on author profiles.

## Follow a publication

1. The [editor](pages/admin/publications/index.tsx) records the venue and DOI in separate fields.
2. The [API client](pages/api/publication.ts) sends the record to the lab backend.
3. The [detail page](pages/publication/%5Bid%5D.tsx) renders the research record on the server. [Redirects](lib/slugRedirect.ts) keep older URLs useful when titles change.

## Run locally

Use a local VisionLab API on port 8787. In a fresh clone, set `NEXT_PUBLIC_API_URL=http://127.0.0.1:8787/api` in `.env.local` before starting Next.js. Without an override, the app uses the live API.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000. Run `npx tsc --noEmit` and `npm run build` to check the application. An empty local database has no lab records or editor accounts.

## Deployment

The main application and the [www redirect](cloudflare/www-redirect/src/index.js) run as separate Workers. Production and staging use separate Wrangler configurations. The deployment scripts target live resources and are unnecessary for local development.
