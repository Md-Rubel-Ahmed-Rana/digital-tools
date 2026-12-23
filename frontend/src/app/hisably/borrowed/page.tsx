import type { Metadata } from "next";
import { DebtListView } from "@/apps/hisably/debts/DebtListView";

export const metadata: Metadata = {
  title: "Borrowed Money (Payables) — Hisably",
  description:
    "Track money you borrowed from others, view remaining payable balances, and record outgoing repayments in Hisably.",
  keywords: [
    "Borrowed Money Tracker",
    "Payables",
    "Hisably Borrowed",
    "Repayment Tracker",
  ],
  alternates: {
    canonical: "/hisably/borrowed",
  },
  openGraph: {
    title: "Borrowed Money | Hisably",
    description:
      "Manage every borrowed loan, partial repayment, and remaining payable balance.",
    url: "/hisably/borrowed",
    type: "website",
  },
};

export default function HisablyBorrowedPage() {
  return <DebtListView direction="BORROWED" />;
}
