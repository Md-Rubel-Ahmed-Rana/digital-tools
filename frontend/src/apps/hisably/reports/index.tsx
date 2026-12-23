"use client";

import React, { useState } from "react";
import { Download, Info, Users } from "lucide-react";
import { useGetHisablyDashboardQuery } from "@/features/hisably";
import { useLocale } from "@/i18n/LocaleProvider";
import { FadeInView } from "@/components/motion/MotionPrimitives";
import { formatBdt, roundTaka } from "../utils/money";
import { HisablyShell } from "../components/HisablyShell";
import { SummaryCards } from "../components/SummaryCards";
import { NoteStatusBadge } from "../components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function HisablyReportsView() {
  const { t } = useLocale();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const dateInvalid = Boolean(startDate && endDate && startDate > endDate);

  const { data, isLoading } = useGetHisablyDashboardQuery(
    {
      start_date: !dateInvalid && startDate ? startDate : undefined,
      end_date: !dateInvalid && endDate ? endDate : undefined,
    },
    { skip: dateInvalid }
  );

  const dashboard = data?.data;

  const exportPersonSummaryCsv = () => {
    if (!dashboard) return;
    const headers = [
      "Person",
      "Phone",
      "Borrowed Amount (BDT)",
      "Borrowed Repaid (BDT)",
      "Remaining Payable (BDT)",
      "Lent Amount (BDT)",
      "Lent Received (BDT)",
      "Remaining Receivable (BDT)",
    ];
    const rows = dashboard.person_breakdown.map((p) => [
      `"${p.person_name.replace(/"/g, '""')}"`,
      `"${(p.person_phone || "").replace(/"/g, '""')}"`,
      roundTaka(p.borrowed_principal).toFixed(2),
      roundTaka(p.borrowed_paid).toFixed(2),
      roundTaka(p.borrowed_remaining).toFixed(2),
      roundTaka(p.lent_principal).toFixed(2),
      roundTaka(p.lent_received).toFixed(2),
      roundTaka(p.lent_remaining).toFixed(2),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hisably-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <HisablyShell
      title={t.hisably.reports.title}
      subtitle={t.hisably.reports.subtitle}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={exportPersonSummaryCsv}
          disabled={!dashboard || dashboard.person_breakdown.length === 0}
        >
          <Download className="h-4 w-4" />
          {t.hisably.reports.exportCsv}
        </Button>
      }
    >
      <div className="space-y-6">
        <Card className="border-border bg-card py-4">
          <CardContent className="flex flex-wrap items-end gap-3">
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
            {(startDate || endDate) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
              >
                {t.common.reset}
              </Button>
            )}
          </CardContent>
        </Card>

        {isLoading || !dashboard ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : (
          <>
            <SummaryCards summary={dashboard.summary} />

            <FadeInView delay={0.06}>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  {t.hisably.reports.separateNotice}
                </AlertDescription>
              </Alert>
            </FadeInView>

            {/* Per-person breakdown */}
            <FadeInView delay={0.1}>
              <Card className="min-w-0 border-border bg-card overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4 text-primary" />
                  {t.hisably.reports.personBreakdownTitle}
                </CardTitle>
                <CardDescription>
                  {t.hisably.reports.personBreakdownDesc}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {dashboard.person_breakdown.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    {t.hisably.reports.noPersons}
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 p-4 lg:hidden">
                      {dashboard.person_breakdown.map((row) => (
                        <div
                          key={row.person_name}
                          className="rounded-xl border border-border bg-background/60 p-3 space-y-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-sm">
                              {row.person_name}
                            </div>
                            {row.person_phone && (
                              <div className="text-muted-foreground">
                                {row.person_phone}
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-lg bg-muted/40 p-2">
                              <span className="text-muted-foreground">
                                {t.hisably.reports.payableLeft}
                              </span>
                              <div className="font-bold text-orange-600 dark:text-orange-400">
                                {formatBdt(row.borrowed_remaining)}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {t.hisably.dashboard.ofPrefix}{" "}
                                {formatBdt(row.borrowed_principal)}
                              </div>
                            </div>
                            <div className="rounded-lg bg-muted/40 p-2">
                              <span className="text-muted-foreground">
                                {t.hisably.reports.receivableLeft}
                              </span>
                              <div className="font-bold text-sky-600 dark:text-sky-400">
                                {formatBdt(row.lent_remaining)}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {t.hisably.dashboard.ofPrefix}{" "}
                                {formatBdt(row.lent_principal)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hidden lg:block">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t.hisably.debts.colPerson}</TableHead>
                            <TableHead>{t.hisably.status.BORROWED}</TableHead>
                            <TableHead>{t.hisably.debts.colRepaid}</TableHead>
                            <TableHead>
                              {t.hisably.reports.payableLeft}
                            </TableHead>
                            <TableHead>{t.hisably.status.LENT}</TableHead>
                            <TableHead>{t.hisably.debts.colReceived}</TableHead>
                            <TableHead>
                              {t.hisably.reports.receivableLeft}
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dashboard.person_breakdown.map((row) => (
                            <TableRow key={row.person_name}>
                              <TableCell>
                                <div className="font-semibold">
                                  {row.person_name}
                                </div>
                                {row.person_phone && (
                                  <div className="text-xs text-muted-foreground">
                                    {row.person_phone}
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                {formatBdt(row.borrowed_principal)}
                              </TableCell>
                              <TableCell className="text-emerald-600 dark:text-emerald-400">
                                {formatBdt(row.borrowed_paid)}
                              </TableCell>
                              <TableCell className="font-bold text-orange-600 dark:text-orange-400">
                                {formatBdt(row.borrowed_remaining)}
                              </TableCell>
                              <TableCell>
                                {formatBdt(row.lent_principal)}
                              </TableCell>
                              <TableCell className="text-emerald-600 dark:text-emerald-400">
                                {formatBdt(row.lent_received)}
                              </TableCell>
                              <TableCell className="font-bold text-sky-600 dark:text-sky-400">
                                {formatBdt(row.lent_remaining)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
            </FadeInView>

            {/* Per-note breakdown */}
            <FadeInView delay={0.14}>
              <Card className="min-w-0 border-border bg-card overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base">
                  {t.hisably.reports.noteSummaryTitle}
                </CardTitle>
                <CardDescription>
                  {t.hisably.reports.noteSummaryDesc}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {dashboard.note_summaries.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    {t.hisably.reports.noNotes}
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 p-4 lg:hidden">
                      {dashboard.note_summaries.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-border bg-background/60 p-3 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm truncate">
                              {n.title}
                            </span>
                            <NoteStatusBadge status={n.status} />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-lg bg-muted/40 p-2">
                              <span className="text-muted-foreground">
                                {t.hisably.reports.payableLeft}
                              </span>
                              <div className="font-bold text-orange-600 dark:text-orange-400">
                                {formatBdt(n.summary.remaining_payable)}
                              </div>
                            </div>
                            <div className="rounded-lg bg-muted/40 p-2">
                              <span className="text-muted-foreground">
                                {t.hisably.reports.receivableLeft}
                              </span>
                              <div className="font-bold text-sky-600 dark:text-sky-400">
                                {formatBdt(n.summary.remaining_receivable)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hidden lg:block">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t.hisably.debts.colNote}</TableHead>
                            <TableHead>{t.hisably.debts.colStatus}</TableHead>
                            <TableHead>{t.hisably.reports.colItems}</TableHead>
                            <TableHead>
                              {t.hisably.reports.colTotalBorrowed}
                            </TableHead>
                            <TableHead>
                              {t.hisably.reports.payableLeft}
                            </TableHead>
                            <TableHead>
                              {t.hisably.reports.colTotalLent}
                            </TableHead>
                            <TableHead>
                              {t.hisably.reports.receivableLeft}
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dashboard.note_summaries.map((n) => (
                            <TableRow key={n.id}>
                              <TableCell className="font-semibold">
                                {n.title}
                              </TableCell>
                              <TableCell>
                                <NoteStatusBadge status={n.status} />
                              </TableCell>
                              <TableCell>{n.items_count}</TableCell>
                              <TableCell>
                                {formatBdt(n.summary.total_borrowed)}
                              </TableCell>
                              <TableCell className="font-bold text-orange-600 dark:text-orange-400">
                                {formatBdt(n.summary.remaining_payable)}
                              </TableCell>
                              <TableCell>
                                {formatBdt(n.summary.total_lent)}
                              </TableCell>
                              <TableCell className="font-bold text-sky-600 dark:text-sky-400">
                                {formatBdt(n.summary.remaining_receivable)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
            </FadeInView>
          </>
        )}
      </div>
    </HisablyShell>
  );
}
