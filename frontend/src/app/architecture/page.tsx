export default function Architecture(){return <main className="shell"><a href="/">← Home</a><h1>Platform architecture</h1><div className="panel"><h2>Data flow</h2><pre style={{whiteSpace:"pre-wrap"}}>{`Browser (Next.js)
    │ REST /api
    ▼
Express API ───── GitHub REST API
    │                 │
    ▼                 ▼
JSON cache ◄──── repository metadata + README
    ▲
    │ webhook / scheduled refresh
GitHub Actions + GitHub Webhooks`}</pre><p className="muted">The backend normalizes repository metadata, extracts explicit deployment URLs and parses documentation links. Cache refresh is idempotent; credentials remain server-side.</p></div><a href="/workflows">Synchronization workflows →</a></main>}
