"use client";

import React, { useState } from "react";
import { AlertCircle, Ban, Plus, Search } from "lucide-react";
import {
  useListHisablyPaymentsQuery,
  type HisablyPayment,
  type PaymentDirection,
  type PaymentMethod,
  type PaymentStatus,
} from "@/features/hisably";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import {
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { formatBdt, formatShortDate } from "../utils/money";
import { HisablyShell } from "../components/HisablyShell";
import {
  PaymentDirectionBadge,
  PaymentStatusBadge,
} from "../components/StatusBadge";
import { PaymentFormDialog } from "../components/PaymentFormDialog";
import { VoidPaymentDialog } from "../components/VoidPaymentDialog";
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

export default function HisablyTransactionsView() {
  const { t, locale } = useLocale();
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState<string>("ALL");
  const [method, setMethod] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [voidTarget, setVoidTarget] = useState<HisablyPayment | null>(null);

  const dateInvalid = Boolean(startDate && endDate && startDate > endDate);

  const { data, isLoading, isError } = useListHisablyPaymentsQuery(
    {
      direction:
        direction !== "ALL" ? (direction as PaymentDirection) : undefined,
      method: method !== "ALL" ? (method as PaymentMethod) : undefined,
      status: status !== "ALL" ? (status as PaymentStatus) : undefined,
      search: search.trim() || undefined,
      start_date: !dateInvalid && startDate ? startDate : undefined,
      end_date: !dateInvalid && endDate ? endDate : undefined,
      page,
      limit: 15,
    },
    { skip: dateInvalid }
  );

  const payments = data?.data || [];
  const meta = data?.meta;

  return (
    <HisablyShell
      title={t.hisably.transactions.title}
      subtitle={t.hisably.transactions.subtitle}
      actions={
        <Button
          size="sm"
          onClick={() => setPaymentOpen(true)}
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          {t.hisably.recordPayment}
        </Button>
      }
    >
      <div className="space-y-5">
        <Card className="border-border bg-card py-4">
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t.hisably.transactions.searchPlaceholder}
                className="pl-9"
              />
            </div>

            <Select
              value={direction}
              onValueChange={(v) => {
                setDirection(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.hisably.transactions.allDirections} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t.hisably.transactions.allDirections}
                </SelectItem>
                <SelectItem value="OUTGOING">
                  {t.hisably.transactions.outgoingOpt}
                </SelectItem>
                <SelectItem value="INCOMING">
                  {t.hisably.transactions.incomingOpt}
                </SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={method}
              onValueChange={(v) => {
                setMethod(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t.hisably.transactions.allMethods} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t.hisably.transactions.allMethods}
                </SelectItem>
                {Object.entries(t.hisably.paymentMethods).map(([k, label]) => (
                  <SelectItem key={k} value={k}>
                    {label}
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
                <SelectValue placeholder={t.hisably.transactions.allStatuses} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t.hisably.transactions.allStatuses}
                </SelectItem>
                <SelectItem value="POSTED">
                  {t.hisably.transactions.postedOpt}
                </SelectItem>
                <SelectItem value="VOIDED">
                  {t.hisably.transactions.voidedOpt}
                </SelectItem>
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
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{t.hisably.transactions.loadError}</AlertDescription>
          </Alert>
        ) : payments.length === 0 ? (
          <Card className="border-dashed border-border bg-card p-10 text-center">
            <div className="mx-auto max-w-md space-y-3">
              <h3 className="text-lg font-bold">
                {t.hisably.transactions.emptyTitle}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t.hisably.transactions.emptyDesc}
              </p>
              <Button
                onClick={() => setPaymentOpen(true)}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                {t.hisably.recordPayment}
              </Button>
            </div>
          </Card>
        ) : (
          <StaggerContainer
            immediate
            staggerDelay={0.04}
            className="space-y-3"
          >
            {payments.map((payment) => (
              <StaggerItem key={payment.id} y={10}>
                <HoverLift y={-2} scale={1.004}>
                  <Card className="border-border bg-card py-4 transition-colors hover:border-primary/30">
                <CardContent className="space-y-3">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <PaymentDirectionBadge direction={payment.direction} />
                        <PaymentStatusBadge status={payment.status} />
                        <Badge variant="outline" className="text-xs">
                          {t.hisably.paymentMethods[payment.method] ||
                            payment.method}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatShortDate(payment.paid_at, locale)}
                        </span>
                        {payment.reference_number && (
                          <span className="text-xs font-mono text-muted-foreground">
                            {t.hisably.transactions.refLabel}{" "}
                            {payment.reference_number}
                          </span>
                        )}
                      </div>
                      {payment.description && (
                        <p className="text-xs text-muted-foreground">
                          {payment.description}
                        </p>
                      )}
                      {payment.status === "VOIDED" && payment.void_reason && (
                        <p className="text-xs text-destructive">
                          {t.hisably.transactions.voidReasonLabel}{" "}
                          {payment.void_reason}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-lg font-extrabold ${
                          payment.status === "VOIDED"
                            ? "text-muted-foreground line-through"
                            : payment.direction === "INCOMING"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-orange-600 dark:text-orange-400"
                        }`}
                      >
                        {payment.direction === "INCOMING" ? "+" : "-"}
                        {formatBdt(payment.amount)}
                      </span>
                      {payment.status === "POSTED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setVoidTarget(payment)}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          {t.hisably.transactions.voidBtn}
                        </Button>
                      )}
                    </div>
                  </div>

                  {payment.allocations.length > 0 && (
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {formatMessage(
                          t.hisably.transactions.allocationsHeading,
                          { count: payment.allocations.length }
                        )}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {payment.allocations.map((alloc) => (
                          <div
                            key={alloc.id}
                            className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs"
                          >
                            <span className="truncate font-medium">
                              {alloc.note_item?.person_name ||
                                t.hisably.debts.colNote}
                            </span>
                            <span className="font-bold">
                              {formatBdt(alloc.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
            ))}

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
          </StaggerContainer>
        )}
      </div>

      <PaymentFormDialog open={paymentOpen} onOpenChange={setPaymentOpen} />
      <VoidPaymentDialog
        open={Boolean(voidTarget)}
        onOpenChange={(o) => {
          if (!o) setVoidTarget(null);
        }}
        payment={voidTarget}
      />
    </HisablyShell>
  );
}
