# Automation workflows

1. **Scheduled sync:** `repository-sync.yml` runs every 30 minutes, enumerates repositories for `MTP_OWNER`, and regenerates `data/apps.json`.
2. **Manual sync:** Actions → Repository catalogue sync → Run workflow; optionally override owner.
3. **Push sync:** changes to sync script/workflow trigger a refresh on main.
4. **CI:** frontend and backend builds run on pushes and pull requests to main.
5. **Webhook:** configure a GitHub repository/org webhook to `https://YOUR_API_HOST/webhooks/github`, content type `application/json`, and the same `WEBHOOK_SECRET`. Backend validates `X-Hub-Signature-256`.

Required Actions secret: `MTP_SYNC_TOKEN` with repository metadata read access to all repositories being indexed. The workflow's `GITHUB_TOKEN` writes only the generated catalogue to this repository.
