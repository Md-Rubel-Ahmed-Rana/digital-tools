"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  FolderPlus,
  KeyRound,
  Plus,
  Receipt,
  RefreshCw,
} from "lucide-react";
import { useGetLoggedInUserQuery } from "@/features/auth";
import {
  useGetHisablyDashboardQuery,
  useListHisablyNotesQuery,
} from "@/features/hisably";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import { SetPasswordDialog } from "@/apps/auth/components/SetPasswordDialog";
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
  NoteStatusBadge,
  PaymentDirectionBadge,
  PaymentStatusBadge,
} from "../components/StatusBadge";
import { NoteFormDialog } from "../components/NoteFormDialog";
import { DebtItemFormDialog } from "../components/DebtItemFormDialog";
import { PaymentFormDialog } from "../components/PaymentFormDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function HisablyDashboard() {
  const { t, locale } = useLocale();
  const [noteFilter, setNoteFilter] = useState<string>("ALL");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [setPasswordOpen, setSetPasswordOpen] = useState(false);

  const { data: userRes } = useGetLoggedInUserQuery();
  const currentUser = userRes?.data;
  const needsPasswordSetup = Boolean(
    currentUser &&
      currentUser.auth_provider !== "email" &&
      !currentUser.has_password
  );

  const dateInvalid = Boolean(startDate && endDate && startDate > endDate);

  const { data: notesRes } = useListHisablyNotesQuery({
    status: "ALL",
    limit: 100,
  });
  const notes = notesRes?.data || [];

  const { data, isLoading, isError, refetch } = useGetHisablyDashboardQuery(
    {
      note_id: noteFilter !== "ALL" ? noteFilter : undefined,
      start_date: !dateInvalid && startDate ? startDate : undefined,
      end_date: !dateInvalid && endDate ? endDate : undefined,
    },
    { skip: dateInvalid }
  );

  const dashboard = data?.data;

  const headerActions = (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setNoteModalOpen(true)}
      >
        <FolderPlus className="h-4 w-4" />
        {t.hisably.dashboard.newNote}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setDebtModalOpen(true)}
      >
        <Plus className="h-4 w-4" />
        {t.hisably.dashboard.addDebt}
      </Button>
      <Button
        size="sm"
        onClick={() => setPaymentModalOpen(true)}
        className="bg-emerald-600 text-white hover:bg-emerald-700"
      >
        <Receipt className="h-4 w-4" />
        {t.hisably.recordPayment}
      </Button>
    </>
  );

  return (
    <HisablyShell
      title={t.hisably.dashboard.title}
      subtitle={t.hisably.dashboard.subtitle}
      actions={headerActions}
    >
      <div className="min-w-0 space-y-6">
        {/* Filters Bar */}
        <Card className="border-border bg-card py-4">
          <CardContent className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-56 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                {t.hisably.dashboard.filterByNote}
              </label>
              <Select value={noteFilter} onValueChange={setNoteFilter}>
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
            </div>

            <div className="w-full sm:w-44 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                {t.common.fromDate}
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="w-full sm:w-44 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                {t.common.toDate}
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            {(noteFilter !== "ALL" || startDate || endDate) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setNoteFilter("ALL");
                  setStartDate("");
                  setEndDate("");
                }}
              >
                {t.common.clearFilters}
              </Button>
            )}
          </CardContent>
        </Card>

        {dateInvalid && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{t.common.dateInvalid}</AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
            </div>
            <Skeleton className="h-24 rounded-xl" />
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        ) : isError || !dashboard ? (
          <Card className="border-border bg-card p-8 text-center">
            <div className="mx-auto max-w-md space-y-3">
              <p className="text-sm font-medium text-destructive">
                {t.hisably.dashboard.loadError}
              </p>
              <Button variant="outline" size="sm" onClick={() => void refetch()}>
                <RefreshCw className="h-4 w-4" />
                {t.common.tryAgain}
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <SummaryCards summary={dashboard.summary} />

            {/* Prompt social-auth users without password to set one */}
            <AnimatePresence>
              {needsPasswordSetup && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <Card className="border-amber-500/40 bg-amber-500/5 py-4">
                    <CardContent className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          <KeyRound className="h-4 w-4" />
                        </span>
                        <div className="space-y-0.5">
                          <h3 className="text-sm font-bold text-foreground">
                            {formatMessage(
                              t.hisably.dashboard.socialPromptTitle,
                              {
                                provider: currentUser?.auth_provider || "Social",
                              },
                            )}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {t.hisably.dashboard.socialPromptDesc}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => setSetPasswordOpen(true)}
                          className="bg-amber-600 text-white hover:bg-amber-700"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          {t.auth.setPasswordBtn}
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link href="/hisably/settings">
                            {t.hisably.dashboard.profileSettingsBtn}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Empty onboarding banner if no notes exist */}
            {dashboard.counts.active_notes === 0 &&
              dashboard.counts.archived_notes === 0 && (
                <FadeInView>
                  <Card className="border-dashed border-emerald-500/40 bg-emerald-500/5">
                    <CardContent className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
                      <div className="space-y-1">
                        <h3 className="text-base font-bold">
                          {t.hisably.dashboard.emptyTitle}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {t.hisably.dashboard.emptyDesc}
                        </p>
                      </div>
                      <Button
                        onClick={() => setNoteModalOpen(true)}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <FolderPlus className="h-4 w-4" />
                        {t.hisably.dashboard.createFirstNote}
                      </Button>
                    </CardContent>
                  </Card>
                </FadeInView>
              )}

            {/* Quick Counts Strip */}
            <StaggerContainer
              immediate
              staggerDelay={0.05}
              className="grid grid-cols-2 gap-4 sm:grid-cols-4"
            >
              <StaggerItem>
                <HoverLift y={-2} scale={1.01}>
                  <Card className="py-4 transition-colors hover:border-primary/30">
                    <CardContent className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {t.hisably.dashboard.activeNotes}
                      </p>
                      <p className="text-2xl font-bold">
                        {dashboard.counts.active_notes}
                      </p>
                    </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
              <StaggerItem>
                <HoverLift y={-2} scale={1.01}>
                  <Card className="py-4 transition-colors hover:border-primary/30">
                    <CardContent className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {t.hisably.dashboard.postedPayments}
                      </p>
                      <p className="text-2xl font-bold">
                        {dashboard.counts.posted_payments}
                      </p>
                    </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
              <StaggerItem>
                <HoverLift y={-2} scale={1.01}>
                  <Card className="py-4 transition-colors hover:border-primary/30">
                    <CardContent className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {t.hisably.dashboard.voidedPayments}
                      </p>
                      <p className="text-2xl font-bold">
                        {dashboard.counts.voided_payments}
                      </p>
                    </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
              <StaggerItem>
                <HoverLift y={-2} scale={1.01}>
                  <Card className="py-4 transition-colors hover:border-primary/30">
                    <CardContent className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {t.hisably.dashboard.overdueItems}
                      </p>
                      <p
                        className={`text-2xl font-bold ${
                          dashboard.counts.overdue_items > 0
                            ? "text-rose-600 dark:text-rose-400"
                            : ""
                        }`}
                      >
                        {dashboard.counts.overdue_items}
                      </p>
                    </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
            </StaggerContainer>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Payments */}
              <FadeInView delay={0.08}>
                <Card className="border-border bg-card">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base">
                        {t.hisably.dashboard.recentPaymentsTitle}
                      </CardTitle>
                      <CardDescription>
                        {t.hisably.dashboard.recentPaymentsDesc}
                      </CardDescription>
                    </div>
                    <Button asChild variant="ghost" size="sm">
                      <Link href="/hisably/transactions">
                        {t.common.viewAll}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {dashboard.recent_payments.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                        {t.hisably.dashboard.noPaymentsYet}
                      </div>
                    ) : (
                      <StaggerContainer
                        immediate
                        staggerDelay={0.04}
                        className="divide-y divide-border"
                      >
                        {dashboard.recent_payments.map((p) => (
                          <StaggerItem
                            key={p.id}
                            y={8}
                            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <PaymentDirectionBadge
                                  direction={p.direction}
                                />
                                <PaymentStatusBadge status={p.status} />
                                <span className="text-xs text-muted-foreground">
                                  {formatShortDate(p.paid_at, locale)}
                                </span>
                              </div>
                              <p className="truncate text-xs text-muted-foreground">
                                {t.hisably.paymentMethods[p.method] || p.method}
                                {p.allocations.length > 0 &&
                                  ` • ${p.allocations
                                    .map((a) => a.person_name)
                                    .join(", ")}`}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 text-sm font-bold ${
                                p.status === "VOIDED"
                                  ? "text-muted-foreground line-through"
                                  : p.direction === "INCOMING"
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-orange-600 dark:text-orange-400"
                              }`}
                            >
                              {p.direction === "INCOMING" ? "+" : "-"}
                              {formatBdt(p.amount)}
                            </span>
                          </StaggerItem>
                        ))}
                      </StaggerContainer>
                    )}
                  </CardContent>
                </Card>
              </FadeInView>

              {/* Upcoming / Overdue Due Items */}
              <FadeInView delay={0.14}>
                <Card className="border-border bg-card">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <CalendarClock className="h-4 w-4 text-primary" />
                        {t.hisably.dashboard.upcomingDueTitle}
                      </CardTitle>
                      <CardDescription>
                        {t.hisably.dashboard.upcomingDueDesc}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {dashboard.upcoming_due_items.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                        {t.hisably.dashboard.noUpcomingDue}
                      </div>
                    ) : (
                      <StaggerContainer
                        immediate
                        staggerDelay={0.04}
                        className="divide-y divide-border"
                      >
                        {dashboard.upcoming_due_items.map((item) => (
                          <StaggerItem
                            key={item.id}
                            y={8}
                            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold">
                                  {item.person_name}
                                </span>
                                <DebtDirectionBadge
                                  direction={item.direction}
                                />
                                {item.is_overdue && (
                                  <Badge
                                    variant="destructive"
                                    className="text-[10px]"
                                  >
                                    {t.hisably.dashboard.overdueBadge}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {item.note_title} •{" "}
                                {t.hisably.dashboard.duePrefix}{" "}
                                {formatShortDate(item.due_date, locale)}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <div className="text-sm font-bold">
                                {formatBdt(item.remaining_amount)}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {t.hisably.dashboard.ofPrefix}{" "}
                                {formatBdt(item.principal_amount)}
                              </div>
                            </div>
                          </StaggerItem>
                        ))}
                      </StaggerContainer>
                    )}
                  </CardContent>
                </Card>
              </FadeInView>
            </div>

            {/* Note Summaries */}
            <FadeInView delay={0.18}>
              <Card className="border-border bg-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <BookOpen className="h-4 w-4 text-primary" />
                      {t.hisably.dashboard.notesOverviewTitle}
                    </CardTitle>
                    <CardDescription>
                      {t.hisably.dashboard.notesOverviewDesc}
                    </CardDescription>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/hisably/notes">
                      {t.hisably.dashboard.manageNotes}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {dashboard.note_summaries.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                      {t.hisably.dashboard.noNotesSummary}
                    </div>
                  ) : (
                    <StaggerContainer
                      immediate
                      staggerDelay={0.05}
                      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                    >
                      {dashboard.note_summaries.map((n) => (
                        <StaggerItem key={n.id} y={10}>
                          <HoverLift y={-3} scale={1.01}>
                            <Link
                              href={`/hisably/notes/${n.id}`}
                              className="group block rounded-xl border border-border bg-background/60 p-4 transition hover:border-primary/40 hover:bg-card"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  <span
                                    className="h-3 w-3 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor: n.color || "#10b981",
                                    }}
                                  />
                                  <span className="truncate text-sm font-semibold group-hover:text-primary">
                                    {n.title}
                                  </span>
                                </div>
                                <NoteStatusBadge status={n.status} />
                              </div>
                              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-muted-foreground">
                                    {t.hisably.dashboard.payableLabel}
                                  </span>
                                  <div className="font-bold text-orange-600 dark:text-orange-400">
                                    {formatBdt(n.summary.remaining_payable)}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">
                                    {t.hisably.dashboard.receivableLabel}
                                  </span>
                                  <div className="font-bold text-sky-600 dark:text-sky-400">
                                    {formatBdt(n.summary.remaining_receivable)}
                                  </div>
                                </div>
                              </div>
                            </Link>
                          </HoverLift>
                        </StaggerItem>
                      ))}
                    </StaggerContainer>
                  )}
                </CardContent>
              </Card>
            </FadeInView>
          </>
        )}
      </div>

      <NoteFormDialog open={noteModalOpen} onOpenChange={setNoteModalOpen} />
      <DebtItemFormDialog
        open={debtModalOpen}
        onOpenChange={setDebtModalOpen}
      />
      <PaymentFormDialog
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
      />
      <SetPasswordDialog
        open={setPasswordOpen}
        onOpenChange={setSetPasswordOpen}
        providerLabel={
          currentUser?.auth_provider
            ? currentUser.auth_provider.charAt(0).toUpperCase() +
              currentUser.auth_provider.slice(1)
            : "Google"
        }
      />
    </HisablyShell>
  );
}
