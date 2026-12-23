"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateHisablyNoteMutation,
  useUpdateHisablyNoteMutation,
  type HisablyNote,
} from "@/features/hisably";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const NOTE_COLORS = [
  { label: "Emerald", value: "#10b981" },
  { label: "Ocean Blue", value: "#2563eb" },
  { label: "Amber", value: "#f59e0b" },
  { label: "Rose", value: "#f43f5e" },
  { label: "Violet", value: "#8b5cf6" },
  { label: "Slate", value: "#64748b" },
];

const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Note title is required")
    .max(120, "Note title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .optional(),
  color: z.string().optional(),
});

type NoteFormValues = z.infer<typeof noteSchema>;

interface NoteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingNote?: HisablyNote | null;
}

export function NoteFormDialog({
  open,
  onOpenChange,
  editingNote,
}: NoteFormDialogProps) {
  const { t } = useLocale();
  const [createNote, { isLoading: creating }] = useCreateHisablyNoteMutation();
  const [updateNote, { isLoading: updating }] = useUpdateHisablyNoteMutation();

  const isBusy = creating || updating;

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: "",
      description: "",
      color: NOTE_COLORS[0].value,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        title: editingNote?.title || "",
        description: editingNote?.description || "",
        color: editingNote?.color || NOTE_COLORS[0].value,
      });
    }
  }, [open, editingNote, form]);

  const onSubmit = async (values: NoteFormValues) => {
    try {
      if (editingNote) {
        await updateNote({
          noteId: editingNote.id,
          body: {
            title: values.title.trim(),
            description: values.description?.trim() || null,
            color: values.color || null,
          },
        }).unwrap();
        toast.success("Note updated successfully.");
      } else {
        await createNote({
          title: values.title.trim(),
          description: values.description?.trim() || null,
          color: values.color || null,
        }).unwrap();
        toast.success("Note created successfully.");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save note."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingNote ? t.hisably.dialogs.noteEditTitle : t.hisably.dialogs.noteCreateTitle}
          </DialogTitle>
          <DialogDescription>
            {t.hisably.dialogs.noteDialogDesc}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.hisably.dialogs.noteTitleLabel}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t.hisably.dialogs.noteTitlePlaceholder}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.hisably.dialogs.noteDescLabel}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t.hisably.dialogs.noteDescPlaceholder}
                      rows={3}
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
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.hisably.dialogs.noteColorLabel}</FormLabel>
                  <FormControl>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {NOTE_COLORS.map((c) => {
                        const selected = field.value === c.value;
                        return (
                          <button
                            key={c.value}
                            type="button"
                            onClick={() => field.onChange(c.value)}
                            title={c.label}
                            aria-label={`Select ${c.label} color`}
                            className={`h-7 w-7 rounded-full border-2 transition ${
                              selected
                                ? "scale-110 border-foreground ring-2 ring-ring"
                                : "border-transparent opacity-80 hover:opacity-100"
                            }`}
                            style={{ backgroundColor: c.value }}
                          />
                        );
                      })}
                    </div>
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
              <Button type="submit" disabled={isBusy}>
                {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingNote ? t.hisably.dialogs.saveChanges : t.hisably.dialogs.createNoteBtn}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
