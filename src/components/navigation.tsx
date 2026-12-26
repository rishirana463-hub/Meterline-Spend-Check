"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export function Navigation() {
  const path = usePathname();
  return <nav aria-label="Main navigation">
    <Link href="/" className="nav-calculator" aria-current={path === "/" ? "page" : undefined}>Calculator</Link>
    <Link href="/sources" aria-current={path === "/sources" ? "page" : undefined}>Pricing</Link>
    <Link href="/r/example" className="nav-example" aria-current={path === "/r/example" ? "page" : undefined}>Example report <ArrowUpRight size={15} aria-hidden /></Link>
  </nav>;
}
