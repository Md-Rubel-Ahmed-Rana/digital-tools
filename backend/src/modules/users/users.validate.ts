import z from "zod";

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(
    /^[a-zA-Z0-9_.-]+$/,
    "Username can only contain letters, numbers, underscores, dots, and hyphens"
  )
  .transform((val) => val.toLowerCase());

const create = z.object({
  body: z
    .object({
      name: z
        .string({
          required_error: "Name is required",
          invalid_type_error: "Name must be string/text",
        })
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name must be at most 100 characters"),
      username: usernameSchema.optional(),
      phone_number: z.string().trim().max(30).optional().default(""),
      email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email({ message: "Please provide a valid email" })
        .transform((val) => val.toLowerCase()),
      password: z
        .string({ required_error: "Password is required" })
        .min(6, "Password must be at least 6 characters")
        .max(64, "Password must be less than 64 characters"),
      gender: z.enum(["male", "female"]).optional(),
      date_of_birth: z.string().optional(),
    })
    .strict(),
});

const updateMe = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name must be at most 100 characters")
        .optional(),
      username: usernameSchema.optional(),
      phone_number: z.string().trim().max(30).optional(),
      profile_picture: z
        .string()
        .trim()
        .max(500, "Avatar URL is too long")
        .refine(
          (val) =>
            val === "" ||
            val.startsWith("http://") ||
            val.startsWith("https://"),
          "Profile picture must be a valid http/https URL"
        )
        .optional(),
      gender: z.enum(["male", "female"]).nullable().optional(),
      date_of_birth: z.string().nullable().optional(),
    })
    .strict()
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "At least one field is required",
    }),
});

export const UserValidations = { create, updateMe };
