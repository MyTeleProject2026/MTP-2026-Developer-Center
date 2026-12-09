# MTP-2026 Developer Center

A full-stack developer portal for discovering MyTeleProject applications, launching live deployments, viewing architecture/workflow documentation, and synchronizing repository metadata.

## Monorepo layout

- `frontend/` — Next.js App Router portal.
- `backend/` — Express API, GitHub repository discovery, webhook receiver, cache and scheduled refresh.
- `.github/workflows/` — CI, scheduled repository synchronization and deployment checks.
- `docs/` — architecture and operations guides.

## Quick start

1. Copy `backend/.env.example` to `backend/.env` and configure GitHub credentials.
2. Copy `frontend/.env.example` to `frontend/.env.local`.
3. Run `npm install` in each project.
4. Start the API with `npm run dev` in backend and the portal with `npm run dev` in frontend.

See the project READMEs and `docs/` for deployment and security details.

## Automated synchronization

GitHub Actions runs repository synchronization on a schedule and on manual dispatch. Add the repository/org-wide read token as the Actions secret `MTP_SYNC_TOKEN`; the default `GITHUB_TOKEN` cannot enumerate unrelated private repositories. Configure `MTP_OWNER` to the GitHub account or organization. Webhook-driven refresh is supported by the backend; configure a GitHub webhook secret in backend environment settings.

## Important

The portal only marks an app launchable when a README or repository metadata contains an explicit deployment URL. It does not invent live URLs or claim provider uptime. Real deployment health checks require provider credentials/integrations.
