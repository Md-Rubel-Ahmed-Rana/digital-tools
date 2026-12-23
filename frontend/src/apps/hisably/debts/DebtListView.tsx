"use client";

import React, { useState } from "react";
import {
  AlertCircle,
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
  useListHisablyDebtItemsQuery,
  useListHisablyNotesQuery,
  type DebtDirection,
  type DebtItemStatus,
  type HisablyNoteItem,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import {
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { formatBdt, formatShortDate } from "../utils/money";
import { HisablyShell } from "../components/HisablyShell";
import {
  DebtDirectionBadge,
  DebtItemStatusBadge,
} from "../components/StatusBadge";
import { DebtItemFormDialog } from "../components/DebtItemFormDialog";
import { PaymentFormDialog } from "../components/PaymentFormDialog";
import { DebtItemDetailDialog } from "../components/DebtItemDetailDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

interface DebtListViewProps {
  direction: DebtDirection;
}

export function DebtListView({ direction }: DebtListViewProps) {
  const { t, locale } = useLocale();
  const isBorrowed = direction === "BORROWED";
  const [search, setSearch] = useState("");
  const [noteId, setNoteId] = useState("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HisablyNoteItem | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [payItemId, setPayItemId] = useState<string | undefined>(undefined);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const dateInvalid = Boolean(startDate && endDate && startDate > endDate);

  const { data: notesRes } = useListHisablyNotesQuery({
    status: "ALL",
    limit: 100,
  });
  const notes = notesRes?.data || [];

  const { data, isLoading, isError } = useListHisablyDebtItemsQuery(
    {
      direction,
      note_id: noteId !== "ALL" ? noteId : undefined,
      status:
        status !== "ALL" ? (status as DebtItemStatus | "OPEN") : undefined,
      search: search.trim() || undefined,
      start_date: !dateInvalid && startDate ? startDate : undefined,
      end_date: !dateInvalid && endDate ? endDate : undefined,
      page,
      limit: 15,
    },
    { skip: dateInvalid }
  );

  const [deleteItem, { isLoading: deleting }] =
    useDeleteHisablyDebtItemMutation();

  const items = data?.data || [];
  const meta = data?.meta;

  const handleDelete = async (item: HisablyNoteItem) => {
    try {
      await deleteItem(item.id).unwrap();
      toast.success("Debt item deleted.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to delete debt item."));
    }
  };

  const actions = (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setPayItemId(undefined);
          setPaymentOpen(true);
        }}
      >
        <Receipt className="h-4 w-4" />
        {isBorrowed
          ? t.hisably.debts.recordRepayment
          : t.hisably.debts.recordReceipt}
      </Button>
      <Button
        size="sm"
        onClick={() => {
          setEditingItem(null);
          setFormOpen(true);
        }}
        className="bg-emerald-600 text-white hover:bg-emerald-700"
      >
        <Plus className="h-4 w-4" />
        {isBorrowed ? t.hisably.debts.addBorrowed : t.hisably.debts.addLent}
      </Button>
    </>
  );

  return (
    <HisablyShell
      title={
        isBorrowed
          ? t.hisably.debts.borrowedTitle
          : t.hisably.debts.lentTitle
      }
      subtitle={
        isBorrowed
          ? t.hisably.debts.borrowedSubtitle
          : t.hisably.debts.lentSubtitle
      }
      actions={actions}
    >
      <div className="space-y-5">
        {/* Filters */}
        <Card className="border-border bg-card py-4">
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t.hisably.debts.searchPlaceholder}
                className="pl-9"
              />
            </div>

            <Select
              value={noteId}
              onValueChange={(v) => {
                setNoteId(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.hisably.dashboard.allNotes} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t.hisably.dashboard.allNotes}
                </SelectItem>
                {notes.map((n) => (
                  <SelectItem key={n.id} value={n.id}>
                    {n.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={status}
              onValueChange={(v) => {
                setStatus(v);
                setPage(1);
              }}
            >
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

            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                aria-label={t.common.fromDate}
              />
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                aria-label={t.common.toDate}
              />
            </div>
          </CardContent>
        </Card>

        {dateInvalid && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{t.common.dateInvalid}</AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : isError ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {isBorrowed
                ? t.hisably.debts.loadErrorBorrowed
                : t.hisably.debts.loadErrorLent}
            </AlertDescription>
          </Alert>
        ) : items.length === 0 ? (
          <Card className="border-dashed border-border bg-card p-10 text-center">
            <div className="mx-auto max-w-md space-y-3">
              <DebtDirectionBadge direction={direction} />
              <h3 className="text-lg font-bold">
                {isBorrowed
                  ? t.hisably.debts.emptyTitleBorrowed
                  : t.hisably.debts.emptyTitleLent}
              </h3>
              <p className="text-sm text-muted-foreground">
                {search || noteId !== "ALL" || status !== "ALL" || startDate
                  ? t.hisably.debts.emptyFilterHint
                  : isBorrowed
                    ? t.hisably.debts.emptyCreateHintBorrowed
                    : t.hisably.debts.emptyCreateHintLent}
              </p>
              <Button
                onClick={() => {
                  setEditingItem(null);
                  setFormOpen(true);
                }}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                {isBorrowed
                  ? t.hisably.debts.addBorrowed
                  : t.hisably.debts.addLent}
              </Button>
            </div>
          </Card>
        ) : (
          <div className="min-w-0 space-y-3">
            {/* Mobile / Tablet Card View */}
            <StaggerContainer
              immediate
              staggerDelay={0.04}
              className="grid gap-3 lg:hidden"
            >
              {items.map((item) => {
                const isArchivedNote = item.note_info?.status === "ARCHIVED";
                return (
                  <StaggerItem key={item.id} y={8}>
                    <HoverLift y={-2} scale={1.005}>
                      <Card className="min-w-0 border-border bg-card py-4 transition-colors hover:border-primary/30">
                    <CardContent className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-foreground">
                            {item.person_name}
                          </div>
                          {item.person_phone && (
                            <div className="text-xs text-muted-foreground">
                              {item.person_phone}
                            </div>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-muted-foreground">
                              {item.note_info?.title || t.hisably.debts.colNote}
                            </span>
                            {isArchivedNote && (
                              <Badge variant="secondary" className="text-[10px]">
                                {t.hisably.status.ARCHIVED}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <DebtItemStatusBadge status={item.status} />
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
                            {isBorrowed
                              ? t.hisably.debts.colRepaid
                              : t.hisably.debts.colReceived}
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

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <div>
                          <span>
                            {formatShortDate(item.borrowed_or_lent_at, locale)}
                          </span>
                          {item.due_date && (
                            <span>
                              {" "}
                              • {t.hisably.dashboard.duePrefix}{" "}
                              {formatShortDate(item.due_date, locale)}
                            </span>
                          )}
                        </div>
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title={t.hisably.dialogs.detailTitle}
                            onClick={() => setDetailId(item.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {item.remaining_amount > 0 && !isArchivedNote && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title={t.hisably.recordPayment}
                              onClick={() => {
                                setPayItemId(item.id);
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
                              setFormOpen(true);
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
                );
              })}
            </StaggerContainer>

            {/* Desktop Table View */}
            <FadeInView delay={0.05}>
              <Card className="hidden min-w-0 border-border bg-card overflow-hidden py-0 lg:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.hisably.debts.colPerson}</TableHead>
                    <TableHead>{t.hisably.debts.colNote}</TableHead>
                    <TableHead>{t.hisably.debts.colAmount}</TableHead>
                    <TableHead>
                      {isBorrowed
                        ? t.hisably.debts.colRepaid
                        : t.hisably.debts.colReceived}
                    </TableHead>
                    <TableHead>{t.hisably.debts.colRemaining}</TableHead>
                    <TableHead>{t.hisably.debts.colDateDue}</TableHead>
                    <TableHead>{t.hisably.debts.colStatus}</TableHead>
                    <TableHead className="text-right">
                      {t.hisably.debts.colActions}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => {
                    const isArchivedNote = item.note_info?.status === "ARCHIVED";
                    return (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="font-semibold text-foreground">
                            {item.person_name}
                          </div>
                          {item.person_phone && (
                            <div className="text-xs text-muted-foreground">
                              {item.person_phone}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium">
                              {item.note_info?.title || t.hisably.debts.colNote}
                            </span>
                            {isArchivedNote && (
                              <Badge variant="secondary" className="text-[10px]">
                                {t.hisably.status.ARCHIVED}
                              </Badge>
                            )}
                          </div>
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
                        <TableCell>
                          <div className="text-xs">
                            {formatShortDate(item.borrowed_or_lent_at, locale)}
                          </div>
                          {item.due_date && (
                            <div className="text-[11px] text-muted-foreground">
                              {t.hisably.dashboard.duePrefix}:{" "}
                              {formatShortDate(item.due_date, locale)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <DebtItemStatusBadge status={item.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title={t.hisably.dialogs.detailTitle}
                              onClick={() => setDetailId(item.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {item.remaining_amount > 0 && !isArchivedNote && (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                title={t.hisably.recordPayment}
                                onClick={() => {
                                  setPayItemId(item.id);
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
                                setFormOpen(true);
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
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
            </FadeInView>

            {meta && (meta.totalPages || 1) > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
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
        )}
      </div>

      <DebtItemFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        defaultDirection={direction}
        editingItem={editingItem}
      />

      <PaymentFormDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        defaultDirection={isBorrowed ? "OUTGOING" : "INCOMING"}
        preselectedItemId={payItemId}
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
