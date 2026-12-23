import type { Metadata } from "next";
import HisablyTransactionsView from "@/apps/hisably/transactions";

export const metadata: Metadata = {
  title: "All Transactions & Payment History — Hisably",
  description:
    "Browse incoming receipts, outgoing repayments, split payment allocations, and voided payment records in Hisably.",
  keywords: [
    "Hisably Transactions",
    "Payment History",
    "Split Payment Allocations",
    "Void Payment",
  ],
  alternates: {
    canonical: "/hisably/transactions",
  },
  openGraph: {
    title: "All Transactions | Hisably",
    description:
      "Complete payment and allocation history with filtering by direction, method, status, and date range.",
    url: "/hisably/transactions",
    type: "website",
  },
};

export default function HisablyTransactionsPage() {
  return <HisablyTransactionsView />;
}
