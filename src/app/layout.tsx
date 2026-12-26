import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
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
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden><i /><i /><i /></span>
          <span className="brand-name">meterline</span>{" "}<span className="brand-product">Spend Check</span><span className="sr-only"> home</span>
        </Link>
        <Navigation />
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="site-footer">
      <div className="container footer-inner"><span><strong>meterline</strong> / Spend Check</span><span>Estimates in USD</span><Link href="/#methodology">Methodology</Link></div>
    </footer>
  </body></html>;
}
