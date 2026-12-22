import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, AudioLines } from "lucide-react";
import "@fontsource-variable/ibm-plex-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Meterline Spend Check", template: "%s | Meterline Spend Check" },
  description: "Estimate your LLM API bill and see which model changes, caching, batching, and routing are worth testing.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Meterline Spend Check home"><span className="brand-mark"><AudioLines size={22} aria-hidden /></span>meterline<span className="brand-divider" /><span className="brand-product">Spend Check</span></Link>
        <nav aria-label="Main navigation">
          <Link href="/#methodology">Methodology</Link>
          <Link href="/r/example" className="nav-example">Example report <ArrowUpRight size={15} aria-hidden /></Link>
        </nav>
      </div>
    </header>
    <main id="main">{children}</main>
    <footer className="site-footer">
      <div className="container footer-inner"><span><strong>meterline</strong> / Spend Check</span><span>USD estimates · A fictional Meterline product</span><Link href="/#methodology">How it works</Link></div>
    </footer>
  </body></html>;
}
