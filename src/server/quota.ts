import { createHmac } from "node:crypto";
import { db } from "./db";
import { RequestError } from "./http";

function privateKey(value: string) {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret && (process.env.VERCEL || process.env.DATABASE_URL)) {
    throw new RequestError(503, "This service needs its rate limit configured.");
  }
  return createHmac("sha256", secret || "local-development-only").update(value).digest("hex");
}

export function ipKey(request: Request) {
  const header = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for")
    : process.env.TRUSTED_IP_HEADER ? request.headers.get(process.env.TRUSTED_IP_HEADER) : null;
  return privateKey(header?.split(",")[0].trim() || "shared");
}

export function recipientKey(email: string) { return privateKey("recipient:" + email); }

export async function consume(bucket: string, limit: number, minutes: number, units = 1) {
  const width = minutes * 60 * 1000;
  const start = new Date(Math.floor(Date.now() / width) * width);
  const connection = await db();
  const result = await connection.query<{ used: number }>(
    `INSERT INTO usage_buckets (bucket, window_start, used)
     SELECT $1, $2, $3::integer WHERE $3::integer <= $4::integer
     ON CONFLICT (bucket, window_start) DO UPDATE SET used = usage_buckets.used + EXCLUDED.used
     WHERE usage_buckets.used + EXCLUDED.used <= $4::integer
     RETURNING used`,
    [bucket, start.toISOString(), units, limit],
  );
  return result.rows.length > 0;
}

export async function limit(bucket: string, amount: number, minutes: number, message: string) {
  if (!await consume(bucket, amount, minutes)) throw new RequestError(429, message);
}
