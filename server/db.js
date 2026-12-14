import pg from 'pg';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL obrigatório');
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
export async function transaction(fn) {
  const client = await pool.connect();
  try { await client.query('BEGIN'); const result = await fn(client); await client.query('COMMIT'); return result; }
  catch (err) { await client.query('ROLLBACK'); throw err; }
  finally { client.release(); }
}
