import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { models, priceDate } from "@/lib/catalog";
import { tierNames } from "@/lib/engine";
import { tasks } from "@/lib/workload";

export const metadata = { title: "Pricing and model tiers" };

export default function Sources() {
  return <section className="container report-page">
    <Link href="/#calculator" className="text-link back-link"><ArrowLeft size={17} aria-hidden /> Back to calculator</Link>
    <h1 className="secondary-title">Pricing and model tiers</h1><p className="muted">Standard text rates in USD per million tokens, checked {priceDate}. Tier labels reflect public model evidence and product judgment. Run your own task evaluations before switching.</p>
    <div className="sources-grid">{models.map((model) => <article className="panel source" key={model.id}><span>{model.provider}</span><h2>{model.name}</h2><p>${model.rates.input} input · ${model.rates.output} output</p>{model.long && <p>Above {model.long.above.toLocaleString("en-US")} input tokens: ${model.long.rates.input} in · ${model.long.rates.output} out</p>}
      <dl>{Object.entries(model.tiers).map(([task, value]) => <div key={task}><dt>{tasks[task as keyof typeof tasks]}</dt><dd>{tierNames[value]}</dd></div>)}</dl>
      <div className="source-links"><a href={model.pricing}>Official rates <ArrowUpRight size={14} aria-hidden /></a><a href={model.evidence}>Model evidence <ArrowUpRight size={14} aria-hidden /></a></div>
    </article>)}</div>
  </section>;
}
