import Link from "next/link";
import { CalendarDays, ArrowUpRight } from "lucide-react";
import { Calculator } from "@/components/calculator";
import { priceDate } from "@/lib/catalog";
import { cacheHit, commitment, easyShare } from "@/lib/engine";

const faq = [
  ["How is the monthly bill calculated?", "Multiply requests by average tokens per request, then multiply by the model’s rate per million tokens and divide by one million. Do this for input and output separately and add the charges. For long prompts, we use the applicable long-context rates in the catalog."],
  ["What should I pull from my usage logs?", "Use a typical month of requests and average input and output tokens per request. Include billed reasoning tokens in outputs. Split workloads that use different models or have different quality and latency needs."],
  ["What happens to my inputs?", "Manual entries are saved in this browser. Optional AI intake sends your description to the model provider for extraction. Creating a public link or saving by email stores a report anyone with the link can open. Contact details stay separate."],
  ["Why might this differ from my bill?", "The baseline uses standard text list rates. Your invoice can reflect existing cache hits, negotiated prices, long-context charges, other modalities or tool fees. Compare against your invoice before budgeting."],
  ["How do the discounts interact?", `We compare model switches with routing, then apply caching and batching according to the selected models’ pricing rules. The scenario assumes up to ${cacheHit * 100}% eligible cache hits, up to ${easyShare * 100}% of traffic on an easier routing lane, and a hypothetical ${commitment * 100}% capacity discount on the remaining bill.`],
];

export default function Home() {
  return <>
    <section className="container masthead">
      <div>
        <h1>LLM cost calculator</h1>
        <p>Estimate your monthly API bill and compare ways to lower it.</p>
      </div>
      <Link className="rate-link" href="/sources"><CalendarDays size={16} aria-hidden />Rates from <time dateTime={priceDate}>{new Date(priceDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</time><ArrowUpRight size={15} aria-hidden /></Link>
    </section>
    <section className="container calculator-section" id="calculator" aria-label="Spend calculator">
      <Calculator />
    </section>
    <section className="method-section" id="methodology">
      <div className="container method-grid">
        <div><h2>Methodology</h2><p>Use the estimate to decide what to test against your actual traffic and invoices.</p></div>
        <div className="faq">{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </div>
    </section>
  </>;
}
