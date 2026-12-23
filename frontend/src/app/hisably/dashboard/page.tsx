import type { Metadata } from "next";
import HisablyDashboard from "@/apps/hisably/dashboard";

export const metadata: Metadata = {
  title: "Dashboard — Hisably Personal Debt & Loan Tracker",
  description:
    "View your total borrowed, repaid, remaining payable, total lent, received, remaining receivable, and net position in Hisably.",
  keywords: [
    "Hisably Dashboard",
    "Debt Overview",
    "Loan Tracker Dashboard",
    "Personal Finance Summary",
  ],
  alternates: {
    canonical: "/hisably/dashboard",
  },
  openGraph: {
    title: "Dashboard | Hisably",
    description:
      "Real-time financial overview of your borrowed payables, lent receivables, upcoming due dates, and recent transactions.",
    url: "/hisably/dashboard",
    type: "website",
  },
};

export default function HisablyDashboardPage() {
  return <HisablyDashboard />;
}
