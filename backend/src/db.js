import pg from 'pg';
import { AsyncLocalStorage } from 'async_hooks';
import fs from 'fs';
import { fileURLToPath } from 'url';

const { Pool } = pg;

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
  const schema = fs.readFileSync(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8');
  await getPool().query(schema);
}
