import pg from 'pg';
const { Pool } = pg;

let pool: pg.Pool | null = null;
let dbEnabled = false;

function getPool(): pg.Pool {
  if (!pool) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      dbEnabled = false;
      throw new Error('DATABASE_URL environment variable is not configured');
    }
    const requiresSsl =
      process.env.NODE_ENV === 'production' ||
      databaseUrl.includes('sslmode=require') ||
      databaseUrl.includes('neon.tech');
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: requiresSsl ? { rejectUnauthorized: false } : false,
    });
    dbEnabled = true;
  }
  return pool;
}

export interface EnquiryRecord {
  id: number;
  reference: string;
  kind: 'contact' | 'quotation';
  payload: string;
  status: 'pending' | 'sent' | 'failed';
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
}

export async function initDatabase(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.log('DATABASE_URL not configured - enquiries will not be persisted');
    return;
  }
  const client = getPool();
  await client.query(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id SERIAL PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL CHECK(kind IN ('contact', 'quotation')),
      payload JSONB NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'sent', 'failed')),
      error_message TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_reference ON enquiries(reference);
    CREATE INDEX IF NOT EXISTS idx_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_created_at ON enquiries(created_at DESC);
  `);
}

export async function saveEnquiry(
  reference: string,
  kind: 'contact' | 'quotation',
  payload: unknown
): Promise<EnquiryRecord> {
  if (!process.env.DATABASE_URL) {
    return {
      id: 0,
      reference,
      kind,
      payload: JSON.stringify(payload),
      status: 'pending',
      error_message: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
  }
  const client = getPool();
  const result = await client.query(
    `INSERT INTO enquiries (reference, kind, payload, status, created_at, updated_at)
     VALUES ($1, $2, $3, 'pending', NOW(), NOW())
     RETURNING *`,
    [reference, kind, JSON.stringify(payload)]
  );
  return result.rows[0] as EnquiryRecord;
}

export async function updateEnquiryStatus(
  reference: string,
  status: 'sent' | 'failed',
  errorMessage: string | null = null
): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  const client = getPool();
  await client.query(
    `UPDATE enquiries
     SET status = $1, error_message = $2, updated_at = NOW()
     WHERE reference = $3`,
    [status, errorMessage, reference]
  );
}

export async function getEnquiryByReference(reference: string): Promise<EnquiryRecord | undefined> {
  if (!process.env.DATABASE_URL) return undefined;
  const client = getPool();
  const result = await client.query('SELECT * FROM enquiries WHERE reference = $1', [reference]);
  return result.rows[0] as EnquiryRecord | undefined;
}

export async function getRecentEnquiries(limit = 50): Promise<EnquiryRecord[]> {
  if (!process.env.DATABASE_URL) return [];
  const client = getPool();
  const result = await client.query(
    'SELECT * FROM enquiries ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  return result.rows as EnquiryRecord[];
}

export async function getPendingEnquiries(): Promise<EnquiryRecord[]> {
  if (!process.env.DATABASE_URL) return [];
  const client = getPool();
  const result = await client.query(
    'SELECT * FROM enquiries WHERE status = $1 ORDER BY created_at ASC',
    ['pending']
  );
  return result.rows as EnquiryRecord[];
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
