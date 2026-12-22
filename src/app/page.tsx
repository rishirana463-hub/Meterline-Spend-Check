import Link from "next/link";
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, CircleCheck, Gauge, ShieldCheck } from "lucide-react";
import { calculate } from "@/lib/engine";
import { headlineMoney, money } from "@/lib/format";
import { sample } from "@/lib/workload";
import { priceDate, providers } from "@/lib/catalog";
import { Calculator } from "@/components/calculator";

const demo = calculate(sample);
const faq = [
  ["How accurate is this?", "Your estimate uses public USD list rates and the average token counts you supply. Include billed reasoning tokens in outputs. Real bills can vary with cache hits, prompt length, tokenization, negotiated rates, and tool fees. A model tier is a starting point for your own evaluation."],
  ["Is my data stored?", "Manual entries are saved in this browser. AI intake sends the description to the model provider for extraction. A report is stored when you create its link or save it by email. Anyone with that link can view workload details. Contact details stay separate."],
  ["Do I need an API key?", "No. You can fill in your usage manually or use plain-English intake when it’s available. The calculator uses list prices."],
  ["Can I model multiple workflows?", "Yes. Add up to eight lines and choose a separate model, task, quality floor, token average, and batch share for each."],
  ["Do caching and batch prices stack?", "Some providers stack them, others do not. Each line uses rates on the model that would actually serve the traffic, then applies the assumed 20% capacity discount to the remaining cost."],
];

export default function Home() {
  return <>
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-label"><Activity size={15} aria-hidden /> LLM API cost calculator</div>
          <h1>Know what your<br className="hero-break" /> LLMs <em>should cost.</em></h1>
          <p>Turn token usage into a clear cost estimate. Compare cheaper models and see what caching, batching, and routing could save.</p>
          <div className="hero-actions"><a href="#calculator" className="button primary">Calculate my savings <ArrowDown size={17} aria-hidden /></a><Link href="/r/example" className="button ghost">View example <ArrowUpRight size={17} aria-hidden /></Link></div>
          <div className="hero-trust"><CircleCheck size={16} aria-hidden /> Free to use <span /> No account required</div>
        </div>
        <div className="hero-visual">
          <div className="preview">
            <div className="preview-top"><span><Gauge size={17} aria-hidden /> Workload snapshot</span><span className="sample-pill">Example</span></div>
            <div className="preview-main"><span>Estimated annual savings</span><strong>{headlineMoney(demo.annual)}</strong><span className="preview-percent"><ArrowDown size={14} aria-hidden /> {Math.round(demo.monthly / demo.current * 100)}% projected reduction</span></div>
            <div className="preview-bars">
              <div><span>Current monthly</span><strong>{money(demo.current)}</strong></div><div className="preview-track"><i /></div>
              <div><span>Optimised monthly</span><strong>{money(demo.optimized)}</strong></div><div className="preview-track optimal"><i style={{ width: Math.max(3, demo.optimized / demo.current * 100) + "%" }} /></div>
            </div>
            <div className="preview-foot"><span>Support chatbot + ticket tagging</span><Link href="/r/example" aria-label="Open example report"><ArrowRight size={18} aria-hidden /></Link></div>
          </div>
        </div>
      </div>
    </section>
    <div className="provider-strip"><div className="container provider-inner"><span>Compare across</span>{providers.map(provider => <strong key={provider}>{provider === "Google" ? "Google Gemini" : provider}</strong>)}</div></div>
    <section className="container calculator-section" id="calculator">
      <div className="section-intro"><div><h2>Build your estimate</h2><p>Describe your usage or add workload details by hand.</p></div><span className="private-note"><ShieldCheck size={16} aria-hidden /> No email needed to calculate</span></div>
      <Calculator />
    </section>
    <section className="method-section" id="methodology">
      <div className="container method-grid">
        <div><h2>How the estimate works</h2><p>We use published prices and show where each dollar of savings comes from. Catalog checked <time dateTime={priceDate}>22 December 2026</time>.</p><Link href="/sources" className="text-link">Pricing sources and model tiers <ArrowUpRight size={16} aria-hidden /></Link></div>
        <div className="faq">{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </div>
    </section>
  </>;
}
