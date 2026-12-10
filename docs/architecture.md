# MTP-2026 Developer Center architecture

## 1. Production topology

The platform is deployed as three independent Render services, all connected to the same GitHub repository and `main` branch:

| Layer | Runtime | Responsibility |
|---|---|---|
| User frontend | Next.js 14 static export on Render Static Site | Public project catalogue, source links and launch links |
| Admin frontend | Separate Next.js 14 static export on Render Static Site | Owner-only repository overview and manual metadata refresh UI |
| API | Node.js + Express web service | GitHub API access, catalogue normalization, cache, admin authentication and webhook signature verification |

Production endpoints:

- User: https://mtp-2026-developer-center-user-27u0.onrender.com
- Admin: https://mtp-2026-developer-center-admin-znf0.onrender.com
- API: https://mtp-2026-developer-center-api-lz6r.onrender.com
- Health: https://mtp-2026-developer-center-api-lz6r.onrender.com/health

The two frontend deployments share the same source tree and build output. Their build-time `NEXT_PUBLIC_SITE_MODE` value selects the portal mode. Both use `NEXT_PUBLIC_API_URL` to call the shared API.

## 2. Request and data flow

```text
Public visitor ──> User static frontend ──GET /api/apps──┐
                                                        │
Owner ──────────> Admin static frontend ─Bearer token───┤
                                                        ▼
                                              Express API service
                                                        │
                                     ┌──────────────────┴──────────────────┐
                                     ▼                                     ▼
                              5-minute memory cache                 GitHub REST API
                                     ▲                                     │
                                     └──────── repository metadata ────────┘

GitHub webhook ── HMAC SHA-256 validation ──> optional webhook receiver
```

The browser never receives the GitHub API credential. The admin token is submitted only to protected API routes and held in page memory; it is not persisted in browser storage.

## 3. API contract

| Route | Access | Purpose |
|---|---|---|
| `GET /health` | Public | Process-level liveness response |
| `GET /api/apps` | Public | Public repository catalogue; private repositories are filtered out |
| `GET /api/admin/overview` | Bearer admin token | Repository totals, visibility, languages, launch URL coverage and recent repositories |
| `POST /api/admin/sync` | Bearer admin token | Force-refresh repository metadata |
| `POST /webhooks/github` | HMAC signature | Optional signed webhook receiver; disabled without `WEBHOOK_SECRET` |

The repository cache is process-local and expires after five minutes. It is not durable and is not shared across multiple API instances.

## 4. Security boundaries

- Keep `GITHUB_TOKEN`, `ADMIN_TOKEN` and `WEBHOOK_SECRET` in backend-only Render environment variables.
- Never expose secrets through `NEXT_PUBLIC_*`, static frontend output, Git history or browser storage.
- Use a fine-grained GitHub token restricted to the required owner/repositories and read-only metadata/content permissions needed by the catalogue.
- Set `FRONTEND_ORIGIN` to the exact user and admin origins.
- Express uses security headers, CORS allow-listing, proxy-aware client IP handling, general rate limiting and a stricter failed-admin-authentication limiter.
- Admin credential comparisons use constant-time comparison and protected responses disable caching.
- A configured repository homepage is an advertised destination, not a live uptime check.

## 5. Operational readiness

The three Render services are configured for automatic deployment from `main`. Successful builds and a running API process establish deployment readiness, but do not establish end-to-end readiness.

Release checks still required:

1. Confirm backend `GITHUB_TOKEN` is configured and valid.
2. Confirm the owner has set a known strong `ADMIN_TOKEN` privately in Render.
3. Verify `GET /health` returns HTTP 200.
4. Verify `GET /api/apps` returns a populated catalogue rather than a GitHub API error.
5. Verify the owner can authenticate and load `/api/admin/overview`.
6. Verify manual sync succeeds and the user catalogue reflects refreshed repository metadata.
7. Test both portals in a real browser, including mobile layout, navigation and external links.

Current limitations: no persistent database, admin user/role management, audit log, project create/edit/archive workflow, GitHub repository settings editor, deployment controls, CI status aggregation or application uptime monitoring. Add these only with explicit requirements and appropriate permissions. A database is needed before introducing durable editable project records, multi-admin access or audit history.
