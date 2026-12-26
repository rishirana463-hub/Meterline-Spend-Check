import { modelById } from "@/lib/catalog";
import { db } from "./db";

// Reserve for the entire documented context, even though the accepted description is tiny.
// Include the maximum 12-hour cache-write rate (2.5x), all output tokens, and 10% price uplift.
// No tools, retries, or automatic premium service tier are permitted.
export const intakeModel = "gpt-6-luna";
export const intakeOutputTokens = 2300;
export const dailyBudgetCents = 480;
const model = modelById(intakeModel);
const worstInputRate = Math.max(model.rates.input, model.long?.rates.input ?? 0) * 2.5;
const worstOutputRate = Math.max(model.rates.output, model.long?.rates.output ?? 0);
export const reservationCents = Math.ceil(
  1.1 * (model.context * worstInputRate + intakeOutputTokens * worstOutputRate) / 10_000
);
// Round to the next 10 cents to leave additional headroom.
export const chargedCents = Math.ceil(reservationCents / 10) * 10;
export async function reserveIntake() {
  const maxAttempts = Math.floor(dailyBudgetCents / chargedCents);
  if (maxAttempts < 1) return false;
  const connection = await db();
  // A single row is locked by the upsert across instances. Keep only reservations
  // within the last 24 hours; database time avoids clock skew between app servers.
  const result = await connection.query<{ bucket: string }>(
    `INSERT INTO rolling_intake_budget (bucket, attempts)
     VALUES ('global', ARRAY[clock_timestamp()])
     ON CONFLICT (bucket) DO UPDATE SET attempts = array_append(
       ARRAY(SELECT t FROM unnest(rolling_intake_budget.attempts) AS t
         WHERE t > clock_timestamp() - interval '24 hours'), clock_timestamp())
     WHERE cardinality(ARRAY(SELECT t FROM unnest(rolling_intake_budget.attempts) AS t
       WHERE t > clock_timestamp() - interval '24 hours')) < $1::integer
     RETURNING bucket`,
    [maxAttempts],
  );
  return result.rows.length === 1;
}
