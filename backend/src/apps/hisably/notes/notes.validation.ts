import z from "zod";
import { NoteStatus } from "./notes.interface";

const create = z.object({
  body: z
    .object({
      title: z
        .string({ required_error: "Note title is required" })
        .trim()
        .min(1, "Note title is required")
        .max(120, "Note title must be at most 120 characters"),
      description: z
        .string()
        .trim()
        .max(2000, "Description must be at most 2000 characters")
        .nullable()
        .optional(),
      color: z
        .string()
        .trim()
        .max(30, "Color value is too long")
        .nullable()
        .optional(),
    })
    .strict(),
});

const update = z.object({
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Note title cannot be empty")
        .max(120, "Note title must be at most 120 characters")
        .optional(),
      description: z
        .string()
        .trim()
        .max(2000, "Description must be at most 2000 characters")
        .nullable()
        .optional(),
      color: z
        .string()
        .trim()
        .max(30, "Color value is too long")
        .nullable()
        .optional(),
      status: z
        .enum([NoteStatus.ACTIVE, NoteStatus.ARCHIVED])
        .optional(),
    })
    .strict()
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "At least one field is required",
    }),
});

export const NotesValidations = {
  create,
  update,
};
