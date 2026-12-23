import type { Metadata } from "next";
import { DebtListView } from "@/apps/hisably/debts/DebtListView";

export const metadata: Metadata = {
  title: "Lent Money (Receivables) — Hisably",
  description:
    "Track money you lent to others, monitor incoming receipts, and follow remaining receivable balances in Hisably.",
  keywords: [
    "Lent Money Tracker",
    "Receivables",
    "Hisably Lent",
    "Money Owed To Me",
  ],
  alternates: {
    canonical: "/hisably/lent",
  },
  openGraph: {
    title: "Lent Money | Hisably",
    description:
      "Manage every loan you gave out, incoming receipts, and remaining receivables.",
    url: "/hisably/lent",
    type: "website",
  },
};

export default function HisablyLentPage() {
  return <DebtListView direction="LENT" />;
}
