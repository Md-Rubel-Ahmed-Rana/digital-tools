import z from "zod";
import { DebtDirection } from "./note-item.interface";
import { isValidTakaAmount, roundTaka } from "../hisably.helpers";

const takaAmountSchema = z
  .number({
    required_error: "Amount is required",
    invalid_type_error: "Amount must be a valid number in Taka",
  })
  .refine(
    isValidTakaAmount,
    "Amount must be greater than 0 in Taka (up to 2 decimal places)"
  )
  .transform(roundTaka);

const create = z.object({
  body: z
    .object({
      direction: z.enum([DebtDirection.BORROWED, DebtDirection.LENT], {
        required_error: "Direction (BORROWED or LENT) is required",
      }),
      person_name: z
        .string({ required_error: "Person name is required" })
        .trim()
        .min(1, "Person name is required")
        .max(120, "Person name must be at most 120 characters"),
      person_phone: z
        .string()
        .trim()
        .max(30, "Phone number must be at most 30 characters")
        .nullable()
        .optional(),
      amount: takaAmountSchema.optional(),
      principal_amount: takaAmountSchema.optional(),
      description: z
        .string()
        .trim()
        .max(2000, "Description must be at most 2000 characters")
        .nullable()
        .optional(),
      borrowed_or_lent_at: z.string().datetime().optional(),
      due_date: z.string().datetime().nullable().optional(),
    })
    .strict()
    .refine(
      (obj) => obj.amount !== undefined || obj.principal_amount !== undefined,
      {
        message: "Amount in Taka is required",
        path: ["amount"],
      }
    ),
});

const update = z.object({
  body: z
    .object({
      person_name: z
        .string()
        .trim()
        .min(1, "Person name cannot be empty")
        .max(120, "Person name must be at most 120 characters")
        .optional(),
      person_phone: z
        .string()
        .trim()
        .max(30, "Phone number must be at most 30 characters")
        .nullable()
        .optional(),
      amount: takaAmountSchema.optional(),
      principal_amount: takaAmountSchema.optional(),
      description: z
        .string()
        .trim()
        .max(2000, "Description must be at most 2000 characters")
        .nullable()
        .optional(),
      borrowed_or_lent_at: z.string().datetime().optional(),
      due_date: z.string().datetime().nullable().optional(),
    })
    .strict()
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "At least one field is required",
    }),
});

export const NoteItemValidations = {
  create,
  update,
};
