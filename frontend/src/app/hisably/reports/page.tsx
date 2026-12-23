import type { Metadata } from "next";
import HisablyReportsView from "@/apps/hisably/reports";

export const metadata: Metadata = {
  title: "Reports & Reconciliation — Hisably",
  description:
    "Review person-wise and note-wise borrowed vs lent summaries and export CSV reports in Hisably.",
  keywords: [
    "Hisably Reports",
    "Debt Reconciliation",
    "Person Summary",
    "CSV Export",
  ],
  alternates: {
    canonical: "/hisably/reports",
  },
  openGraph: {
    title: "Reports & Summary | Hisably",
    description:
      "Separate borrowed and lent person summaries and note reconciliations.",
    url: "/hisably/reports",
    type: "website",
  },
};

export default function HisablyReportsPage() {
  return <HisablyReportsView />;
}
