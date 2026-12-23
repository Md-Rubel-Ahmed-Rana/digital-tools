import z from "zod";

const login = z.object({
  body: z
    .object({
      credential: z
        .string({
          required_error: "Email or username is required",
        })
        .trim()
        .min(1, "Email or username is required"),
      password: z
        .string({
          required_error: "Password is required",
        })
        .min(1, "Password is required"),
    })
    .strict(),
});

const changePassword = z.object({
  body: z
    .object({
      old_password: z
        .string({
          required_error: "Current password is required",
        })
        .min(1, "Current password is required"),
      new_password: z
        .string({
          required_error: "New password is required",
        })
        .min(6, "New password must be at least 6 characters")
        .max(64, "New password must be less than 64 characters"),
    })
    .strict(),
});

const forgetPassword = z.object({
  body: z
    .object({
      credential: z
        .string({ required_error: "Email or username is required" })
        .trim()
        .min(1, "Email or username is required"),
    })
    .strict(),
});

const resetPassword = z.object({
  body: z
    .object({
      email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email("Please provide a valid email")
        .transform((v) => v.toLowerCase()),
      password: z
        .string({ required_error: "Password is required" })
        .min(6, "Password must be at least 6 characters")
        .max(64, "Password must be less than 64 characters"),
    })
    .strict(),
});

const setPassword = z.object({
  body: z
    .object({
      new_password: z
        .string({
          required_error: "New password is required",
        })
        .min(6, "Password must be at least 6 characters")
        .max(64, "Password must be less than 64 characters"),
    })
    .strict(),
});

export const AuthValidations = {
  login,
  changePassword,
  setPassword,
  forgetPassword,
  resetPassword,
};
