"use client";

import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  HandCoins,
  Info,
  Scale,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import type { DirectionalSummary } from "@/features/hisably";
import {
  AnimatedBdt,
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { formatBdt } from "../utils/money";

export function SummaryCards({
  summary,
  showNetPosition = true,
}: {
  summary: DirectionalSummary;
  showNetPosition?: boolean;
}) {
  const { t } = useLocale();

  const borrowedCards = [
    {
      label: t.hisably.summary.totalBorrowed,
      rawAmount: summary.total_borrowed,
      value: formatBdt(summary.total_borrowed),
      hint: formatMessage(t.hisably.summary.borrowedHint, {
        count: summary.borrowed_items_count,
      }),
      icon: ArrowUpRight,
      accent: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      label: t.hisably.summary.totalRepaid,
      rawAmount: summary.total_repaid,
      value: formatBdt(summary.total_repaid),
      hint: t.hisably.summary.repaidHint,
      icon: CheckCircle2,
      accent: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: t.hisably.summary.remainingPayable,
      rawAmount: summary.remaining_payable,
      value: formatBdt(summary.remaining_payable),
      hint: formatMessage(t.hisably.summary.openObligationHint, {
        count: summary.open_borrowed_count,
      }),
      icon: Wallet,
      accent: "text-rose-600 dark:text-rose-400",
      bg: "bg-rose-500/10",
    },
  ];

  const lentCards = [
    {
      label: t.hisably.summary.totalLent,
      rawAmount: summary.total_lent,
      value: formatBdt(summary.total_lent),
      hint: formatMessage(t.hisably.summary.lentHint, {
        count: summary.lent_items_count,
      }),
      icon: ArrowDownLeft,
      accent: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-500/10",
    },
    {
      label: t.hisably.summary.totalReceived,
      rawAmount: summary.total_received,
      value: formatBdt(summary.total_received),
      hint: t.hisably.summary.receivedHint,
      icon: HandCoins,
      accent: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: t.hisably.summary.remainingReceivable,
      rawAmount: summary.remaining_receivable,
      value: formatBdt(summary.remaining_receivable),
      hint: formatMessage(t.hisably.summary.openReceivableHint, {
        count: summary.open_lent_count,
      }),
      icon: Scale,
      accent: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/10",
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        {/* Borrowed Group */}
        <FadeInView className="min-w-0 space-y-3 rounded-2xl border border-border bg-card/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-orange-400">
              {t.hisably.summary.borrowedGroupTitle}
            </span>
            <Badge variant="outline" className="text-[11px]">
              {t.hisably.summary.borrowedGroupBadge}
            </Badge>
          </div>
          <StaggerContainer
            immediate
            staggerDelay={0.05}
            className="grid min-w-0 gap-3 sm:grid-cols-3"
          >
            {borrowedCards.map((c) => {
              const Icon = c.icon;
              return (
                <StaggerItem key={c.label} y={10}>
                  <HoverLift y={-3} scale={1.01}>
                    <Card className="min-w-0 gap-2 border-border bg-card py-4 shadow-xs transition-colors hover:border-orange-500/30">
                      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 pb-0">
                        <CardTitle className="text-xs font-medium leading-snug text-muted-foreground">
                          {c.label}
                        </CardTitle>
                        <span
                          className={`shrink-0 rounded-lg p-1.5 ${c.bg} ${c.accent}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                      </CardHeader>
                      <CardContent className="min-w-0 px-4">
                        <div className="break-words text-lg font-bold tracking-tight tabular-nums text-foreground">
                          <AnimatedBdt value={c.rawAmount} />
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {c.hint}
                        </p>
                      </CardContent>
                    </Card>
                  </HoverLift>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </FadeInView>

        {/* Lent Group */}
        <FadeInView delay={0.08} className="min-w-0 space-y-3 rounded-2xl border border-border bg-card/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wider text-sky-600 uppercase dark:text-sky-400">
              {t.hisably.summary.lentGroupTitle}
            </span>
            <Badge variant="outline" className="text-[11px]">
              {t.hisably.summary.lentGroupBadge}
            </Badge>
          </div>
          <StaggerContainer
            immediate
            delayChildren={0.06}
            staggerDelay={0.05}
            className="grid min-w-0 gap-3 sm:grid-cols-3"
          >
            {lentCards.map((c) => {
              const Icon = c.icon;
              return (
                <StaggerItem key={c.label} y={10}>
                  <HoverLift y={-3} scale={1.01}>
                    <Card className="min-w-0 gap-2 border-border bg-card py-4 shadow-xs transition-colors hover:border-sky-500/30">
                      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 pb-0">
                        <CardTitle className="text-xs font-medium leading-snug text-muted-foreground">
                          {c.label}
                        </CardTitle>
                        <span
                          className={`shrink-0 rounded-lg p-1.5 ${c.bg} ${c.accent}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                      </CardHeader>
                      <CardContent className="min-w-0 px-4">
                        <div className="break-words text-lg font-bold tracking-tight tabular-nums text-foreground">
                          <AnimatedBdt value={c.rawAmount} />
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {c.hint}
                        </p>
                      </CardContent>
                    </Card>
                  </HoverLift>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </FadeInView>
      </div>

      {showNetPosition && (
        <FadeInView delay={0.14}>
          <HoverLift y={-2} scale={1.004}>
            <Card className="min-w-0 border-border bg-card py-4 shadow-xs transition-colors hover:border-primary/30">
              <CardContent className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      {t.hisably.summary.netPositionTitle}
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      {t.hisably.summary.netPositionBadge}
                    </Badge>
                  </div>
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{t.hisably.summary.netPositionDesc}</span>
                  </p>
                </div>
                <div
                  className={`shrink-0 text-2xl font-extrabold tracking-tight tabular-nums ${
                    summary.net_position > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : summary.net_position < 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-foreground"
                  }`}
                >
                  <AnimatedBdt value={summary.net_position} showSign />
                </div>
              </CardContent>
            </Card>
          </HoverLift>
        </FadeInView>
      )}
    </div>
  );
}
