import { Pool } from "pg";

const connectionString=process.env.DATABASE_URL;
export const pool=connectionString?new Pool({connectionString,ssl:process.env.NODE_ENV==="production"?{rejectUnauthorized:false}:undefined,max:5,idleTimeoutMillis:30000,connectionTimeoutMillis:10000}):null;

export async function initializeDatabase(){
 if(!pool)throw new Error("DATABASE_URL is required. Configure the Render internal PostgreSQL URL before starting the production API.");
 await pool.query(`
 CREATE TABLE IF NOT EXISTS sync_runs (
  id BIGSERIAL PRIMARY KEY, trigger TEXT NOT NULL, status TEXT NOT NULL,
  repository_count INTEGER NOT NULL DEFAULT 0, error TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), finished_at TIMESTAMPTZ
 );
 CREATE TABLE IF NOT EXISTS admin_audit (
  id BIGSERIAL PRIMARY KEY, action TEXT NOT NULL, actor TEXT NOT NULL DEFAULT 'owner-token',
  target TEXT, details JSONB NOT NULL DEFAULT '{}'::jsonb, ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
 );
 CREATE INDEX IF NOT EXISTS admin_audit_created_at_idx ON admin_audit(created_at DESC);
 CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id BIGSERIAL PRIMARY KEY, delivery_id TEXT UNIQUE, event TEXT NOT NULL,
  action TEXT, repository TEXT, status TEXT NOT NULL DEFAULT 'received',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb, received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ, error TEXT
 );
 CREATE INDEX IF NOT EXISTS webhook_deliveries_received_idx ON webhook_deliveries(received_at DESC);
 CREATE TABLE IF NOT EXISTS repository_snapshots (
  repository_full_name TEXT PRIMARY KEY, payload JSONB NOT NULL,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
 );
 `);
}

export async function recordSync(trigger:string,status:string,count=0,error?:string){
 if(!pool)return;
 await pool.query("INSERT INTO sync_runs(trigger,status,repository_count,error,finished_at) VALUES($1,$2,$3,$4,NOW())",[trigger,status,count,error||null]);
}
export async function audit(action:string,target:string|null,details:Record<string,unknown>={},ip?:string){
 if(!pool)return;
 await pool.query("INSERT INTO admin_audit(action,target,details,ip_address) VALUES($1,$2,$3,$4)",[action,target,JSON.stringify(details),ip||null]);
}
export async function persistRepositories(repos:Array<{full_name:string,[key:string]:unknown}>){
 if(!pool)return;
 const client=await pool.connect();
 try{await client.query("BEGIN");for(const repo of repos)await client.query("INSERT INTO repository_snapshots(repository_full_name,payload,synced_at) VALUES($1,$2,NOW()) ON CONFLICT(repository_full_name) DO UPDATE SET payload=EXCLUDED.payload,synced_at=NOW()",[repo.full_name,JSON.stringify(repo)]);await client.query("COMMIT");}
 catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}
}
