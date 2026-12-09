# Architecture

The Next.js frontend is a read-only presentation layer. The Express backend owns GitHub API credentials, normalizes repository metadata and verifies webhook signatures. GitHub Actions provides scheduled and manual catalogue refresh. The catalogue is stored in `data/apps.json` and committed only when content changes.

## Trust boundaries
- Never expose GitHub tokens or webhook secrets in `NEXT_PUBLIC_*` variables.
- Use a fine-grained token with minimum read scope for target repositories and write access only to this portal's repository for catalogue commits.
- Validate webhook HMAC before processing event payloads.
- A repository homepage is an advertised launch URL, not proof of uptime.
