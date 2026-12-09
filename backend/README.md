# Backend API

Express API exposing `GET /health`, `GET /api/apps` and signed GitHub webhook receiver `POST /webhooks/github`.

Configure `.env` from `.env.example`. Keep `GITHUB_TOKEN` and `WEBHOOK_SECRET` server-side. Use a fine-grained GitHub token with read-only metadata/content access to enumerate the target account's repositories. 
