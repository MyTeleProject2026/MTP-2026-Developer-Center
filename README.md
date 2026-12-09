# MTP-2026 Developer Center

Full-stack application directory and owner console.

- `frontend/`: Next.js developer portal and owner dashboard.
- `backend/`: Express API, GitHub repository discovery, admin-protected overview/sync endpoints, and signed webhook receiver.
- `.github/workflows/`: CI and scheduled/manual repository catalogue sync.
- `docs/`: architecture, workflows, and Render deployment notes.

## Production services

The application is split into three independent Render services, all deploying from `main`:

- User portal: https://mtp-2026-developer-center-user.onrender.com
- Owner admin portal: https://mtp-2026-developer-center-admin.onrender.com
- Backend API: https://mtp-2026-developer-center-api.onrender.com

See [Render deployment instructions](docs/render-deployment.md) for service settings, environment variables and operational checks.

## Local setup

1. Configure `backend/.env` from `backend/.env.example`.
2. Set a long random `ADMIN_TOKEN`; never commit it or expose it through `NEXT_PUBLIC_*`.
3. Install dependencies and run `npm run dev` in both `backend` and `frontend`.
4. Open `/admin` and enter the configured admin token.

## Owner panel

The protected admin dashboard shows repository counts, visibility, languages, latest repositories, launch URL coverage and a manual metadata refresh action. API routes require the server-side `ADMIN_TOKEN` using constant-time comparison. The token is held in page memory only and cleared when the panel is locked or refreshed. The separate admin static site opens this dashboard at its root URL.

## Automation

GitHub Actions scheduled/manual sync requires the `MTP_SYNC_TOKEN` secret for repository read access. The backend webhook requires `WEBHOOK_SECRET`. Configure these as deployment/Actions secrets, not source files.

## Limits

The panel currently manages repository discovery and synchronization visibility; it does not edit GitHub repository settings, deploy applications, or prove live uptime. Those capabilities need explicit provider permissions and integrations.
