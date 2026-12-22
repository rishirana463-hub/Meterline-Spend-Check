import { randomUUID } from "node:crypto";
import { leadInput } from "@/lib/workload";
import { db } from "@/server/db";
import { errorResponse, publicOrigin, readJson, RequestError } from "@/server/http";
import { getReport } from "@/server/reports";
import { ipKey, limit, recipientKey } from "@/server/quota";

export const maxDuration = 15;

export async function POST(request: Request) {
  try {
    const lead = await readJson(request, leadInput, 4096);
    await limit("lead:" + ipKey(request), 8, 60, "Save limit reached. Try again later.");
    const snapshot = await getReport(lead.reportId);
    if (!snapshot) throw new RequestError(404, "Open a valid report before signing up.");
    if (lead.intent === "call" && snapshot.report.monthly <= 1000
      || lead.intent === "alerts" && snapshot.report.monthly >= 50) {
      throw new RequestError(422, "This signup option is unavailable for the report.");
    }

    const connection = await db();
    const origin = publicOrigin(request);
    const link = origin + "/r/" + lead.reportId;
    const { rows } = await connection.query<{ id: string; email_sent_at: string | null }>(
      `INSERT INTO leads (id, report_id, email, company, role, spend_band, intent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (report_id, email, intent) DO UPDATE SET id = leads.id
       RETURNING id, email_sent_at`,
      [randomUUID(), lead.reportId, lead.email, lead.company, lead.role, lead.spendBand, lead.intent],
    );
    const saved = rows[0];
    if (saved.email_sent_at) return Response.json({ emailSent: true, link });
    if (!process.env.RESEND_API_KEY || !process.env.REPORT_FROM) return Response.json({ emailSent: false, link });

    try {
      await limit("recipient:" + recipientKey(lead.email), 3, 24 * 60, "Email limit reached for this address.");
      const subject = lead.intent === "call" ? "Your Meterline report and call request" : "Your Meterline Spend Check report";
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json",
          "Idempotency-Key": "report/" + saved.id,
        },
        body: JSON.stringify({
          from: process.env.REPORT_FROM,
          to: [lead.email],
          subject,
          text: "View your cost estimate: " + link
            + (lead.intent === "alerts" ? "\nYou signed up for price-drop updates." : "")
            + (lead.intent === "call" ? "\nYour request for a call was recorded." : ""),
        }),
      });
      if (!response.ok) return Response.json({ emailSent: false, link });
      await connection.query("UPDATE leads SET email_sent_at = now() WHERE id = $1", [saved.id]);
      return Response.json({ emailSent: true, link });
    } catch {
      return Response.json({ emailSent: false, link });
    }
  } catch (error) {
    return errorResponse(error, "Couldn’t save your email. Try again or copy your report link.");
  }
}
