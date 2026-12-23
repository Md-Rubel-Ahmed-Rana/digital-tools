"use client";

import React, { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2, Split } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateHisablyPaymentMutation,
  useListHisablyDebtItemsQuery,
  type PaymentDirection,
  type PaymentMethod,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import {
  formatBdt,
  isValidTakaInput,
  roundTaka,
  toCents,
  toDateInputValue,
} from "../utils/money";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const paymentSchema = z.object({
  direction: z.enum(["OUTGOING", "INCOMING"]),
  amount_taka: z
    .string()
    .trim()
    .refine(isValidTakaInput, "Enter a positive payment amount in Taka (৳)"),
  method: z.enum([
    "CASH",
    "BANK_TRANSFER",
    "MOBILE_BANKING",
    "CARD",
    "OTHER",
  ]),
  paid_at: z.string().min(1, "Payment date is required"),
  reference_number: z.string().trim().max(150).optional(),
  description: z.string().trim().max(2000).optional(),
  allocations: z.record(z.string(), z.string()),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

interface PaymentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDirection?: PaymentDirection;
  preselectedItemId?: string;
  preselectedNoteId?: string;
}

export function PaymentFormDialog({
  open,
  onOpenChange,
  defaultDirection = "OUTGOING",
  preselectedItemId,
  preselectedNoteId,
}: PaymentFormDialogProps) {
  const { t } = useLocale();
  const [createPayment, { isLoading: submitting }] =
    useCreateHisablyPaymentMutation();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      direction: defaultDirection,
      amount_taka: "",
      method: "CASH",
      paid_at: toDateInputValue(),
      reference_number: "",
      description: "",
      allocations: {},
    },
  });

  const direction = useWatch({ control: form.control, name: "direction" });
  const amountTaka = useWatch({ control: form.control, name: "amount_taka" });
  const allocationsMap = useWatch({
    control: form.control,
    name: "allocations",
  });

  const requiredDebtDirection =
    direction === "OUTGOING" ? "BORROWED" : "LENT";

  const { data: eligibleRes, isFetching: loadingItems } =
    useListHisablyDebtItemsQuery(
      {
        direction: requiredDebtDirection,
        status: "OPEN",
        note_status: "ACTIVE",
        ...(preselectedNoteId ? { note_id: preselectedNoteId } : {}),
        limit: 100,
      },
      { skip: !open }
    );

  const eligibleItems = useMemo(
    () => eligibleRes?.data || [],
    [eligibleRes?.data]
  );

  useEffect(() => {
    if (open) {
      form.reset({
        direction: defaultDirection,
        amount_taka: "",
        method: "CASH",
        paid_at: toDateInputValue(),
        reference_number: "",
        description: "",
        allocations: {},
      });
    }
  }, [open, defaultDirection, form]);

  // Preselect single item if requested once eligibleItems arrive
  useEffect(() => {
    if (!open || !preselectedItemId || eligibleItems.length === 0) return;
    const target = eligibleItems.find((i) => i.id === preselectedItemId);
    if (target) {
      const currentAlloc = form.getValues("allocations") || {};
      if (Object.keys(currentAlloc).length === 0) {
        const remTaka = String(roundTaka(target.remaining_amount));
        form.setValue("amount_taka", remTaka);
        form.setValue("allocations", { [target.id]: remTaka });
      }
    }
  }, [open, preselectedItemId, eligibleItems, form]);

  const paymentTaka = roundTaka(Number(amountTaka || 0));
  const paymentCents = toCents(paymentTaka);

  const allocationAnalysis = useMemo(() => {
    const localPaymentCents = toCents(roundTaka(Number(amountTaka || 0)));
    let sumCents = 0;
    let hasOverAllocation = false;
    const selectedEntries: Array<{ debt_item_id: string; amount: number }> = [];

    for (const item of eligibleItems) {
      const raw = allocationsMap?.[item.id];
      if (raw !== undefined && raw !== "") {
        const taka = roundTaka(Number(raw));
        const itemAllocCents = toCents(taka);
        if (itemAllocCents > 0) {
          sumCents += itemAllocCents;
          selectedEntries.push({ debt_item_id: item.id, amount: taka });
          if (itemAllocCents > toCents(item.remaining_amount)) {
            hasOverAllocation = true;
          }
        }
      }
    }

    const sumTaka = roundTaka(sumCents / 100);
    const diffTaka = roundTaka((localPaymentCents - sumCents) / 100);
    const isBalanced =
      localPaymentCents > 0 &&
      selectedEntries.length > 0 &&
      sumCents === localPaymentCents &&
      !hasOverAllocation;

    return {
      sumTaka,
      diffTaka,
      hasOverAllocation,
      selectedEntries,
      isBalanced,
    };
  }, [eligibleItems, allocationsMap, amountTaka]);

  const handleDirectionChange = (nextDir: PaymentDirection) => {
    form.setValue("direction", nextDir);
    form.setValue("allocations", {});
  };

  const toggleItemSelection = (itemId: string, remainingTaka: number) => {
    const current = { ...(form.getValues("allocations") || {}) };
    if (current[itemId] !== undefined) {
      delete current[itemId];
    } else {
      const currentAllocatedCents = Object.values(current).reduce(
        (sum, val) => sum + toCents(Number(val || 0)),
        0
      );
      const targetRemainingNeeded = Math.max(
        0,
        roundTaka((paymentCents - currentAllocatedCents) / 100)
      );
      const suggestedTaka =
        targetRemainingNeeded > 0
          ? Math.min(remainingTaka, targetRemainingNeeded)
          : remainingTaka;
      current[itemId] = String(roundTaka(suggestedTaka));
      if (!form.getValues("amount_taka")) {
        form.setValue("amount_taka", String(roundTaka(suggestedTaka)));
      }
    }
    form.setValue("allocations", current, { shouldDirty: true });
  };

  const autoDistribute = () => {
    if (paymentTaka <= 0 || eligibleItems.length === 0) return;
    let remainingToDistributeCents = paymentCents;
    const current = form.getValues("allocations") || {};
    const selectedKeys = Object.keys(current).filter(
      (k) => current[k] !== undefined
    );

    const pool =
      selectedKeys.length > 0
        ? eligibleItems.filter((i) => selectedKeys.includes(i.id))
        : eligibleItems;

    const nextMap: Record<string, string> = {};
    for (const item of pool) {
      if (remainingToDistributeCents <= 0) break;
      const itemRemCents = toCents(item.remaining_amount);
      const allocCents = Math.min(itemRemCents, remainingToDistributeCents);
      if (allocCents > 0) {
        nextMap[item.id] = String(roundTaka(allocCents / 100));
        remainingToDistributeCents -= allocCents;
      }
    }
    form.setValue("allocations", nextMap, { shouldDirty: true });
  };

  const onSubmit = async (values: PaymentFormValues) => {
    if (!allocationAnalysis.isBalanced) {
      toast.error(
        "Ensure allocations are positive, do not exceed remaining balances, and sum exactly to the payment amount."
      );
      return;
    }

    try {
      await createPayment({
        direction: values.direction,
        amount: paymentTaka,
        method: values.method as PaymentMethod,
        paid_at: new Date(`${values.paid_at}T12:00:00.000Z`).toISOString(),
        reference_number: values.reference_number?.trim() || null,
        description: values.description?.trim() || null,
        allocations: allocationAnalysis.selectedEntries,
      }).unwrap();

      toast.success("Payment recorded and allocated atomically.");
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to record payment."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t.hisably.dialogs.paymentTitle}</DialogTitle>
          <DialogDescription>
            {t.hisably.dialogs.paymentDesc}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.paymentDirectionLabel}</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(val) =>
                        handleDirectionChange(val as PaymentDirection)
                      }
                      disabled={submitting || Boolean(preselectedItemId)}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="OUTGOING">
                          {t.hisably.dialogs.outgoingOption}
                        </SelectItem>
                        <SelectItem value="INCOMING">
                          {t.hisably.dialogs.incomingOption}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount_taka"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.totalAmountLabel}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="e.g. 2000"
                        disabled={submitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.methodLabel}</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={submitting}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(t.hisably.paymentMethods).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="paid_at"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.paymentDateLabel}</FormLabel>
                    <FormControl>
                      <Input type="date" disabled={submitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reference_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.refNoLabel}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t.hisably.dialogs.refNoPlaceholder}
                        disabled={submitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Allocations Picker */}
            <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    {requiredDebtDirection === "BORROWED"
                      ? t.hisably.dialogs.allocateBorrowedTitle
                      : t.hisably.dialogs.allocateLentTitle}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {t.hisably.dialogs.allocateSubtitle}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={autoDistribute}
                  disabled={
                    submitting || paymentTaka <= 0 || eligibleItems.length === 0
                  }
                >
                  <Split className="h-3.5 w-3.5" />
                  {t.hisably.dialogs.autoDistribute}
                </Button>
              </div>

              {loadingItems ? (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  {t.hisably.dialogs.loadingEligibleItems}
                </div>
              ) : eligibleItems.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {formatMessage(t.hisably.dialogs.noEligibleItems, {
                      direction:
                        requiredDebtDirection === "BORROWED"
                          ? t.hisably.status.BORROWED
                          : t.hisably.status.LENT,
                    })}
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {eligibleItems.map((item) => {
                    const currentVal = allocationsMap?.[item.id];
                    const isChecked = currentVal !== undefined;
                    const enteredCents = isChecked
                      ? toCents(Number(currentVal || 0))
                      : 0;
                    const overLimit =
                      enteredCents > toCents(item.remaining_amount);

                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col gap-2 rounded-lg border p-3 transition sm:flex-row sm:items-center sm:justify-between ${
                          isChecked
                            ? "border-primary/50 bg-card shadow-xs"
                            : "border-border bg-background/70"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleItemSelection(
                                item.id,
                                item.remaining_amount
                              )
                            }
                            className="mt-0.5"
                          />
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-foreground">
                                {item.person_name}
                              </span>
                              {item.note_info?.title && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px]"
                                >
                                  {item.note_info.title}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {t.hisably.dialogs.remainingPrefix}{" "}
                              <strong className="text-foreground">
                                {formatBdt(item.remaining_amount)}
                              </strong>{" "}
                              / {formatBdt(item.principal_amount)}
                            </p>
                          </div>
                        </div>

                        {isChecked && (
                          <div className="w-full sm:w-40">
                            <Input
                              type="number"
                              step="0.01"
                              min="0.01"
                              max={roundTaka(item.remaining_amount)}
                              value={currentVal}
                              aria-invalid={overLimit}
                              onChange={(e) => {
                                const next = {
                                  ...(form.getValues("allocations") || {}),
                                  [item.id]: e.target.value,
                                };
                                form.setValue("allocations", next, {
                                  shouldDirty: true,
                                });
                              }}
                              placeholder="(৳)"
                            />
                            {overLimit && (
                              <p className="mt-1 text-[11px] font-medium text-destructive">
                                {formatMessage(
                                  t.hisably.dialogs.exceedsRemaining,
                                  { amount: formatBdt(item.remaining_amount) }
                                )}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Allocation Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    {t.hisably.dialogs.paymentTotal}{" "}
                    <strong className="text-foreground">
                      {formatBdt(paymentTaka)}
                    </strong>
                  </span>
                  <span>
                    {t.hisably.dialogs.allocated}{" "}
                    <strong className="text-foreground">
                      {formatBdt(allocationAnalysis.sumTaka)}
                    </strong>
                  </span>
                </div>
                <div>
                  {allocationAnalysis.isBalanced ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t.hisably.dialogs.allocationMatched}
                    </span>
                  ) : allocationAnalysis.hasOverAllocation ? (
                    <span className="font-semibold text-destructive">
                      {t.hisably.dialogs.allocationExceeds}
                    </span>
                  ) : (
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {t.hisably.dialogs.remainingToAllocate}{" "}
                      {formatBdt(allocationAnalysis.diffTaka)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.hisably.dialogs.descriptionLabel}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.hisably.dialogs.paymentDescPlaceholder}
                      rows={2}
                      disabled={submitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                {t.common.cancel}
              </Button>
              <Button
                type="submit"
                disabled={submitting || !allocationAnalysis.isBalanced}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.hisably.dialogs.recordPaymentBtn}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
