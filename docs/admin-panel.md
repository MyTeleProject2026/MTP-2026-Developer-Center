# Owner administration

The `/admin` route and the separate admin static site are private owner consoles. The API requires a server-side `ADMIN_TOKEN` bearer credential and fails closed when it is missing. Use a high-entropy secret, rotate it periodically, and never expose it through a `NEXT_PUBLIC_*` variable.

## Available operations

- Read owner repository totals, public/private counts, language distribution and recent repositories.
- Trigger a fresh GitHub repository metadata read.
- Lock the dashboard to clear the in-memory credential.

## Security controls

- Admin credentials are held in page memory only; they are not stored in localStorage/sessionStorage or committed to the repository.
- The login form submits only when the owner presses the access button; typing does not send partial credentials.
- Failed admin authentication attempts are rate-limited. Successful authenticated requests do not consume the failed-attempt quota.
- Admin API responses use `Cache-Control: no-store`.
- The public `/api/apps` endpoint returns public repositories only. Private repository names and metadata are available only through authenticated admin endpoints.
- GitHub repository metadata is cached by the backend for five minutes to reduce GitHub API calls; the manual sync action forces a fresh fetch. The public API catalogue is briefly cacheable; admin responses are not.
- Keep `ADMIN_TOKEN` and `GITHUB_TOKEN` only in backend environment settings.

## Current scope

The panel is currently a read-only repository inventory plus a manual GitHub metadata refresh action. Editable application settings, multiple administrator accounts, persistent sessions, and audit history require a persistent database and a more complete identity model. They are not simulated by browser-only controls.
