# Owner administration

The `/admin` route is a private owner console. It authenticates each API request with a server-side bearer secret configured as `ADMIN_TOKEN`. Requests fail closed when the secret is missing. Use a high-entropy secret, rotate it periodically, and restrict backend network access where possible.

Available operations:
- Read owner repository totals, public/private counts, language distribution and recent repositories.
- Trigger a fresh GitHub repository metadata read.
- Lock the dashboard to clear the in-memory credential.

No admin token is stored in localStorage/sessionStorage, included in the public frontend environment, or committed to the repository.
