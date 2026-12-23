"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useVoidHisablyPaymentMutation,
  type HisablyPayment,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatBdt } from "../utils/money";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const voidSchema = z.object({
  void_reason: z
    .string()
    .trim()
    .min(3, "Please enter a reason (at least 3 characters)")
    .max(1000, "Reason must be at most 1000 characters"),
});

type VoidFormValues = z.infer<typeof voidSchema>;

interface VoidPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: HisablyPayment | null;
}

export function VoidPaymentDialog({
  open,
  onOpenChange,
  payment,
}: VoidPaymentDialogProps) {
  const { t } = useLocale();
  const [voidPayment, { isLoading }] = useVoidHisablyPaymentMutation();

  const form = useForm<VoidFormValues>({
    resolver: zodResolver(voidSchema),
    defaultValues: { void_reason: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({ void_reason: "" });
    }
  }, [open, form]);

  const onSubmit = async (values: VoidFormValues) => {
    if (!payment) return;
    try {
      await voidPayment({
        paymentId: payment.id,
        void_reason: values.void_reason.trim(),
      }).unwrap();
      toast.success("Payment voided. Outstanding balances have been restored.");
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to void payment."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t.hisably.dialogs.voidTitle}</DialogTitle>
          <DialogDescription>{t.hisably.dialogs.voidDesc}</DialogDescription>
        </DialogHeader>

        {payment && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t.hisably.dialogs.voidWarningPrefix}{" "}
              <strong>{formatBdt(payment.amount)}</strong>{" "}
              {t.hisably.dialogs.voidWarningMiddle}{" "}
              <strong>{t.hisably.status[payment.direction]}</strong>{" "}
              {t.hisably.dialogs.voidWarningSuffix}
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="void_reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t.hisably.dialogs.voidReasonFieldLabel}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.hisably.dialogs.voidReasonPlaceholder}
                      rows={3}
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                {t.common.cancel}
              </Button>
              <Button type="submit" variant="destructive" disabled={isLoading}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.hisably.dialogs.confirmVoidBtn}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
