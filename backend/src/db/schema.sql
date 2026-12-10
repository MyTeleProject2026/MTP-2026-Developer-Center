CREATE TABLE IF NOT EXISTS sync_runs (id BIGSERIAL PRIMARY KEY, trigger TEXT NOT NULL, status TEXT NOT NULL, repository_count INTEGER NOT NULL DEFAULT 0, error TEXT, started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), finished_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS admin_audit (id BIGSERIAL PRIMARY KEY, action TEXT NOT NULL, actor TEXT NOT NULL DEFAULT 'owner-token', target TEXT, details JSONB NOT NULL DEFAULT '{}'::jsonb, ip_address INET, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS admin_audit_created_at_idx ON admin_audit(created_at DESC);
CREATE TABLE IF NOT EXISTS webhook_deliveries (id BIGSERIAL PRIMARY KEY, delivery_id TEXT UNIQUE, event TEXT NOT NULL, action TEXT, repository TEXT, status TEXT NOT NULL DEFAULT 'received', payload JSONB NOT NULL DEFAULT '{}'::jsonb, received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), processed_at TIMESTAMPTZ, error TEXT);
CREATE INDEX IF NOT EXISTS webhook_deliveries_received_idx ON webhook_deliveries(received_at DESC);
CREATE TABLE IF NOT EXISTS repository_snapshots (repository_full_name TEXT PRIMARY KEY, payload JSONB NOT NULL, synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
