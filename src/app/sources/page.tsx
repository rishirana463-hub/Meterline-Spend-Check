import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { models, priceDate, providers } from "@/lib/catalog";
import { tierNames } from "@/lib/engine";
import { tasks } from "@/lib/workload";

export const metadata = { title: "Pricing and model tiers" };

export default function Sources() {
  return <section className="container report-page catalog-page">
    <Link href="/#calculator" className="text-link back-link"><ArrowLeft size={16} aria-hidden /> Back to calculator</Link>
    <div className="report-heading">
      <h1>Pricing and model tiers</h1>
      <p>Standard text list rates in USD per million tokens. Catalog snapshot <time dateTime={priceDate}>{priceDate}</time>.</p>
      <p>Task tiers are estimates based on public model evidence and product judgment. Check current provider rates and evaluate candidate models on your own tasks.</p>
    </div>
    <nav className="catalog-nav" aria-label="Jump to provider">
      {providers.map(provider => <a href={`#${provider.toLowerCase()}`} key={provider}>{provider}</a>)}
    </nav>
    {providers.map(provider => <section className="catalog-provider" id={provider.toLowerCase()} aria-labelledby={`catalog-${provider}`} key={provider}>
      <h2 id={`catalog-${provider}`}>{provider === "DeepSeek" ? "DeepSeek family (direct and Together)" : provider}</h2>
      <table className="catalog-table" aria-label={`${provider} standard text rates`}>
        <thead><tr><th scope="col">Model</th><th scope="col">Input</th><th scope="col">Output</th></tr></thead>
        <tbody>{models.filter(model => model.provider === provider).map(model => <tr id={model.id} key={model.id}>
          <th scope="row">
            <span className="catalog-model">{model.name}{model.preview ? " (preview)" : ""}</span>
            {model.long && <small className="long-rates">Above {model.long.above.toLocaleString("en-US")} input tokens · ${model.long.rates.input} in / ${model.long.rates.output} out</small>}
            <details className="catalog-details"><summary>Task tiers and sources<span className="sr-only"> for {model.name}</span></summary>
              <dl>{Object.entries(model.tiers).map(([task, value]) => <div key={task}><dt>{tasks[task as keyof typeof tasks]}</dt><dd>{tierNames[value]}</dd></div>)}</dl>
              <p>{model.tradeoff}{model.preview && " Preview offerings can be priced as current usage but are excluded from automatic recommendations."}</p><div className="source-links"><a href={model.pricing}>Provider pricing <ArrowUpRight size={14} aria-hidden /></a><a href={model.evidence}>Model evidence <ArrowUpRight size={14} aria-hidden /></a></div>
            </details>
          </th>
          <td>${model.rates.input}</td><td>${model.rates.output}</td>
        </tr>)}</tbody>
      </table>
    </section>)}
  </section>;
}
