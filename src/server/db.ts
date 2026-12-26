import { PGlite } from "@electric-sql/pglite";
import { mkdir } from "node:fs/promises";
import { Pool } from "pg";

interface Database {
  query<T extends Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

const initialSchema = [
  `CREATE TABLE IF NOT EXISTS reports (
    id uuid PRIMARY KEY, snapshot jsonb NOT NULL, created_at timestamptz DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS leads (
    id uuid PRIMARY KEY, report_id uuid NOT NULL REFERENCES reports(id), email text NOT NULL,
    company text NOT NULL, role text NOT NULL, spend_band text NOT NULL, intent text NOT NULL,
    created_at timestamptz DEFAULT now(), email_sent_at timestamptz, UNIQUE (report_id, email, intent)
  )`,
  `CREATE TABLE IF NOT EXISTS rolling_intake_budget (
    bucket text PRIMARY KEY, attempts timestamptz[] NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS usage_buckets (
    bucket text NOT NULL, window_start timestamptz NOT NULL, used integer NOT NULL,
    PRIMARY KEY (bucket, window_start)
  )`,
];

const globalDatabase = globalThis as typeof globalThis & { meterlineDb?: Promise<Database> };

async function connect(): Promise<Database> {
  if (process.env.VERCEL && !process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required on Vercel");
  }
  if (process.env.DATABASE_URL) {
    const ca = process.env.DATABASE_CA_PEM;
    const connectionString = new URL(process.env.DATABASE_URL);
    // pg-connection-string would otherwise replace the explicit SSL object.
    // Supply the provider's official root and retain hostname verification.
    if (ca) for (const option of ["sslmode", "sslrootcert", "sslcert", "sslkey", "ssl"]) {
      connectionString.searchParams.delete(option);
    }
    return new Pool({
      connectionString: connectionString.href,
      ...(ca ? { ssl: { ca, rejectUnauthorized: true } } : {}),
      max: 3,
      connectionTimeoutMillis: 4000,
    });
  }
  // An empty local database is bootstrapped automatically. Hosted deployments run schema.sql once.
  const path = process.env.LOCAL_DB_DIR ?? ".data/meterline";
  if (path !== "memory://") await mkdir(path, { recursive: true });
  const database = await PGlite.create(path);
  for (const statement of initialSchema) await database.query(statement);
  return database;
}

export function db() {
  globalDatabase.meterlineDb ??= connect().catch((error: unknown) => {
    globalDatabase.meterlineDb = undefined;
    throw error;
  });
  return globalDatabase.meterlineDb;
}
