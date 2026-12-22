import Link from "next/link";
export default function NotFound() {
  return <section className="container report-page empty-state"><h1>Report unavailable</h1><p>Check the link or start a new estimate.</p><Link href="/#calculator" className="button dark">Build an estimate</Link></section>;
}
