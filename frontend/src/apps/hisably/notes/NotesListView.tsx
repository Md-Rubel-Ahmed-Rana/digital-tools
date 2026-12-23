"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Edit,
  FolderPlus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useDeleteHisablyNoteMutation,
  useListHisablyNotesQuery,
  useUpdateHisablyNoteMutation,
  type HisablyNote,
  type NoteStatus,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import {
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { formatBdt } from "../utils/money";
import { HisablyShell } from "../components/HisablyShell";
import { NoteStatusBadge } from "../components/StatusBadge";
import { NoteFormDialog } from "../components/NoteFormDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

export default function NotesListView() {
  const { t } = useLocale();
  const [statusTab, setStatusTab] = useState<"ALL" | NoteStatus>("ACTIVE");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<HisablyNote | null>(null);

  const { data, isLoading } = useListHisablyNotesQuery({
    status: statusTab,
    search: search.trim() || undefined,
    page,
    limit: 12,
  });

  const [updateNote, { isLoading: updating }] = useUpdateHisablyNoteMutation();
  const [deleteNote, { isLoading: deleting }] = useDeleteHisablyNoteMutation();

  const notes = data?.data || [];
  const meta = data?.meta;

  const toggleArchive = async (note: HisablyNote) => {
    const nextStatus: NoteStatus =
      note.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
    try {
      await updateNote({
        noteId: note.id,
        body: { status: nextStatus },
      }).unwrap();
      toast.success(
        nextStatus === "ARCHIVED"
          ? "Note archived. Existing balances remain intact."
          : "Note restored to active."
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update note status."));
    }
  };

  const handleDelete = async (note: HisablyNote) => {
    try {
      await deleteNote(note.id).unwrap();
      toast.success("Note deleted.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cannot delete note."));
    }
  };

  return (
    <HisablyShell
      title={t.hisably.notes.title}
      subtitle={t.hisably.notes.subtitle}
      actions={
        <Button
          size="sm"
          onClick={() => {
            setEditingNote(null);
            setDialogOpen(true);
          }}
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <FolderPlus className="h-4 w-4" />
          {t.hisably.notes.newNote}
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={statusTab}
            onValueChange={(v) => {
              setStatusTab(v as "ALL" | NoteStatus);
              setPage(1);
            }}
          >
            <TabsList>
              <TabsTrigger value="ACTIVE">
                {t.hisably.notes.tabActive}
              </TabsTrigger>
              <TabsTrigger value="ARCHIVED">
                {t.hisably.notes.tabArchived}
              </TabsTrigger>
              <TabsTrigger value="ALL">{t.hisably.notes.tabAll}</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.hisably.notes.searchPlaceholder}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : notes.length === 0 ? (
          <Card className="border-dashed border-border bg-card p-10 text-center">
            <div className="mx-auto max-w-md space-y-3">
              <h3 className="text-lg font-bold">{t.hisably.notes.emptyTitle}</h3>
              <p className="text-sm text-muted-foreground">
                {t.hisably.notes.emptyDesc}
              </p>
              <Button
                onClick={() => {
                  setEditingNote(null);
                  setDialogOpen(true);
                }}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <FolderPlus className="h-4 w-4" />
                {t.hisably.notes.createNote}
              </Button>
            </div>
          </Card>
        ) : (
          <StaggerContainer
            immediate
            staggerDelay={0.05}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {notes.map((note) => (
              <StaggerItem key={note.id} y={12}>
                <HoverLift y={-3} scale={1.01} className="h-full">
                  <Card className="flex h-full flex-col justify-between border-border bg-card transition-colors hover:border-primary/30">
                <CardHeader className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full"
                        style={{ backgroundColor: note.color || "#10b981" }}
                      />
                      <CardTitle className="truncate text-base">
                        {note.title}
                      </CardTitle>
                    </div>
                    <NoteStatusBadge status={note.status} />
                  </div>
                  {note.description && (
                    <CardDescription className="line-clamp-2 text-xs">
                      {note.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/30 p-3 text-xs">
                    <div>
                      <span className="text-muted-foreground">
                        {t.hisably.notes.borrowedRemaining}
                      </span>
                      <div className="mt-0.5 text-sm font-bold text-orange-600 dark:text-orange-400">
                        {formatBdt(note.summary.remaining_payable)}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        {t.hisably.notes.lentRemaining}
                      </span>
                      <div className="mt-0.5 text-sm font-bold text-sky-600 dark:text-sky-400">
                        {formatBdt(note.summary.remaining_receivable)}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatMessage(t.hisably.notes.itemsCount, {
                      count: note.items_count,
                    })}
                  </p>
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-2 border-t border-border pt-4">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      title={t.common.edit}
                      onClick={() => {
                        setEditingNote(note);
                        setDialogOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      title={
                        note.status === "ACTIVE"
                          ? t.hisably.status.ARCHIVED
                          : t.hisably.status.ACTIVE
                      }
                      disabled={updating}
                      onClick={() => void toggleArchive(note)}
                    >
                      {note.status === "ACTIVE" ? (
                        <Archive className="h-4 w-4" />
                      ) : (
                        <ArchiveRestore className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </Button>
                    {note.items_count === 0 && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title={t.common.delete}
                        disabled={deleting}
                        onClick={() => void handleDelete(note)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>

                  <Button asChild size="sm" variant="outline">
                    <Link href={`/hisably/notes/${note.id}`}>
                      {t.hisably.notes.openNote}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardFooter>
                  </Card>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        {meta && (meta.totalPages || 1) > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
            <span>
              {formatMessage(t.common.pageOf, {
                page: meta.page,
                totalPages: meta.totalPages || 1,
                total: meta.total,
              })}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {t.common.previous}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= (meta.totalPages || 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                {t.common.next}
              </Button>
            </div>
          </div>
        )}
      </div>

      <NoteFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingNote={editingNote}
      />
    </HisablyShell>
  );
}
