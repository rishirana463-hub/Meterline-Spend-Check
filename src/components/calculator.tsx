"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Calculator as CalcIcon, Layers, Plus, Sparkles, Trash2 } from "lucide-react";
import { modelById, models, providers, priceDate } from "@/lib/catalog";
import { calculate, type Report } from "@/lib/engine";
import { descriptionLimit, intakeOutput, maxLines, qualities, sample, sampleDescription, tasks, workloadLine, type Field, type Line } from "@/lib/workload";
import { ReportBody } from "./report";
import { ReportActions } from "./report-actions";

type Draft = { id: string; values: Record<Field, string>; inferred: Field[] };
const storageKey = "meterline.workload.v1";
const blank = { model: "", requests: "", input: "", output: "", task: "", quality: "balanced", prefix: "0", batch: "0" };
const first: Draft = { id: "first", values: blank, inferred: [] };
const numeric = ["requests", "input", "output", "prefix", "batch"] as const;
type Numeric = typeof numeric[number];
const labels: Record<Numeric, [string, number, number, string]> = {
  requests: ["Requests per month", 1, 1_000_000_000, "40,000"],
  input: ["Input tokens / request", 1, 1_048_576, "5,800"],
  output: ["Output tokens / request", 0, 262_144, "450"],
  prefix: ["Repeated prefix (%)", 0, 100, "0"],
  batch: ["Can wait up to 24h (%)", 0, 100, "0"],
};

function fromLine(line: Record<Field, string | number | null>, inferred: Field[] = []): Draft {
  const values = Object.fromEntries(Object.keys(blank).map((key) => [key, String(line[key as Field] ?? "")])) as Draft["values"];
  return { id: crypto.randomUUID(), values, inferred };
}

export function Calculator() {
  const [drafts, setDrafts] = useState<Draft[]>([first]);
  const [description, setDescription] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [report, setReport] = useState<Report>();
  const seq = useRef(0);
  const resultRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reload = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const draft = JSON.parse(raw) as Draft[];
          if (Array.isArray(draft) && draft.length > 0 && draft.length <= maxLines && draft.every((item) =>
            typeof item.id === "string" && Array.isArray(item.inferred) && Object.keys(blank).every((key) =>
              typeof item.values?.[key as Field] === "string")
            && (!item.values.model || models.some((m) => m.id === item.values.model)))) {
            setDrafts(draft);
          }
        }
      } catch { /* storage may be unavailable */ }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(reload);
  }, []);

  useEffect(() => {
    if (hydrated) try { localStorage.setItem(storageKey, JSON.stringify(drafts)); } catch { /* private mode or quota */ }
  }, [drafts, hydrated]);

  useEffect(() => {
    if (report) resultRef.current?.focus();
  }, [report]);

  function edit(id: string, field: Field, value: string) {
    seq.current++;
    setDrafts((list) => list.map((row) => row.id === id
      ? { ...row, values: { ...row.values, [field]: value }, inferred: row.inferred.filter((key) => key !== field) }
      : row));
    setFormError("");
    setReport(undefined);
  }

  function useSample() {
    seq.current++;
    setDescription(sampleDescription);
    setDrafts(sample.map((line) => fromLine(line)));
    setMessage("Example loaded. Review the two workloads below.");
    setFormError("");
    setReport(undefined);
  }

  async function interpret() {
    setGenerating(true);
    setMessage("");
    const requestId = ++seq.current;
    try {
      const response = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description }) });
      const data = await response.json();
      if (requestId !== seq.current) return;
      if (!response.ok) { setMessage(data.error); return; }
      const result = intakeOutput.parse(data);
      const lines = result.lines.map(({ inferred, ...line }) => fromLine(line, inferred));
      setDrafts(lines);
      setMessage("Draft created. Review inferred values and complete any empty fields before calculating.");
      setFormError("");
      setReport(undefined);
    } catch {
      if (seq.current === requestId) setMessage("AI intake is unavailable. Enter your usage manually below.");
    } finally { setGenerating(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines: Line[] = [];
    for (const [index, row] of drafts.entries()) {
      const values = { ...row.values, ...Object.fromEntries(numeric.map((key) => [key, row.values[key] === "" ? NaN : Number(row.values[key])])) };
      const result = workloadLine.safeParse(values);
      if (!result.success) {
        setFormError("Workload " + (index + 1) + " · " + result.error.issues[0].message);
        const issue = result.error.issues[0].path[0];
        document.getElementById(row.id + "-" + String(issue))?.focus();
        return;
      }
      lines.push(result.data);
    }
    setFormError("");
    setReport(calculate(lines));
  }

  return <>
    <div className="intake panel">
      <div className="intake-head"><span className="feature-icon"><Sparkles size={19} aria-hidden /></span><div><h3><label htmlFor="description">Describe your workload</label></h3><p id="intake-help">Optional AI intake. Review extracted fields before calculating. Leave out secrets and customer data.</p></div><button type="button" className="text-link sample-button" onClick={useSample}>Use an example <ArrowRight size={16} aria-hidden /></button></div>
      <textarea id="description" aria-describedby="intake-help" maxLength={descriptionLimit} value={description}
        placeholder="E.g. We run a support bot on GPT-6.3 Astra, 40k chats a month, with a long shared system prompt…"
        onChange={(event) => { seq.current++; setDescription(event.target.value); }} />
      <div className="intake-foot"><button className="button outline" type="button" disabled={generating || description.trim().length < 12} onClick={interpret}><Sparkles size={16} aria-hidden /> {generating ? "Reading workload…" : "Fill from description"}</button><span>{description.length}/{descriptionLimit}</span></div>
      <p className="feedback" role="status">{message}</p>
    </div>
    <form onSubmit={submit} className="workload-form">
      {drafts.map((row, index) => {
        const provider = row.values.model ? modelById(row.values.model).provider : "";
        const inputLabel = (field: Field, label: string) => <>{label}{row.inferred.includes(field) && <small className="inferred">Inferred</small>}</>;
        return <fieldset className="panel workload" key={row.id}>
          <legend className="sr-only">Workload {index + 1}</legend>
          <div className="workload-title"><span className="feature-icon neutral"><Layers size={17} aria-hidden /></span><h3>Workload {index + 1}</h3>{drafts.length > 1 && <button className="icon-button" type="button" aria-label={"Remove workload " + (index + 1)} onClick={() => {
            if (!window.confirm("Remove workload " + (index + 1) + "?")) return;
            seq.current++; setReport(undefined); setDrafts((list) => list.filter((item) => item.id !== row.id));
          }}><Trash2 size={17} aria-hidden /></button>}</div>
          <div className="field-grid">
            <label>Provider<select value={provider} onChange={(event) => edit(row.id, "model", models.find((model) => model.provider === event.target.value)?.id ?? "")}>
              <option value="">Select provider</option>{providers.map((name) => <option key={name}>{name}</option>)}
            </select></label>
            <label>{inputLabel("model", "Current model")}<select id={row.id + "-model"} required value={row.values.model} onChange={(event) => edit(row.id, "model", event.target.value)}>
              <option value="">Select model</option>{models.filter((model) => !provider || model.provider === provider).map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
            </select></label>
            <label>{inputLabel("task", "Task type")}<select id={row.id + "-task"} required value={row.values.task} onChange={(event) => edit(row.id, "task", event.target.value)}>
              <option value="">Select task</option>{Object.entries(tasks).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select></label>
            <label>{inputLabel("quality", "Quality requirement")}<select id={row.id + "-quality"} required value={row.values.quality} onChange={(event) => edit(row.id, "quality", event.target.value)}>
              <option value="">Select quality</option>{Object.entries(qualities).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select></label>
            {numeric.map((field) => {
              const [label, min, max, placeholder] = labels[field];
              return <label key={field}>{inputLabel(field, label)}
                <input id={row.id + "-" + field} type="number" inputMode="numeric" required min={min} max={max} step={1}
                  value={row.values[field]} placeholder={placeholder} onChange={(event) => edit(row.id, field, event.target.value)} />
              </label>;
            })}
          </div>
        </fieldset>;
      })}
      <div className="form-actions"><button className="button outline" type="button" disabled={drafts.length >= maxLines} onClick={() => {
        seq.current++; setReport(undefined); setDrafts((list) => [...list, { ...first, id: crypto.randomUUID() }]);
      }}><Plus size={17} aria-hidden /> Add workload</button><button className="button dark" type="submit"><CalcIcon size={17} aria-hidden /> Calculate savings <ArrowRight size={17} aria-hidden /></button></div>
      {formError && <p className="error" role="alert">{formError}</p>}
    </form>
    {report && <section ref={resultRef} tabIndex={-1} aria-label="Savings report" className="inline-report">
      <ReportBody report={report} date={priceDate} />
      <ReportActions report={report} />
    </section>}
  </>;
}
