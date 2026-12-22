# VisionLab · Research portal

[![CI](https://github.com/hoanglh-dev/visionlab_client/actions/workflows/ci.yml/badge.svg)](https://github.com/hoanglh-dev/visionlab_client/actions/workflows/ci.yml)

[Visit VisionLab](https://visionlab.ai.vn/) · [API repository](https://github.com/hoanglh-dev/visionlab_api) · Next.js · TypeScript · OpenNext

Researchers browse the lab’s publications, people and projects. Editors maintain those records in a dashboard. The same publication appears on its own page, in search results and on author profiles. The lab is CVAR Lab, the Computer Vision and AI Research Group at FPT University Can Tho.

![VisionLab home page](public/readme/home.png)

The portal started in 2025 and now runs on Cloudflare Workers through OpenNext. Its public history was consolidated for release, so the commit list is shorter than the development timeline.

## Follow a publication

1. The [editor](pages/admin/publications/index.tsx) records the venue and DOI in separate fields.
2. The [API client](pages/api/publication.ts) sends the record to the lab backend.
3. The [detail page](pages/publication/%5Bid%5D.tsx) renders the research record on the server. [Redirects](lib/slugRedirect.ts) keep older URLs useful when titles change.

![Publication detail page](public/readme/publication.png)

## Editor dashboard

Editors manage publications, news, members and products from the same app. The dashboard authenticates against the API with a JWT and is not publicly demoed; the screenshot uses a local demo database.

![Publications management](public/readme/admin-publications.png)

## Run locally

Use a local VisionLab API on port 8787. Copy `.env.example` to `.env.local` to point the app at it. Keep the API on `localhost` (not `127.0.0.1`) so the session cookie is same-site. Without an override, the app uses the live API.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000. Run `npx tsc --noEmit`, `npm test` and `npm run build` to check the application. An empty local database has no lab records or editor accounts.

## Deployment

The main application and the [www redirect](cloudflare/www-redirect/src/index.js) run as separate Workers. The deployment scripts target live resources and are unnecessary for local development.
