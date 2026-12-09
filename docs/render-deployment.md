# Render deployment

The production topology uses three independent Render services, all tracking the repository's `main` branch:

| Service | Render type | Build command | Published/start |
|---|---|---|---|
| `mtp-2026-developer-center-api` | Node web service | `cd backend && npm install && npm run build` | `cd backend && npm start` |
| `mtp-2026-developer-center-user` | Static site | `cd frontend && npm install && npm run build` | `frontend/out` |
| `mtp-2026-developer-center-admin` | Static site | `cd frontend && npm install && npm run build` | `frontend/out` |

## Public endpoints

- User portal: https://mtp-2026-developer-center-user.onrender.com
- Owner portal: https://mtp-2026-developer-center-admin.onrender.com
- API: https://mtp-2026-developer-center-api.onrender.com
- API health: https://mtp-2026-developer-center-api.onrender.com/health

Both static sites use `NEXT_PUBLIC_API_URL=https://mtp-2026-developer-center-api.onrender.com/api`. The user site sets `NEXT_PUBLIC_SITE_MODE=user`; the admin site sets `NEXT_PUBLIC_SITE_MODE=admin`, so its root route opens the owner dashboard. The API's `FRONTEND_ORIGIN` must contain both static-site origins.

## Required backend secrets

Set these in the backend service's Render Environment page. Never put them in either static site's environment:

- `ADMIN_TOKEN`: a long random owner credential. Required to unlock the owner dashboard; the API rejects admin requests until it is configured.
- `GITHUB_TOKEN`: a GitHub token with only the repository read permissions needed for the owner's repositories. Required to enumerate private repositories and recommended to avoid low unauthenticated API limits.
- `WEBHOOK_SECRET`: only if configuring signed GitHub webhooks.

Do not commit real secrets to Git. The frontend receives only the public API URL and public site-mode flag.

## Deploy and branch policy

All three services auto-deploy from `main`. No feature branch is required. A push to `main` can trigger three independent builds. Check each service's Deploys and Logs in Render after changes.

## Static export note

The frontend uses Next.js static export (`output: "export"`) and unoptimized images so Render Static Sites can publish `frontend/out`. The browser fetches repository data from the separate API at runtime.

## Current operational limits

The admin dashboard currently provides read-only repository inventory and a metadata refresh action; it is not yet a full GitHub settings editor or deployment manager. The API is currently a single free web-service instance. Add a persistent database before implementing admin users, audit history, or editable platform settings. Confirm live health from Render logs/health endpoint after each deploy; a successful static build alone does not prove API connectivity.
