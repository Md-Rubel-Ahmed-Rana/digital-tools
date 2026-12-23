"use client";

import React from "react";
import {
  Archive,
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  CheckCircle2,
  CircleDashed,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/i18n/LocaleProvider";
import type {
  DebtDirection,
  DebtItemStatus,
  NoteStatus,
  PaymentDirection,
  PaymentStatus,
} from "@/features/hisably";

export function DebtItemStatusBadge({ status }: { status: DebtItemStatus }) {
  const { t } = useLocale();
  if (status === "PAID") {
    return (
      <Badge className="border-emerald-200 bg-emerald-500/15 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        {t.hisably.status.PAID}
      </Badge>
    );
  }
  if (status === "PARTIAL") {
    return (
      <Badge className="border-amber-200 bg-amber-500/15 text-amber-800 dark:border-amber-800 dark:text-amber-300">
        <Clock className="h-3 w-3" />
        {t.hisably.status.PARTIAL}
      </Badge>
    );
  }
  return (
    <Badge className="border-slate-200 bg-slate-500/10 text-slate-700 dark:border-slate-700 dark:text-slate-300">
      <CircleDashed className="h-3 w-3" />
      {t.hisably.status.UNPAID}
    </Badge>
  );
}

export function DebtDirectionBadge({
  direction,
}: {
  direction: DebtDirection;
}) {
  const { t } = useLocale();
  if (direction === "BORROWED") {
    return (
      <Badge className="border-orange-200 bg-orange-500/15 text-orange-700 dark:border-orange-800 dark:text-orange-300">
        <ArrowUpRight className="h-3 w-3" />
        {t.hisably.status.BORROWED}
      </Badge>
    );
  }
  return (
    <Badge className="border-sky-200 bg-sky-500/15 text-sky-700 dark:border-sky-800 dark:text-sky-300">
      <ArrowDownLeft className="h-3 w-3" />
      {t.hisably.status.LENT}
    </Badge>
  );
}

export function PaymentDirectionBadge({
  direction,
}: {
  direction: PaymentDirection;
}) {
  const { t } = useLocale();
  if (direction === "OUTGOING") {
    return (
      <Badge className="border-orange-200 bg-orange-500/15 text-orange-700 dark:border-orange-800 dark:text-orange-300">
        <ArrowUpRight className="h-3 w-3" />
        {t.hisably.status.OUTGOING}
      </Badge>
    );
  }
  return (
    <Badge className="border-emerald-200 bg-emerald-500/15 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
      <ArrowDownLeft className="h-3 w-3" />
      {t.hisably.status.INCOMING}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { t } = useLocale();
  if (status === "VOIDED") {
    return (
      <Badge
        variant="destructive"
        className="bg-destructive/15 text-destructive border-destructive/30"
      >
        <Ban className="h-3 w-3" />
        {t.hisably.status.VOIDED}
      </Badge>
    );
  }
  return (
    <Badge className="border-emerald-200 bg-emerald-500/15 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
      <CheckCircle2 className="h-3 w-3" />
      {t.hisably.status.POSTED}
    </Badge>
  );
}

export function NoteStatusBadge({ status }: { status: NoteStatus }) {
  const { t } = useLocale();
  if (status === "ARCHIVED") {
    return (
      <Badge variant="secondary">
        <Archive className="h-3 w-3" />
        {t.hisably.status.ARCHIVED}
      </Badge>
    );
  }
  return (
    <Badge className="border-emerald-200 bg-emerald-500/15 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
      <CheckCircle2 className="h-3 w-3" />
      {t.hisably.status.ACTIVE}
    </Badge>
  );
}
