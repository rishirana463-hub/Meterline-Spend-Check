import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Calculator } from "@/components/calculator";
import { priceDate } from "@/lib/catalog";
import { cacheHit, commitment, easyShare } from "@/lib/engine";

const faq = [
  ["What should I pull from my usage logs?", "Use a typical month of requests and average input and output tokens per request. Include billed reasoning tokens in outputs. Split workloads that use different models or have different quality and latency needs."],
  ["What happens to my inputs?", "Manual entries are saved in this browser. Optional AI intake sends your description to the model provider for extraction. Creating a public link or saving by email stores a report anyone with the link can open. Contact details stay separate."],
  ["Why might this differ from my bill?", "The baseline uses standard text list rates. Your invoice can reflect existing cache hits, negotiated prices, long-context charges, other modalities or tool fees. Compare against your invoice before budgeting."],
  ["How do the discounts interact?", `We compare model switches with routing, then apply caching and batching according to the selected models’ pricing rules. The scenario assumes up to ${cacheHit * 100}% eligible cache hits, up to ${easyShare * 100}% of traffic on an easier routing lane, and a hypothetical ${commitment * 100}% capacity discount on the remaining bill.`],
];

export default function Home() {
  return <>
    <section className="container masthead">
      <h1>Estimate your <span>LLM API bill.</span></h1>
      <p>Start with your token usage. See what model switches, caching, batching, and routing could change on your monthly bill.</p>
    </section>
    <section className="container calculator-section" id="calculator" aria-label="Spend calculator">
      <Calculator>
        <aside className="estimate-guide" aria-labelledby="guide-heading">
          <p className="data-label">How we calculate</p>
          <h2 id="guide-heading">List-price baseline</h2>
          <dl className="formula">
            <div><dt>Input cost per request</dt><dd>Input tokens × input rate ÷ 1M</dd></div>
            <div><dt>Output cost per request</dt><dd>Output tokens × output rate ÷ 1M</dd></div>
            <div><dt>Monthly baseline</dt><dd>Both costs × monthly requests</dd></div>
          </dl>
          <p>Use catalog rates in USD per million tokens. Long-context rates apply where modeled.</p>
          <Link href="/sources" className="text-link">Pricing and model tiers <ArrowUpRight size={16} aria-hidden /></Link>
          <p className="guide-date">Catalog snapshot <time dateTime={priceDate}>{priceDate}</time></p>
        </aside>
      </Calculator>
    </section>
    <section className="method-section" id="methodology">
      <div className="container method-grid">
        <div><h2>Methodology</h2><p>Use the estimate to decide what to test against your actual traffic and invoices.</p></div>
        <div className="faq">{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </div>
    </section>
  </>;
}
