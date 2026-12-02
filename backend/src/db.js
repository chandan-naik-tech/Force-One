import pg from 'pg';
import { AsyncLocalStorage } from 'async_hooks';
import fs from 'fs';
import { fileURLToPath } from 'url';

const { Pool } = pg;

const FALLBACK_SCHEMA = `
create table if not exists admins(
  id serial primary key,
  email text unique not null,
  password_hash text not null
);
create table if not exists settings(
  key text primary key,
  value jsonb not null default '{}'::jsonb
);
create table if not exists meta(
  key text primary key,
  value text
);
create table if not exists media(
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('image','video')),
  source text not null default 'upload' check (source in ('upload','youtube')),
  category text not null default 'OTHERS',
  title text not null default '',
  description text not null default '',
  url text not null,
  thumb_url text,
  key text,
  thumb_key text,
  featured boolean not null default false,
  sort_order int not null default 0,
  width int,
  height int,
  seq bigserial,
  created_at timestamptz not null default now()
);
alter table media add column if not exists seq bigserial;
create index if not exists media_kind_idx on media(kind, category);
create table if not exists media_blobs(
  key text primary key,
  content_type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
create table if not exists items(
  id text primary key default gen_random_uuid()::text,
  type text not null check (type in ('journey','memory','feature','service','variant')),
  data jsonb not null default '{}'::jsonb,
  seq bigserial,
  created_at timestamptz not null default now()
);
alter table items add column if not exists seq bigserial;
create index if not exists items_type_idx on items(type);
`;

let pool = null;
const txStore = new AsyncLocalStorage();

export function getPool() {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Add your Neon PostgreSQL connection string to backend/.env');
  }
  const isLocal = /localhost|127\.0\.0\.1/i.test(connectionString) && !/sslmode=require/i.test(connectionString);
  pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
  return pool;
}

const runner = () => txStore.getStore() || getPool();

export const all = async (sql, ...p) => (await runner().query(sql, p)).rows;
export const get = async (sql, ...p) => (await runner().query(sql, p)).rows[0] || null;
export const run = async (sql, ...p) => {
  const res = await runner().query(sql, p);
  return { changes: res.rowCount, rowCount: res.rowCount };
};

export async function tx(fn) {
  const existing = txStore.getStore();
  if (existing) return fn();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await txStore.run(client, fn);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function initDb() {
  const schemaPath = fileURLToPath(new URL('./schema.sql', import.meta.url));
  const schema = fs.existsSync(schemaPath) ? fs.readFileSync(schemaPath, 'utf8') : FALLBACK_SCHEMA;
  await getPool().query(schema);
}
