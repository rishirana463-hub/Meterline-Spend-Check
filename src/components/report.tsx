import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Info } from "lucide-react";
import { leverNames, type Lever, type Report } from "@/lib/engine";
import { headlineMoney, money, number } from "@/lib/format";
import { qualities, tasks } from "@/lib/workload";

const colors: Record<Lever, string> = { model: "#22735a", routing: "#3a9074", cache: "#4ca384", batch: "#7171a6", commitment: "#9b6b32" };

export function ReportBody({ report, date, example = false, standalone = false }: { report: Report; date: string; example?: boolean; standalone?: boolean }) {
  const ratio = report.current > 0 ? Math.round(report.monthly / report.current * 100) : 0;
  const totals = Object.entries(report.levers) as [Lever, number][];
  const max = Math.max(...totals.map(([, amount]) => amount), 0.01);
  const Heading = standalone ? "h1" : "h2";
  return <>
    <div className="report-heading"><span className="feature-icon"><BarChart3 size={22} aria-hidden /></span><div><Heading>{example ? "Example savings report" : "Your savings report"}</Heading><p>Public USD prices checked <time dateTime={date}>{date}</time> · {report.details.length} {report.details.length === 1 ? "workload" : "workloads"}</p></div></div>
    <div className="summary-grid">
      <div className="metric panel"><span>Current monthly spend</span><strong>{headlineMoney(report.current)}</strong><small>Standard list rates</small></div>
      <div className="metric panel"><span>Optimised monthly spend</span><strong>{headlineMoney(report.optimized)}</strong><small>Includes assumed capacity discount</small></div>
      <div className="metric metric-accent"><span>Estimated annual savings</span><strong>{headlineMoney(report.annual)}</strong><small><ArrowDownRight size={16} aria-hidden /> {ratio}% projected reduction · {money(report.monthly)}/mo</small></div>
    </div>
    <div className="panel breakdown">
      <div className="breakdown-title"><h3>Where the savings come from</h3><span>Monthly · USD</span></div>
      <ul className="chart" aria-label="Monthly contribution by savings lever">
        {totals.map(([key, amount]) => <li key={key}><span>{leverNames[key]}</span><span className="chart-track" aria-hidden><i style={{ width: amount / max * 100 + "%", backgroundColor: colors[key] }} /></span><strong>{money(amount)}</strong></li>)}
      </ul>
      <details className="assumptions"><summary><Info size={16} aria-hidden /> Calculation assumptions</summary><p>We first compare keeping the original model, switching, and routing. We then price caching on the selected model mix, assuming up to 80% of eligible prefixes hit the cache. Batch pricing applies only to requests that can wait and interacts with caching according to provider rules. A hypothetical 20% Meterline discount applies to the remaining bill. Figures use captured token averages and assume existing spend is unoptimised list price.</p><Link href="/sources" className="text-link">See pricing and evidence <ArrowUpRight size={15} aria-hidden /></Link></details>
    </div>

    <div className="line-reports"><h3>Workload breakdown</h3>
      {report.details.map((item, i) => <article className="panel line-report" key={i}>
        <div className="line-title"><div><h4>{i + 1}. {tasks[item.line.task]}</h4><p>{number(item.line.requests)} requests/mo · {number(item.line.input)} input / {number(item.line.output)} output tokens · {qualities[item.line.quality]}</p></div><strong>{money(item.baseline - item.optimized)}/mo saved</strong></div>
        <div className="line-change"><div><span>Current model</span><strong>{item.current}</strong><small>{item.currentProvider} · {money(item.baseline)}/mo</small></div><ArrowRight size={19} aria-hidden /><div><span>Recommended plan</span><strong>{item.recommended}</strong><small>{money(item.optimized)}/mo with capacity discount</small></div></div>
        <p className="reason">{item.reason}</p>
        {item.routing && <p className="reason"><strong>{item.routing.applied ? "Applied routing" : "Routing alternative"}</strong> · {Math.round(item.routing.share * 100)}% of traffic to {item.routing.name}, for {money(item.routing.monthly)}/mo at list prices. The easy lane is capped at 25% to leave most traffic on the proven model. Confirm the split with real traffic.</p>}
        <details className="options"><summary>Compare {item.options.length || "eligible"} model options</summary>
          {item.options.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label="Model comparison table"><table><thead><tr><th scope="col">Model</th><th scope="col">Task tier</th><th scope="col">List / month</th><th scope="col">With cache / batch</th><th scope="col">Trade-off</th></tr></thead><tbody>{item.options.map((option) => <tr key={option.id}><th scope="row">{option.name}<small>{option.provider} · {money(option.inputRate)} in / {money(option.outputRate)} out per 1M</small></th><td>{option.tier}</td><td>{money(option.standard)}</td><td>{money(option.optimized)}</td><td>{option.tradeoff}</td></tr>)}</tbody></table></div> : <p>No listed models meet this workload’s quality and token limits.</p>}
        </details>
      </article>)}
    </div>
    {report.monthly < 50 && <p className="report-note"><Info size={18} aria-hidden /> We found under $50/month in modeled savings. Consider waiting for pricing changes before spending time on a migration.</p>}
  </>;
}
