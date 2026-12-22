"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Link2, Mail } from "lucide-react";
import type { Report } from "@/lib/engine";
import { money } from "@/lib/format";

type Intent = "report" | "alerts" | "call";
type Busy = "share" | Intent;

export function ReportActions({ report, id }: { report: Report; id?: string }) {
  const [published, setPublished] = useState(id);
  const [publicLink, setPublicLink] = useState("");
  const [mode, setMode] = useState<Intent>("report");
  const [busy, setBusy] = useState<Busy>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const high = report.monthly > 1000;
  const low = report.monthly < 50;
  const configuredBooking = process.env.NEXT_PUBLIC_BOOKING_URL;

  async function publish() {
    if (published) return published;
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report.details.map((row) => row.line)),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setPublished(data.id);
    return data.id as string;
  }

  async function share() {
    setBusy("share"); setError(""); setStatus("");
    try {
      const reportId = await publish();
      const link = new URL("/r/" + reportId, location.origin).href;
      setPublicLink(link);
      try { await navigator.clipboard.writeText(link); setStatus("Public report link copied."); }
      catch { setStatus("Your public report link is ready below."); }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn’t create a report link.");
    } finally { setBusy(undefined); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(mode); setError(""); setStatus("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const reportId = await publish();
      setPublicLink(new URL("/r/" + reportId, location.origin).href);
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, reportId, intent: mode }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const saved = mode === "alerts" ? "Price-drop signup saved." : mode === "call" ? "Call request saved." : "Report saved.";
      setStatus(saved + (result.emailSent ? " Your report link was emailed." : " Email delivery was unavailable. Your report link is below."));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn’t save your report.");
    } finally { setBusy(undefined); }
  }

  return <section className="panel save-panel" aria-label="Save or share this report">
    {high && <aside className="call-panel"><div><h3>Capture more savings with Meterline</h3><p>This workload shows {money(report.monthly)} in potential monthly savings, including {money(report.levers.commitment)} from the assumed capacity discount.</p></div>
      {configuredBooking ? <a href={configuredBooking} className="button dark">Book a call <ArrowUpRight size={16} aria-hidden /></a> : <button type="button" disabled={!!busy} onClick={() => { setMode("call"); document.getElementById("report-email")?.focus(); }} className="button dark">Request a call <ArrowUpRight size={16} aria-hidden /></button>}
    </aside>}
    <div className="save-title"><div><h3>Save or share this report</h3><p>Anyone with the link can see model choices, workload volumes, and savings. Your contact details stay private.</p></div><button type="button" className="button outline" disabled={!!busy} onClick={share}><Link2 size={16} aria-hidden />{busy === "share" ? "Preparing link…" : published ? "Copy public link" : "Create public link"}</button></div>
    {(high || low) && <label className="intent-label" htmlFor="save-intent">Reason for saving<select id="save-intent" value={mode} disabled={!!busy} onChange={(event) => setMode(event.target.value as Intent)}><option value="report">Email this report</option>{low && <option value="alerts">Tell me when prices drop for my stack</option>}{high && <option value="call">Request a call with Meterline</option>}</select></label>}
    <form className="save-form" onSubmit={save}>
      <div className="save-email"><label htmlFor="report-email">Email address<input id="report-email" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@company.com" /></label><button className="button dark" type="submit" disabled={!!busy}><Mail size={16} aria-hidden />{busy && busy !== "share" ? "Saving…" : mode === "alerts" ? "Sign up for alerts" : mode === "call" ? "Send call request" : "Email my report"}</button></div>
      <details><summary>Add optional details</summary><div className="field-grid"><label>Company<input name="company" autoComplete="organization" maxLength={100} /></label><label>Role<input name="role" autoComplete="organization-title" maxLength={80} /></label><label>Current monthly API spend<select name="spendBand"><option value="">Prefer not to say</option><option value="under-500">Below $500</option><option value="500-2k">$500–$1,999</option><option value="2k-10k">$2,000–$9,999</option><option value="over-10k">$10,000 or more</option></select></label></div></details>
    </form>
    <p className="feedback" role="status">{status}</p>{error && <p className="error" role="alert">{error}</p>}
    {publicLink && <a className="text-link public-link" href={publicLink}>Open public report <ArrowUpRight size={16} aria-hidden /></a>}
  </section>;
}
