import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return <section className="container report-page empty-state">
    <h1>This link is unavailable.</h1>
    <p>Check the address, open the example report, or start a new estimate.</p>
    <div className="empty-actions">
      <Link href="/#calculator" className="button dark">Build an estimate <ArrowRight size={16} aria-hidden /></Link>
      <Link href="/r/example" className="text-link">Example report</Link>
    </div>
  </section>;
}
