"use client";

import React, { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateHisablyDebtItemMutation,
  useListHisablyNotesQuery,
  useUpdateHisablyDebtItemMutation,
  type DebtDirection,
  type HisablyNoteItem,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  isValidTakaInput,
  roundTaka,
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
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const debtItemSchema = z
  .object({
    noteId: z.string().min(1, "Please select an active note"),
    direction: z.enum(["BORROWED", "LENT"]),
    person_name: z
      .string()
      .trim()
      .min(1, "Person name is required")
      .max(120, "Person name must be at most 120 characters"),
    person_phone: z.string().trim().max(30).optional(),
    amount_taka: z
      .string()
      .trim()
      .refine(
        isValidTakaInput,
        "Enter a valid positive amount in Taka (e.g. 500 or 1250.50)"
      ),
    borrowed_or_lent_at: z.string().min(1, "Transaction date is required"),
    due_date: z.string().optional(),
    description: z.string().trim().max(2000).optional(),
  })
  .refine(
    (v) => {
      if (!v.due_date) return true;
      return new Date(v.due_date) >= new Date(v.borrowed_or_lent_at);
    },
    {
      message: "Due date cannot be earlier than the loan date",
      path: ["due_date"],
    }
  );

type DebtItemFormValues = z.infer<typeof debtItemSchema>;

interface DebtItemFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultNoteId?: string;
  defaultDirection?: DebtDirection;
  editingItem?: HisablyNoteItem | null;
}

export function DebtItemFormDialog({
  open,
  onOpenChange,
  defaultNoteId,
  defaultDirection = "BORROWED",
  editingItem,
}: DebtItemFormDialogProps) {
  const { t } = useLocale();
  const { data: notesRes } = useListHisablyNotesQuery({
    status: "ACTIVE",
    limit: 100,
  });
  const activeNotes = useMemo(() => notesRes?.data || [], [notesRes?.data]);

  const [createItem, { isLoading: creating }] =
    useCreateHisablyDebtItemMutation();
  const [updateItem, { isLoading: updating }] =
    useUpdateHisablyDebtItemMutation();

  const isBusy = creating || updating;
  const amountLocked = Boolean(editingItem && editingItem.paid_amount > 0);

  const form = useForm<DebtItemFormValues>({
    resolver: zodResolver(debtItemSchema),
    defaultValues: {
      noteId: defaultNoteId || "",
      direction: defaultDirection,
      person_name: "",
      person_phone: "",
      amount_taka: "",
      borrowed_or_lent_at: toDateInputValue(),
      due_date: "",
      description: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (editingItem) {
        form.reset({
          noteId: editingItem.note,
          direction: editingItem.direction,
          person_name: editingItem.person_name,
          person_phone: editingItem.person_phone || "",
          amount_taka: String(roundTaka(editingItem.principal_amount)),
          borrowed_or_lent_at: toDateInputValue(
            editingItem.borrowed_or_lent_at
          ),
          due_date: editingItem.due_date
            ? toDateInputValue(editingItem.due_date)
            : "",
          description: editingItem.description || "",
        });
      } else {
        form.reset({
          noteId: defaultNoteId || activeNotes[0]?.id || "",
          direction: defaultDirection,
          person_name: "",
          person_phone: "",
          amount_taka: "",
          borrowed_or_lent_at: toDateInputValue(),
          due_date: "",
          description: "",
        });
      }
    }
  }, [open, editingItem, defaultNoteId, defaultDirection, activeNotes, form]);

  const onSubmit = async (values: DebtItemFormValues) => {
    const amountTaka = roundTaka(Number(values.amount_taka));
    const borrowedIso = new Date(
      `${values.borrowed_or_lent_at}T12:00:00.000Z`
    ).toISOString();
    const dueIso = values.due_date
      ? new Date(`${values.due_date}T23:59:59.000Z`).toISOString()
      : null;

    try {
      if (editingItem) {
        await updateItem({
          debtItemId: editingItem.id,
          body: {
            person_name: values.person_name.trim(),
            person_phone: values.person_phone?.trim() || null,
            ...(amountLocked ? {} : { amount: amountTaka }),
            borrowed_or_lent_at: borrowedIso,
            due_date: dueIso,
            description: values.description?.trim() || null,
          },
        }).unwrap();
        toast.success("Debt item updated successfully.");
      } else {
        await createItem({
          noteId: values.noteId,
          body: {
            direction: values.direction,
            person_name: values.person_name.trim(),
            person_phone: values.person_phone?.trim() || null,
            amount: amountTaka,
            borrowed_or_lent_at: borrowedIso,
            due_date: dueIso,
            description: values.description?.trim() || null,
          },
        }).unwrap();
        toast.success("Debt record added successfully.");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save debt record."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editingItem ? t.hisably.dialogs.debtEditTitle : t.hisably.dialogs.debtAddTitle}
          </DialogTitle>
          <DialogDescription>
            {t.hisably.dialogs.debtDialogDesc}
          </DialogDescription>
        </DialogHeader>

        {!editingItem && activeNotes.length === 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t.hisably.dialogs.needActiveNoteAlert}
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="noteId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.noteLabel}</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={
                        isBusy || Boolean(editingItem) || Boolean(defaultNoteId)
                      }
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t.hisably.dialogs.selectNotePlaceholder} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeNotes.map((n) => (
                          <SelectItem key={n.id} value={n.id}>
                            {n.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.directionLabel}</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isBusy || Boolean(editingItem)}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="BORROWED">
                          {t.hisably.dialogs.borrowedOption}
                        </SelectItem>
                        <SelectItem value="LENT">
                          {t.hisably.dialogs.lentOption}
                        </SelectItem>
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
                name="person_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.personNameLabel}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t.hisably.dialogs.personNamePlaceholder}
                        disabled={isBusy}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="person_phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.phoneLabel}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t.auth.phonePlaceholder}
                        disabled={isBusy}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="amount_taka"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.hisably.dialogs.amountLabel}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder={t.hisably.dialogs.amountPlaceholder}
                      disabled={isBusy || amountLocked}
                      {...field}
                    />
                  </FormControl>
                  {amountLocked && (
                    <FormDescription className="text-amber-600 dark:text-amber-400">
                      {t.hisably.dialogs.amountLockedHint}
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="borrowed_or_lent_at"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.transactionDateLabel}</FormLabel>
                    <FormControl>
                      <Input type="date" disabled={isBusy} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="due_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.hisably.dialogs.dueDateLabel}</FormLabel>
                    <FormControl>
                      <Input type="date" disabled={isBusy} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.hisably.dialogs.notesRefLabel}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.hisably.dialogs.notesRefPlaceholder}
                      rows={2}
                      disabled={isBusy}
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
                disabled={isBusy}
              >
                {t.common.cancel}
              </Button>
              <Button
                type="submit"
                disabled={isBusy || (!editingItem && activeNotes.length === 0)}
              >
                {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingItem ? t.hisably.dialogs.saveChanges : t.hisably.dialogs.addDebtRecordBtn}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
