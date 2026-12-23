import z from "zod";
import { PaymentDirection, PaymentMethod } from "./payment.interface";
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
      direction: z.enum(
        [PaymentDirection.OUTGOING, PaymentDirection.INCOMING],
        {
          required_error: "Payment direction (OUTGOING or INCOMING) is required",
        }
      ),
      amount: takaAmountSchema,
      method: z
        .enum([
          PaymentMethod.CASH,
          PaymentMethod.BANK_TRANSFER,
          PaymentMethod.MOBILE_BANKING,
          PaymentMethod.CARD,
          PaymentMethod.OTHER,
        ])
        .default(PaymentMethod.CASH),
      paid_at: z.string().datetime().optional(),
      description: z
        .string()
        .trim()
        .max(2000, "Description must be at most 2000 characters")
        .nullable()
        .optional(),
      reference_number: z
        .string()
        .trim()
        .max(150, "Reference number must be at most 150 characters")
        .nullable()
        .optional(),
      allocations: z
        .array(
          z
            .object({
              debt_item_id: z
                .string({ required_error: "Debt item ID is required" })
                .trim()
                .min(1, "Debt item ID is required"),
              amount: takaAmountSchema,
            })
            .strict()
        )
        .min(1, "At least one debt item allocation is required"),
    })
    .strict(),
});

const voidPayment = z.object({
  body: z
    .object({
      void_reason: z
        .string({ required_error: "Void reason is required" })
        .trim()
        .min(3, "Void reason must be at least 3 characters")
        .max(1000, "Void reason must be at most 1000 characters"),
    })
    .strict(),
});

export const PaymentValidations = {
  create,
  voidPayment,
};
