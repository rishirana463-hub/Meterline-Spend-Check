import { ArrowRight } from "lucide-react";
import { modelById } from "@/lib/catalog";
import { listCharges } from "@/lib/engine";
import { money, number } from "@/lib/format";
import type { Line } from "@/lib/workload";

export function Bill({ lines }: { lines: Line[] }) {
  const items = lines.map(line => {
    const model = modelById(line.model);
    const charges = listCharges(model, line);
    return { ...charges, model, line };
  });
  const total = items.reduce((sum, item) => sum + item.total, 0);
  const requests = lines.reduce((sum, line) => sum + line.requests, 0);
  const input = items.reduce((sum, item) => sum + item.input, 0);
  const shares = total ? 100 * input / total : 0;

  return <aside className="bill" aria-labelledby="bill-title">
    <div className="bill-heading"><h2 id="bill-title">Monthly estimate</h2><span>USD</span></div>
    <div className="bill-amount" role="status" aria-atomic="true">
      <span className="sr-only">Monthly list price </span>{requests ? money(total) : "—"}
    </div>
    <p>{requests ? number(requests) + " requests at list price" : "Complete all workloads to see your total."}</p>
    <div className="meter" aria-hidden="true">
      {!!requests && <><i style={{width: shares + "%"}} /><i style={{width: (100 - shares) + "%"}} /></>}
    </div>
    <dl className="charges">
      {(["input", "output"] as const).map(side => {
        const tokens = lines.reduce((sum, line) => sum + line[side] * line.requests, 0);
        const charge = items.reduce((sum, item) => sum + item[side], 0);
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
    {(items.length > 1 || items.some(item => item.rates !== item.model.rates)) &&
      <details className="bill-rates"><summary>Applied rates per 1M tokens</summary>
        {items.map(({model, rates}, i) => <p key={i}>{i + 1}. {model.name} {rates !== model.rates && "(long context)"} · ${rates.input} in / ${rates.output} out</p>)}
      </details>}
    <button className="button primary" type="submit">Calculate savings <ArrowRight size={19} aria-hidden /></button>
  </aside>;
}
