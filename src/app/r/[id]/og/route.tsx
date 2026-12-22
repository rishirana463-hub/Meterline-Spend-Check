import { ImageResponse } from "next/og";
import { money } from "@/lib/format";
import { getReport } from "@/server/reports";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snapshot = await getReport(id);
  if (!snapshot) return new Response("Report unavailable", { status: 404 });
  const { report } = snapshot;
  const large = report.current > 0 && report.monthly / report.current >= 0.9;
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#f7f6f2", color: "#181e2c", padding: "54px 66px", borderTop: "12px solid #2448c5" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 29 }}>
        <span style={{ fontWeight: 700, color: "#183694" }}>meterline / Spend Check</span>
        <span style={{ color: "#525c70" }}>{id === "example" ? "Example workload" : "Workload estimate"}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 30, color: "#525c70" }}>Modeled monthly savings</span>
        <span style={{ fontSize: 98, fontWeight: 700, color: "#183694" }}>{money(report.monthly)}</span>
        <span style={{ fontSize: 25, color: large ? "#744101" : "#525c70" }}>{large ? "Large modeled reduction. Validate on real traffic." : "Based on list rates and workload inputs."}</span>
      </div>
      <div style={{ display: "flex", gap: 48, borderTop: "1px solid #8995aa", paddingTop: 21, fontSize: 23 }}>
        <span>List-price baseline: {money(report.current)}/mo</span>
        <span>Modeled with assumed commitment: {money(report.optimized)}/mo</span>
      </div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
