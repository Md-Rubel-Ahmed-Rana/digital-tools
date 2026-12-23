import type { Metadata } from "next";
import NotesListView from "@/apps/hisably/notes/NotesListView";

export const metadata: Metadata = {
  title: "My Notes — Hisably Personal Debt & Loan Tracker",
  description:
    "Create, edit, archive, and organize your personal debt and loan lists in Hisably.",
  keywords: [
    "Hisably Notes",
    "Debt Lists",
    "Personal Loan Notes",
    "Archive Debt Note",
  ],
  alternates: {
    canonical: "/hisably/notes",
  },
  openGraph: {
    title: "My Notes | Hisably",
    description:
      "Organize borrowed and lent debt items into dedicated active or archived notes.",
    url: "/hisably/notes",
    type: "website",
  },
};

export default function HisablyNotesPage() {
  return <NotesListView />;
}
