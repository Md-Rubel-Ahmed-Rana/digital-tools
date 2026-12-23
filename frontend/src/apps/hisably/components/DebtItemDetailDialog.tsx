"use client";

import React from "react";
import { Calendar, Phone, Receipt } from "lucide-react";
import { useGetHisablyDebtItemByIdQuery } from "@/features/hisably";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import { formatBdt, formatShortDate } from "../utils/money";
import {
  DebtDirectionBadge,
  DebtItemStatusBadge,
  PaymentStatusBadge,
} from "./StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

interface DebtItemDetailDialogProps {
  debtItemId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DebtItemDetailDialog({
  debtItemId,
  open,
  onOpenChange,
}: DebtItemDetailDialogProps) {
  const { t, locale } = useLocale();
  const { data, isLoading } = useGetHisablyDebtItemByIdQuery(debtItemId || "", {
    skip: !open || !debtItemId,
  });

  const item = data?.data;
  const pct =
    item && item.principal_amount > 0
      ? Math.round((item.paid_amount / item.principal_amount) * 100)
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t.hisably.dialogs.detailTitle}</DialogTitle>
          <DialogDescription>{t.hisably.dialogs.detailDesc}</DialogDescription>
        </DialogHeader>

        {isLoading || !item ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    {item.person_name}
                  </h3>
                  {item.person_phone && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      {item.person_phone}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <DebtDirectionBadge direction={item.direction} />
                  <DebtItemStatusBadge status={item.status} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-border pt-3 text-xs">
                <div>
                  <span className="text-muted-foreground">
                    {t.hisably.dialogs.totalAmountLabelDetail}
                  </span>
                  <div className="mt-0.5 text-sm font-bold">
                    {formatBdt(item.principal_amount)}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    {item.direction === "BORROWED"
                      ? t.hisably.debts.colRepaid
                      : t.hisably.debts.colReceived}
                  </span>
                  <div className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {formatBdt(item.paid_amount)}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    {t.hisably.debts.colRemaining}
                  </span>
                  <div className="mt-0.5 text-sm font-bold text-rose-600 dark:text-rose-400">
                    {formatBdt(item.remaining_amount)}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>{t.hisably.dialogs.settlementProgress}</span>
                  <span>{pct}%</span>
                </div>
                <Progress value={pct} />
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-1">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {t.hisably.dialogs.dateLabel}{" "}
                  {formatShortDate(item.borrowed_or_lent_at, locale)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {t.hisably.dialogs.dueLabel}{" "}
                  {formatShortDate(item.due_date, locale)}
                </span>
              </div>

              {item.description && (
                <p className="rounded-lg bg-background p-2.5 text-xs text-muted-foreground">
                  {item.description}
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <h4 className="flex items-center gap-1.5 text-sm font-semibold">
                <Receipt className="h-4 w-4 text-primary" />
                {formatMessage(t.hisably.dialogs.paymentAllocationsTitle, {
                  count: item.allocations?.length || 0,
                })}
              </h4>

              {!item.allocations || item.allocations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  {t.hisably.dialogs.noAllocationsYet}
                </div>
              ) : (
                <div className="space-y-2">
                  {item.allocations.map((alloc) => (
                    <div
                      key={alloc.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {formatShortDate(alloc.payment?.paid_at, locale)}
                          </span>
                          {alloc.payment && (
                            <PaymentStatusBadge status={alloc.payment.status} />
                          )}
                        </div>
                        <p className="text-muted-foreground">
                          {alloc.payment?.method
                            ? t.hisably.paymentMethods[alloc.payment.method] ||
                              alloc.payment.method
                            : t.hisably.recordPayment}
                          {alloc.payment?.reference_number
                            ? ` • ${t.hisably.transactions.refLabel} ${alloc.payment.reference_number}`
                            : ""}
                          {alloc.payment?.void_reason
                            ? ` • ${t.hisably.transactions.voidReasonLabel} ${alloc.payment.void_reason}`
                            : ""}
                        </p>
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          alloc.payment?.status === "VOIDED"
                            ? "text-muted-foreground line-through"
                            : "text-foreground"
                        }`}
                      >
                        {formatBdt(alloc.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
