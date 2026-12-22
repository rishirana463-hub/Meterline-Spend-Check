import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReportBody } from "@/components/report";
import { ReportActions } from "@/components/report-actions";
import { headlineMoney } from "@/lib/format";
import { getReport } from "@/server/reports";
import { publicOrigin } from "@/server/http";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const snapshot = await getReport(id);
  if (!snapshot) return { title: "Report unavailable" };
  const title = headlineMoney(snapshot.report.annual) + " in estimated annual LLM savings";
  const description = "See the model, cache, batch, and routing breakdown for this workload.";
  const url = publicOrigin() + "/r/" + id;
  const images = [{ url: url + "/og", width: 1200, height: 630, alt: title }];
  return { title, description, robots: { index: false, follow: true },
    openGraph: { title, description, type: "website", url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const snapshot = await getReport(id);
  if (!snapshot) notFound();
  return <section className="container report-page">
    <Link href="/#calculator" className="text-link back-link"><ArrowLeft size={17} aria-hidden /> Build my estimate</Link>
    <ReportBody report={snapshot.report} date={snapshot.priceDate} example={id === "example"} standalone />
    {id !== "example" && <ReportActions report={snapshot.report} id={id} />}
  </section>;
}
