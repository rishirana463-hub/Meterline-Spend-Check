import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { modelById } from "@/lib/catalog";
import { listCharges } from "@/lib/engine";
import { money, number } from "@/lib/format";
import type { Line } from "@/lib/workload";

export function Bill({ lines, children, needsReview = false }: { lines: Line[]; children: ReactNode; needsReview?: boolean }) {
  const items = lines.map(line => {
    const model = modelById(line.model);
    const charges = listCharges(model, line);
    return { ...charges, model, line };
  });
  const total = items.reduce((sum, item) => sum + item.total, 0);
  const requests = lines.reduce((sum, line) => sum + line.requests, 0);
  const input = items.reduce((sum, item) => sum + item.input, 0);
  const output = items.reduce((sum, item) => sum + item.output, 0);
  const shares = total ? 100 * input / total : 0;
  const rounding = Math.round(input * 100) + Math.round(output * 100) !== Math.round(total * 100);
  const meter = <div className="meter" aria-hidden="true">
    {!!requests && <><i style={{width: shares + "%"}} /><i style={{width: (100 - shares) + "%"}} /></>}
  </div>;

  return <>
    <a className="mobile-total" href="#bill">
      <span>Monthly estimate</span><strong>{requests ? money(total) : "—"}</strong>
      <ArrowDown size={17} aria-hidden /><span className="sr-only">View bill breakdown</span>
      {meter}
    </a>
    {children}
    <aside id="bill" className="bill" aria-labelledby="bill-title" tabIndex={-1}>
      <div className="bill-heading"><h2 id="bill-title">Monthly estimate</h2><span>USD</span></div>
      <div className={money(total).length > 10 ? "bill-amount compact" : "bill-amount"} role="status" aria-atomic="true">
        <span className="sr-only">Monthly list price </span>{requests ? money(total) : "—"}
      </div>
      <p>{requests ? number(requests) + (requests === 1 ? " request at list price" : " requests at list price") : needsReview ? "Review AI-filled fields before calculating any costs." : "Complete all workloads to see your total."}</p>
      {meter}
      <dl className="charges">
        {(["input", "output"] as const).map(side => {
          const tokens = lines.reduce((sum, line) => sum + line[side] * line.requests, 0);
          const charge = side === "input" ? input : output;
          const sameRate = items.every(item => item.rates[side] === items[0].rates[side]);
          return <div key={side}>
            <dt><i className={side} />{side === "input" ? "Input" : "Output"} tokens
              <small>{requests ? <>{number(tokens)} {sameRate && <>× ${items[0].rates[side]} / 1M</>}</> : "Awaiting usage"}</small>
            </dt>
            <dd>{requests ? money(charge) : "—"}</dd>
          </div>;
        })}
        <div className="unit-cost"><dt>Per 1,000 requests</dt><dd>{requests ? money(total * 1000 / requests) : "—"}</dd></div>
      </dl>
      {rounding && <p className="rounding">Line items are rounded separately. The total uses unrounded charges.</p>}
      {(items.length > 1 || items.some(item => item.rates !== item.model.rates)) &&
        <details className="bill-rates"><summary>Applied rates per 1M tokens</summary>
          {items.map(({model, rates}, i) => <p key={i}>{i + 1}. <Link href={"/sources#" + model.id}>{model.name}</Link> {rates !== model.rates && "(long context)"} · ${rates.input} in / ${rates.output} out</p>)}
        </details>}
      <button className="button primary" type="submit">{needsReview ? "Review and calculate" : "Calculate savings"} <ArrowRight size={19} aria-hidden /></button>
    </aside>
  </>;
}
