"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown, Plus, RotateCcw, SlidersHorizontal, TextQuote, Trash2 } from "lucide-react";
import { modelById, models, providers, priceDate } from "@/lib/catalog";
import { calculate, type Report } from "@/lib/engine";
import { descriptionLimit, intakeOutput, maxLines, qualities, sample, sampleDescription, tasks, usesSample, workloadLine, type Field } from "@/lib/workload";
import { Bill } from "./bill";
import { ReportBody } from "./report";
import { ReportActions } from "./report-actions";

type Draft = { id: string; values: Record<Field, string>; inferred: Field[]; expandSavings?: boolean; reviewPending?: boolean };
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

function fromLine(line: Record<Field, string | number | null>, inferred: Field[] = [], id: string = crypto.randomUUID()): Draft {
  const values = Object.fromEntries(Object.keys(blank).map((key) => [key, String(line[key as Field] ?? "")])) as Draft["values"];
  const expandSavings = !values.batch || !values.prefix || inferred.some(key => key === "batch" || key === "prefix");
  return { id, values, inferred, expandSavings };
}

function parseDraft(row: Draft) {
  const numbers = Object.fromEntries(numeric.map(key => [key, row.values[key] === "" ? NaN : Number(row.values[key])]));
  return workloadLine.safeParse({ ...row.values, ...numbers });
}

const example = fromLine(sample[0], [], "example");

export function Calculator() {
  const [drafts, setDrafts] = useState<Draft[]>([example]);
  const parsed = drafts.map(parseDraft);
  const validLines = parsed.flatMap(result => result.success ? [result.data] : []);
  const needsReview = drafts.some(row => row.reviewPending);
  const isExample = validLines.length === drafts.length && usesSample(validLines);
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

  function clear() {
    seq.current++;
    setDrafts([first]);
    setDescription("");
    setMessage("");
    setFormError("");
    setReport(undefined);
  }

  function useSample() {
    seq.current++;
    setDescription(sampleDescription);
    setDrafts(sample.map((line) => fromLine(line)));
    setMessage("");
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
      const lines = result.lines.map(({ inferred, ...line }) => ({ ...fromLine(line, inferred), reviewPending: true }));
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
    for (const [index, result] of parsed.entries()) {
      const row = drafts[index];
      if (!result.success) {
        setFormError("Workload " + (index + 1) + " · " + result.error.issues[0].message);
        const issue = result.error.issues[0].path[0];
        document.getElementById(row.id + "-" + String(issue))?.focus();
        return;
      }
    }
    setFormError("");
    setDrafts(rows => rows.map(row => ({ ...row, reviewPending: false })));
    setReport(calculate(validLines));
  }

  return <>
    <form onSubmit={submit} className="worksheet-layout">
      <Bill needsReview={needsReview} lines={!needsReview && validLines.length === drafts.length ? validLines : []}>
        <div className="worksheet">
          <div className="worksheet-heading">
            <h2><SlidersHorizontal size={19} aria-hidden />Workload{drafts.length > 1 && "s"}</h2>
            {isExample && <span className="sample-tag">Example</span>}
            <button type="button" className="text-link clear" onClick={clear}><RotateCcw size={15} aria-hidden /> Clear</button>
          </div>
          <details className="intake">
            <summary><TextQuote size={18} aria-hidden />Fill from a description <span>Optional AI</span><ChevronDown size={16} aria-hidden /></summary>
            <div className="intake-body">
              <label htmlFor="description">Describe your workload</label>
              <p id="intake-help">Your description is sent to the model provider. Leave out secrets and customer data, and review any inferred fields.</p>
              <textarea id="description" aria-describedby="intake-help" maxLength={descriptionLimit} value={description}
                placeholder="Describe which models you use, monthly request counts, and typical input and output tokens."
                onChange={(event) => { seq.current++; setDescription(event.target.value); }} />
              <div className="intake-foot"><button className="button outline" type="button" disabled={generating || description.trim().length < 12} onClick={interpret}>{generating ? "Reading workload…" : "Fill from description"}</button><span>{description.length}/{descriptionLimit}</span></div>
            </div>
          </details>
          <p className="feedback intake-feedback" role="status">{message}</p>

            {drafts.map((row, index) => {
              const provider = row.values.model ? modelById(row.values.model).provider : "";
              const inputLabel = (field: Field, label: string) => <>{label}{row.inferred.includes(field) && <small className="inferred">Inferred</small>}</>;
              const numericField = (field: Numeric, hint?: string) => {
                const [label, min, max, placeholder] = labels[field];
                const id = row.id + "-" + field;
                return <div key={field}>
                  <label htmlFor={id}>{inputLabel(field, label)}</label>
                  <input id={id} type="number" onInvalid={event => { const panel = event.currentTarget.closest("details"); if (panel) panel.open = true; }} inputMode="numeric" required min={min} max={max} step={1}
                    aria-describedby={hint ? id + "-help" : undefined}
                    value={row.values[field]} placeholder={"e.g. " + placeholder} onChange={(event) => edit(row.id, field, event.target.value)} />
                  {hint && <span className="field-help" id={id + "-help"}>{hint}</span>}
                </div>;
              };
              return <fieldset className="workload" key={row.id}>
                <legend className="sr-only">Workload {index + 1}</legend>
                {drafts.length > 1 && <div className="workload-title"><h3>Workload {index + 1}</h3><button className="icon-button" type="button" aria-label={"Remove workload " + (index + 1)} onClick={() => {
                  if (!window.confirm("Remove workload " + (index + 1) + "?")) return;
                  seq.current++; setFormError(""); setReport(undefined); setDrafts((list) => list.filter((item) => item.id !== row.id));
                }}><Trash2 size={17} aria-hidden /></button></div>}
                <div className="field-grid">
                  <label>Provider<select value={provider} onChange={(event) => edit(row.id, "model", models.find((model) => model.provider === event.target.value)?.id ?? "")}>
                    <option value="">Select provider</option>{providers.map((name) => <option key={name}>{name}</option>)}
                  </select></label>
                  <label>{inputLabel("model", "Current model")}<select id={row.id + "-model"} required value={row.values.model} onChange={(event) => edit(row.id, "model", event.target.value)}>
                    <option value="">Select model</option>{models.filter((model) => !provider || model.provider === provider).map((model) => <option key={model.id} value={model.id}>{model.name}{model.preview ? " (preview)" : ""}</option>)}
                  </select></label>
                  <label>{inputLabel("task", "Task type")}<select id={row.id + "-task"} required value={row.values.task} onChange={(event) => edit(row.id, "task", event.target.value)}>
                    <option value="">Select task</option>{Object.entries(tasks).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                  </select></label>
                <label>{inputLabel("quality", "Minimum quality")}<select id={row.id + "-quality"} required value={row.values.quality} onChange={(event) => edit(row.id, "quality", event.target.value)}>
                    <option value="">Select quality</option>{Object.entries(qualities).map(([key]) => <option value={key} key={key}>{key === "frontier" ? "Must stay frontier" : key === "balanced" ? "Good enough" : "Cheapest that works"}</option>)}
                  </select></label>
                </div>
              <div className="usage-fields">
                <div className="field-grid volume-fields">
                  {numericField("requests")}{numericField("input")}{numericField("output")}
                </div>
                <details className="savings-settings" open={row.expandSavings}>
                  <summary>Caching &amp; batching <span>{row.values.prefix || "—"}% prefix · {row.values.batch || "—"}% batch</span><ChevronDown size={16} aria-hidden /></summary>
                  <div className="field-grid savings-fields">
                  {numericField("prefix", "Share of input tokens in a reusable prefix.")}
                  {numericField("batch", "Share of requests that can run in a batch.")}
                  </div>
                </details>
              </div>
              </fieldset>;
            })}
            <div className="form-actions"><button className="button outline" type="button" disabled={drafts.length >= maxLines} onClick={() => {
              seq.current++; setFormError(""); setReport(undefined); setDrafts((list) => [...list, { ...first, id: crypto.randomUUID() }]);
            }}><Plus size={17} aria-hidden /> Add workload</button><button type="button" className="text-link" onClick={useSample}>Load full example</button></div>
            {formError && <p className="error worksheet-error" role="alert">{formError}</p>}
        </div>
      </Bill>
    </form>
    {report && <section ref={resultRef} tabIndex={-1} aria-label="Savings report" className="inline-report">
      <ReportBody report={report} date={priceDate} />
      <ReportActions report={report} />
    </section>}
  </>;
}
