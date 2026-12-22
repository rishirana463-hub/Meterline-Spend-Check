import { ImageResponse } from "next/og";
import { headlineMoney } from "@/lib/format";
import { getReport } from "@/server/reports";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snapshot = await getReport(id);
  if (!snapshot) return new Response("Report unavailable", { status: 404 });
  return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#102620", color: "#f4f7f0", padding: "58px 72px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 36, fontWeight: 700 }}><span style={{ color: "#c6f681" }}>meterline</span><span style={{ fontSize: 26, color: "#b2c6b9" }}>/ Spend Check</span></div>
    <div style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: 31, color: "#d7e7dc" }}>Estimated annual LLM savings</span><span style={{ fontSize: 108, fontWeight: 700, color: "#c6f681" }}>{headlineMoney(snapshot.report.annual)}</span></div>
    <div style={{ display: "flex", borderTop: "1px solid #547365", paddingTop: 27, fontSize: 24, gap: 30 }}><span>{headlineMoney(snapshot.report.current)}/mo today</span><span>{headlineMoney(snapshot.report.optimized)}/mo optimised</span></div>
  </div>, { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400" } });
}
