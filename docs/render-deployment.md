# Render production deployment

The production topology contains three independent services. All track `main` in `MyTeleProject2026/MTP-2026-Developer-Center` with automatic deployment enabled.

| Service | Render service ID | Type | Build command | Runtime output |
|---|---|---|---|---|
| Backend API | `srv-dcd93sjrjlhs73811vfg` | Node web service | `cd backend && npm install && npm run build` | `cd backend && npm start` |
| User frontend | `srv-dcd944brjlhs73812qc0` | Static site | `cd frontend && npm install && npm run build` | `frontend/out` |
| Admin frontend | `srv-dcd94749v7es739e2950` | Static site | `cd frontend && npm install && npm run build` | `frontend/out` |

## Public URLs

- User portal: https://mtp-2026-developer-center-user-27u0.onrender.com
- Admin portal: https://mtp-2026-developer-center-admin-znf0.onrender.com
- API: https://mtp-2026-developer-center-api-lz6r.onrender.com
- API health: https://mtp-2026-developer-center-api-lz6r.onrender.com/health

## Frontend environment

Set on each static site:

- `NEXT_PUBLIC_API_URL=https://mtp-2026-developer-center-api-lz6r.onrender.com/api`
- User service: `NEXT_PUBLIC_SITE_MODE=user`
- Admin service: `NEXT_PUBLIC_SITE_MODE=admin`

## Backend environment

Set privately on the backend service only:

- `ADMIN_TOKEN`: long random owner credential; required for the admin dashboard.
- `GITHUB_TOKEN`: fine-grained token restricted to the target owner/repositories with minimum read-only repository permissions. Required for reliable GitHub API calls and private-repository inventory.
- `GITHUB_OWNER=MyTeleProject2026`
- `FRONTEND_ORIGIN=https://mtp-2026-developer-center-user-27u0.onrender.com,https://mtp-2026-developer-center-admin-znf0.onrender.com`
- `NODE_ENV=production`

Optional:

- `WEBHOOK_SECRET`: configure only when a signed GitHub webhook is set up.

Do not put secrets in Git, frontend environment variables, or chat. Render's environment listing exposes key names only, not values.

## Deploy and verify

A push to `main` triggers automatic deployments; do not manually trigger another deploy after a normal code push. Check the Deploys and Logs tabs for all three services.

A live static build confirms the frontend assets were published. A running API process confirms the server started. Neither alone proves that GitHub-backed project discovery or authenticated owner actions work. Complete the following checks:

1. `GET /health` returns HTTP 200.
2. `GET /api/apps` returns JSON with the expected public projects.
3. Admin login succeeds with the configured `ADMIN_TOKEN`.
4. `GET /api/admin/overview` returns repository metrics.
5. `POST /api/admin/sync` returns a successful refresh.
6. Both portals load and navigate correctly on desktop and mobile.

## Hosting constraints

The frontends are static exports with browser-side API requests. The API uses an in-memory cache and one free instance, so cache contents are not durable. No database or paid service is provisioned. Persistent project editing, multi-user administration and audit history require a database and an expanded authorization model.
