# MTP-2026 Developer Center

Repository-backed application directory, live launcher, architecture explorer and MTP Owner console.

## Production topology

- **API:** Render Node web service, `backend/`, port supplied by Render.
- **User portal:** Render static site, `frontend/`, exported to `frontend/out`.
- **Owner portal:** Separate Render static site using the same frontend build with `NEXT_PUBLIC_SITE_MODE=admin`.
- All three services deploy from the existing `main` branch. Do not create feature branches for routine platform changes.

## Local development

### API

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Set `GITHUB_TOKEN`, `GITHUB_OWNER=MyTeleProject2026`, a long random `ADMIN_TOKEN`, and `WEBHOOK_SECRET`. The GitHub token needs repository metadata/read access for discovery; repository administration permission is needed for metadata edits from the Owner console.

### Frontend

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:4000/api npm run dev
```

Build the user site with `NEXT_PUBLIC_SITE_MODE=user`; build the owner site with `NEXT_PUBLIC_SITE_MODE=admin`. Both use the same frontend code and separate Render static-site services.

## API

- `GET /health`
- `GET /api/apps` — public repository directory
- `GET /api/apps/:owner/:repo` — README and architecture detail
- `GET /api/admin/overview` — Bearer-token protected overview
- `POST /api/admin/sync` — protected forced repository refresh
- `PATCH /api/admin/projects/:owner/:repo` — protected GitHub description/homepage/topics update
- `GET /api/admin/projects/:owner/:repo/health` — protected homepage availability check
- `POST /webhooks/github` — HMAC SHA-256 webhook receiver

## GitHub webhook

In the repository or organization GitHub **Settings → Webhooks → Add webhook**:

- Payload URL: `https://mtp-2026-developer-center-api-lz6r.onrender.com/webhooks/github`
- Content type: `application/json`
- Secret: use the exact value configured as Render `WEBHOOK_SECRET`.
- Events: **Pushes**, **Repository**, and **Releases**.
- SSL verification: enabled.

Webhook events invalidate and refresh the in-process catalogue. A five-minute poll is the fallback when GitHub delivery is unavailable.

## Operational notes

The repository index is currently cached in process memory. It is rebuilt at startup, on accepted webhook events, on protected manual sync, and every five minutes. This means multiple API instances would have independent caches; use a shared cache/database before horizontal scaling. The Owner console edits GitHub repository metadata directly, so GitHub remains the source of truth. Static hosting cannot proxy arbitrary application content; live preview uses an iframe and opens in a new tab when the target blocks framing.


## Persistent PostgreSQL

The API uses Render PostgreSQL for repository snapshots, synchronization history, webhook delivery records, and owner audit events. Set `DATABASE_URL` to the database's **internal** connection string in the same Render region (Singapore). The API creates its tables at startup. `GET /health` reports `databaseConfigured`; the Owner console exposes `/api/admin/audit`, `/api/admin/sync-history`, and `/api/admin/webhooks`. The Render Blueprint in `render.yaml` wires the existing API service to the existing database using `fromDatabase`. Review and approve the planned Blueprint sync in Render before the link is applied. The currently provisioned free database expires on 2027-01-09; upgrade to a paid plan before relying on it for long-term production retention.
