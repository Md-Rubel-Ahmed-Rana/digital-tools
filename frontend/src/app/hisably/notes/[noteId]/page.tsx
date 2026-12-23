import type { Metadata } from "next";
import { Suspense } from "react";
import { NoteDetailView } from "@/apps/hisably/notes/NoteDetailView";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Note Details — Hisably Personal Debt & Loan Tracker",
  description:
    "Inspect directional totals, borrowed and lent items, and payment actions inside a Hisably debt note.",
  alternates: {
    canonical: "/hisably/notes",
  },
};

async function NoteDetailLoader({
  params,
}: {
  params: Promise<{ noteId: string }>;
}) {
  const { noteId } = await params;
  return <NoteDetailView noteId={noteId} />;
}

export default function HisablyNoteDetailPage({
  params,
}: {
  params: Promise<{ noteId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-6 p-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      }
    >
      <NoteDetailLoader params={params} />
    </Suspense>
  );
}
