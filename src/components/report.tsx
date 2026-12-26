import Link from "next/link";
import { ArrowRight, ArrowUpRight, Info } from "lucide-react";
import { cacheHit, commitment, easyShare, leverNames, orderedLevers, type Report } from "@/lib/engine";
import { headlineMoney, money, number } from "@/lib/format";
import { qualities, tasks, usesSample } from "@/lib/workload";

const percentage = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

export function ReportBody({ report, date, example = false, standalone = false }: { report: Report; date: string; example?: boolean; standalone?: boolean }) {
  const simulated = example || usesSample(report.details.map(item => item.line));
  const ratio = report.current > 0 ? report.monthly / report.current : 0;
  const reduction = ratio > 0.999 && ratio < 1 ? ">99.9%" : ratio > 0 && ratio < 0.001 ? "<0.1%" : percentage.format(ratio);
  const totals = orderedLevers(report.levers);
  const chartScale = Math.max(report.monthly, ...totals.map(([, amount]) => Math.abs(amount)));
  const beforeCommitment = report.optimized + report.levers.commitment;
  const Heading = standalone ? "h1" : "h2";
  const SectionHeading = standalone ? "h2" : "h3";
  const WorkloadHeading = standalone ? "h3" : "h4";
  return <>
    <div className="report-heading">
      <Heading>{simulated ? "Example savings report" : "Savings report"}</Heading>
      <p>{simulated && (report.details.length === 1 ? "Simulated support chatbot · " : "Simulated support chatbot and ticket tagging · ")}{report.details.length} {report.details.length === 1 ? "workload" : "workloads"} · Catalog snapshot <time dateTime={date}>{date}</time></p>
    </div>
    <div className="report-overview">
      <div className="bill-ledger">
        <SectionHeading>Monthly API bill</SectionHeading>
        <dl>
          <div><dt>Current at list rates</dt><dd>{money(report.current)}</dd></div>
          <div><dt>Modeled before commitment</dt><dd>{money(beforeCommitment)}</dd></div>
          <div className="bill-assumption"><dt>Assumed capacity discount ({percentage.format(commitment)})</dt><dd>{report.levers.commitment > 0 ? "−" : ""}{money(report.levers.commitment)}</dd></div>
          <div className="bill-total"><dt>Modeled with commitment</dt><dd>{money(report.optimized)}</dd></div>
        </dl>
      </div>
      <div className="savings-total">
        <p className="data-label">Modeled monthly savings</p>
        <strong>{money(report.monthly)}</strong>
        <p>{reduction} below the list-price baseline</p>
        <div><span>Annualized at the same usage</span><strong>{headlineMoney(report.annual)}</strong></div>
      </div>
    </div>
    <p className={ratio >= 0.9 ? "report-note caution" : "report-note"}><Info size={18} aria-hidden /> <span>
      {ratio >= 0.9 && <><strong>Unusually large reduction.</strong> {report.levers.model > report.monthly / 2 && <>Model switches alone account for {money(report.levers.model)}/mo of the savings. </>}Check that lower-cost plans meet your quality requirements on real traffic. </>}
      {report.monthly > 0 && beforeCommitment >= report.current - Number.EPSILON * report.current * 4 &&
        <strong>All savings depend on securing the capacity discount. </strong>}
      The capacity discount is hypothetical. Check your invoice and contract terms before budgeting.
    </span></p>
    <section className="breakdown">
      <div className="breakdown-title"><SectionHeading>Where the savings come from</SectionHeading><span className="data-label">USD / month</span></div>
      <ul className="chart" aria-label="Monthly contribution by savings lever">
        {totals.map(([key, amount]) => <li key={key}><span>{key === "commitment" ? "Capacity assumption" : leverNames[key]}</span><span className="chart-track" aria-hidden><i className={amount < 0 ? "added-cost" : key === "commitment" ? "assumed" : undefined} style={{ width: (chartScale > 0 ? Math.abs(amount) / chartScale * 100 : 0) + "%" }} /></span><strong>{money(amount)}</strong></li>)}
      </ul>
      <details className="assumptions"><summary>Calculation assumptions</summary>
        <p>We compare keeping the current model, switching, and routing. Caching assumes up to {percentage.format(cacheHit)} of eligible prefixes are cache hits. Batch pricing applies to requests that can wait, following provider-specific rules. The hypothetical {percentage.format(commitment)} capacity discount applies to the remaining bill.</p>
        <Link href="/sources" className="text-link">See pricing and evidence <ArrowUpRight size={15} aria-hidden /></Link>
      </details>
    </section>

    <section className="line-reports"><SectionHeading>Workload breakdown</SectionHeading>
      {report.details.map((item, i) => <article className="line-report" key={i}>
        <div className="line-title">
          <div><p className="data-label">Workload {i + 1}</p><WorkloadHeading>{tasks[item.line.task]}</WorkloadHeading><p>{number(item.line.requests)} requests/mo · {number(item.line.input)} input / {number(item.line.output)} output tokens · {qualities[item.line.quality]} quality floor · {item.line.prefix}% repeated prefix · {item.line.batch}% batchable</p></div>
          <strong>{money(item.baseline - item.optimized)}/mo modeled savings</strong>
        </div>
        <div className="line-change">
          <div><span>Current model</span><strong>{item.current}</strong><small>{item.currentProvider} · {money(item.baseline)}/mo</small></div>
          <ArrowRight size={19} aria-hidden />
          <div><span>Modeled plan</span><strong>{item.recommended}</strong><small>{money(item.optimized)}/mo with assumed commitment</small></div>
        </div>
        <p className="reason">{item.reason}</p>
        {item.routing && <p className="reason"><strong>{item.routing.applied ? "Applied routing." : "Routing alternative."}</strong> Send {percentage.format(item.routing.share)} of traffic to {item.routing.name} to save {money(item.routing.monthly)}/mo versus keeping all traffic on the current model at list rates. Confirm the split with real traffic. The modeled routing share is capped at {percentage.format(easyShare)}.</p>}
        <details className="options"><summary>Compare {item.options.length || "eligible"} model options</summary>
          {item.options.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label={`Model comparison table, workload ${i + 1}`}>
            <table className="model-comparison"><thead><tr><th scope="col">Model</th><th scope="col">Task tier</th><th scope="col">List / month</th><th scope="col">With cache / batch</th><th scope="col">Trade-off</th></tr></thead>
            <tbody>{item.options.map((option) => <tr key={option.id}><th scope="row">{option.name}<small>{option.provider} · {money(option.inputRate)} in / {money(option.outputRate)} out per 1M</small></th><td>{option.tier}</td><td>{money(option.standard)}</td><td>{money(option.optimized)}</td><td>{option.tradeoff}</td></tr>)}</tbody></table>
          </div> : <p>No listed models meet this workload’s quality and token limits.</p>}
        </details>
      </article>)}
    </section>
    {report.monthly < 50 && <p className="report-note"><Info size={18} aria-hidden /> <span>Modeled savings are under $50/month. Weigh the time a migration would take against the expected reduction.</span></p>}
  </>;
}
