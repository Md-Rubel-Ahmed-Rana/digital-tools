"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowLeft,
  Edit,
  Eye,
  Plus,
  Receipt,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useDeleteHisablyDebtItemMutation,
  useGetHisablyNoteByIdQuery,
  useListHisablyDebtItemsQuery,
  type DebtDirection,
  type DebtItemStatus,
  type HisablyNoteItem,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { formatBdt, formatShortDate } from "../utils/money";
import { HisablyShell } from "../components/HisablyShell";
import { SummaryCards } from "../components/SummaryCards";
import {
  DebtDirectionBadge,
  DebtItemStatusBadge,
  NoteStatusBadge,
} from "../components/StatusBadge";
import { NoteFormDialog } from "../components/NoteFormDialog";
import { DebtItemFormDialog } from "../components/DebtItemFormDialog";
import { PaymentFormDialog } from "../components/PaymentFormDialog";
import { DebtItemDetailDialog } from "../components/DebtItemDetailDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function NoteDetailView({ noteId }: { noteId: string }) {
  const { t, locale } = useLocale();
  const [direction, setDirection] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const [editNoteOpen, setEditNoteOpen] = useState(false);
  const [debtOpen, setDebtOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HisablyNoteItem | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [payItemId, setPayItemId] = useState<string | undefined>(undefined);
  const [payDirection, setPayDirection] = useState<"OUTGOING" | "INCOMING">(
    "OUTGOING"
  );
  const [detailId, setDetailId] = useState<string | null>(null);

  const { data: noteRes, isLoading: loadingNote } =
    useGetHisablyNoteByIdQuery(noteId);
  const note = noteRes?.data;

  const { data: itemsRes, isLoading: loadingItems } =
    useListHisablyDebtItemsQuery({
      note_id: noteId,
      direction:
        direction !== "ALL" ? (direction as DebtDirection) : undefined,
      status:
        status !== "ALL" ? (status as DebtItemStatus | "OPEN") : undefined,
      search: search.trim() || undefined,
      limit: 100,
    });

  const [deleteItem, { isLoading: deleting }] =
    useDeleteHisablyDebtItemMutation();

  const items = itemsRes?.data || [];
  const isArchived = note?.status === "ARCHIVED";

  const handleDelete = async (item: HisablyNoteItem) => {
    try {
      await deleteItem(item.id).unwrap();
      toast.success("Debt item deleted.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to delete debt item."));
    }
  };

  const actions = note ? (
    <>
      <Button variant="outline" size="sm" onClick={() => setEditNoteOpen(true)}>
        <Edit className="h-4 w-4" />
        {t.hisably.notes.editNote}
      </Button>
      {!isArchived && (
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setPayItemId(undefined);
              setPayDirection("OUTGOING");
              setPaymentOpen(true);
            }}
          >
            <Receipt className="h-4 w-4" />
            {t.hisably.recordPayment}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingItem(null);
              setDebtOpen(true);
            }}
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            {t.hisably.dashboard.addDebt}
          </Button>
        </>
      )}
    </>
  ) : null;

  return (
    <HisablyShell
      title={note?.title || t.hisably.notes.openNote}
      subtitle={note?.description || t.hisably.notes.detailDefaultSubtitle}
      actions={actions}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href="/hisably/notes">
              <ArrowLeft className="h-4 w-4" />
              {t.hisably.notes.backToNotes}
            </Link>
          </Button>
          {note && <NoteStatusBadge status={note.status} />}
        </div>

        {isArchived && (
          <Alert>
            <Archive className="h-4 w-4" />
            <AlertDescription>
              {t.hisably.notes.archivedAlert}
            </AlertDescription>
          </Alert>
        )}

        {loadingNote ? (
          <Skeleton className="h-44 w-full rounded-2xl" />
        ) : note ? (
          <SummaryCards summary={note.summary} showNetPosition={false} />
        ) : null}

        {/* Filters */}
        <Card className="border-border bg-card py-4">
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.hisably.debts.searchPlaceholder}
                className="pl-9"
              />
            </div>

            <Select value={direction} onValueChange={setDirection}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.hisably.notes.allDirections} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t.hisably.notes.allDirections}
                </SelectItem>
                <SelectItem value="BORROWED">
                  {t.hisably.status.BORROWED}
                </SelectItem>
                <SelectItem value="LENT">{t.hisably.status.LENT}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.hisably.debts.allStatuses} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t.hisably.debts.allStatuses}
                </SelectItem>
                <SelectItem value="OPEN">
                  {t.hisably.debts.openStatuses}
                </SelectItem>
                <SelectItem value="UNPAID">{t.hisably.status.UNPAID}</SelectItem>
                <SelectItem value="PARTIAL">
                  {t.hisably.status.PARTIAL}
                </SelectItem>
                <SelectItem value="PAID">{t.hisably.status.PAID}</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {loadingItems ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : items.length === 0 ? (
          <Card className="border-dashed border-border bg-card p-10 text-center">
            <div className="mx-auto max-w-md space-y-3">
              <h3 className="text-lg font-bold">
                {t.hisably.notes.noItemsTitle}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t.hisably.notes.noItemsDesc}
              </p>
              {!isArchived && (
                <Button
                  onClick={() => {
                    setEditingItem(null);
                    setDebtOpen(true);
                  }}
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                  {t.hisably.notes.addDebtItem}
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <>
            {/* Mobile / Tablet Card View */}
            <StaggerContainer
              immediate
              staggerDelay={0.04}
              className="grid gap-3 lg:hidden"
            >
              {items.map((item) => (
                <StaggerItem key={item.id} y={8}>
                  <HoverLift y={-2} scale={1.005}>
                    <Card className="min-w-0 border-border bg-card py-4 transition-colors hover:border-primary/30">
                  <CardContent className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-semibold">
                          {item.person_name}
                        </div>
                        {item.person_phone && (
                          <div className="text-xs text-muted-foreground">
                            {item.person_phone}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <DebtDirectionBadge direction={item.direction} />
                        <DebtItemStatusBadge status={item.status} />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-xs">
                      <div>
                        <span className="text-muted-foreground">
                          {t.hisably.debts.colAmount}
                        </span>
                        <div className="font-semibold">
                          {formatBdt(item.principal_amount)}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          {t.hisably.notes.colPaidReceived}
                        </span>
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatBdt(item.paid_amount)}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          {t.hisably.debts.colRemaining}
                        </span>
                        <div className="font-bold text-rose-600 dark:text-rose-400">
                          {formatBdt(item.remaining_amount)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {t.hisably.dashboard.duePrefix}:{" "}
                        {formatShortDate(item.due_date, locale)}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDetailId(item.id)}
                          title={t.hisably.dialogs.detailTitle}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {item.remaining_amount > 0 && !isArchived && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title={t.hisably.recordPayment}
                            onClick={() => {
                              setPayItemId(item.id);
                              setPayDirection(
                                item.direction === "BORROWED"
                                  ? "OUTGOING"
                                  : "INCOMING"
                              );
                              setPaymentOpen(true);
                            }}
                          >
                            <Receipt className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title={t.common.edit}
                          onClick={() => {
                            setEditingItem(item);
                            setDebtOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {item.paid_amount === 0 && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title={t.common.delete}
                            disabled={deleting}
                            onClick={() => void handleDelete(item)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                    </Card>
                  </HoverLift>
                </StaggerItem>
              ))}
            </StaggerContainer>

            {/* Desktop Table View */}
            <FadeInView delay={0.05}>
              <Card className="hidden min-w-0 border-border bg-card overflow-hidden py-0 lg:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.hisably.debts.colPerson}</TableHead>
                    <TableHead>{t.hisably.notes.colDirection}</TableHead>
                    <TableHead>{t.hisably.debts.colAmount}</TableHead>
                    <TableHead>{t.hisably.notes.colPaidReceived}</TableHead>
                    <TableHead>{t.hisably.debts.colRemaining}</TableHead>
                    <TableHead>{t.hisably.notes.colDueDate}</TableHead>
                    <TableHead>{t.hisably.debts.colStatus}</TableHead>
                    <TableHead className="text-right">
                      {t.hisably.debts.colActions}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-semibold">{item.person_name}</div>
                        {item.person_phone && (
                          <div className="text-xs text-muted-foreground">
                            {item.person_phone}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <DebtDirectionBadge direction={item.direction} />
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatBdt(item.principal_amount)}
                      </TableCell>
                      <TableCell className="font-medium text-emerald-600 dark:text-emerald-400">
                        {formatBdt(item.paid_amount)}
                      </TableCell>
                      <TableCell className="font-bold text-rose-600 dark:text-rose-400">
                        {formatBdt(item.remaining_amount)}
                      </TableCell>
                      <TableCell className="text-xs">
                        {formatShortDate(item.due_date, locale)}
                      </TableCell>
                      <TableCell>
                        <DebtItemStatusBadge status={item.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDetailId(item.id)}
                            title={t.hisably.dialogs.detailTitle}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {item.remaining_amount > 0 && !isArchived && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title={t.hisably.recordPayment}
                              onClick={() => {
                                setPayItemId(item.id);
                                setPayDirection(
                                  item.direction === "BORROWED"
                                    ? "OUTGOING"
                                    : "INCOMING"
                                );
                                setPaymentOpen(true);
                              }}
                            >
                              <Receipt className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title={t.common.edit}
                            onClick={() => {
                              setEditingItem(item);
                              setDebtOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {item.paid_amount === 0 && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title={t.common.delete}
                              disabled={deleting}
                              onClick={() => void handleDelete(item)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            </FadeInView>
          </>
        )}
      </div>

      <NoteFormDialog
        open={editNoteOpen}
        onOpenChange={setEditNoteOpen}
        editingNote={note || null}
      />

      <DebtItemFormDialog
        open={debtOpen}
        onOpenChange={setDebtOpen}
        defaultNoteId={noteId}
        editingItem={editingItem}
      />

      <PaymentFormDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        defaultDirection={payDirection}
        preselectedItemId={payItemId}
        preselectedNoteId={noteId}
      />

      <DebtItemDetailDialog
        debtItemId={detailId}
        open={Boolean(detailId)}
        onOpenChange={(o) => {
          if (!o) setDetailId(null);
        }}
      />
    </HisablyShell>
  );
}
