# MTP-2026 Developer Center

A two-portal developer platform backed by a shared Express API and GitHub repository metadata.

## Production portals

- **User portal:** https://mtp-2026-developer-center-user-27u0.onrender.com
- **Admin portal:** https://mtp-2026-developer-center-admin-znf0.onrender.com
- **Backend API:** https://mtp-2026-developer-center-api-lz6r.onrender.com
- **API health:** https://mtp-2026-developer-center-api-lz6r.onrender.com/health

All three Render services deploy from the repository's `main` branch. The user and admin portals are separate Next.js static-site deployments built from the same frontend codebase. The admin deployment selects its admin experience using `NEXT_PUBLIC_SITE_MODE=admin`; the user deployment uses `NEXT_PUBLIC_SITE_MODE=user`.

## Repository layout

- `frontend/`: Next.js 14 App Router, static-exported user directory, owner dashboard and architecture/workflow pages.
- `backend/`: Express API, GitHub repository discovery, in-memory metadata cache, admin authentication and optional signed webhook receiver.
- `docs/`: architecture and deployment runbooks.

## Local development

1. Copy `backend/.env.example` to `backend/.env`.
2. Set a strong random `ADMIN_TOKEN` and a GitHub token with the minimum read-only repository permissions needed for the target repositories.
3. Install dependencies and run `npm run dev` in `backend/`.
4. In `frontend/`, set `NEXT_PUBLIC_API_URL=http://localhost:4000/api`, then install dependencies and run `npm run dev`.
5. Open the user portal at `http://localhost:3000` and the owner dashboard at `http://localhost:3000/admin`.

## Runtime contract

- `GET /health`: process health check; does not prove GitHub API connectivity.
- `GET /api/apps`: public, non-private repository catalogue.
- `GET /api/admin/overview`: protected repository inventory and metadata summary.
- `POST /api/admin/sync`: protected forced refresh of GitHub repository metadata.
- `POST /webhooks/github`: optional HMAC SHA-256 signed webhook receiver; requires `WEBHOOK_SECRET`.

The admin credential is sent as a Bearer token, compared in constant time, and kept in frontend memory only. It is never stored in local or session storage. The API applies security headers, CORS allow-listing, rate limits and a five-minute in-memory repository cache.

## Required backend environment

Set these only on the Render backend service, never in frontend `NEXT_PUBLIC_*` variables:

- `ADMIN_TOKEN`: required to unlock the admin dashboard.
- `GITHUB_TOKEN`: required for reliable GitHub API access and private-repository inventory; use minimum read-only repository permissions.
- `GITHUB_OWNER=MyTeleProject2026`
- `FRONTEND_ORIGIN`: comma-separated exact origins of both deployed frontends.
- `WEBHOOK_SECRET`: optional; required only when a GitHub webhook is configured.

Never paste secrets into chat, source code, commits, or frontend build variables.

## Current scope and release gates

The user portal discovers and links public repositories. The owner portal provides protected repository inventory, language/visibility summaries and a manual metadata refresh. These portals are deployed and their production builds have succeeded.

This release is **not yet fully operationally ready** until a valid `GITHUB_TOKEN` is added to the backend environment and the public catalogue plus authenticated admin actions are verified against the live API. The current admin panel is a repository-operations console, not a full project editor, GitHub settings manager, multi-user role system, or deployment manager. Those features require additional API permissions, persistent storage, audit logging and explicit product requirements.

No database or paid infrastructure is provisioned by this project.
