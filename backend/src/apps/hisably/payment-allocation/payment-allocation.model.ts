import { Schema } from "mongoose";
import { IPaymentAllocation } from "./payment-allocation.interface";
import { schemaOptions } from "@/utils/schemaOptions";
import { getAppDb } from "@/config/mongoDbConnection";
import { isValidTakaAmount } from "../hisably.helpers";

const paymentAllocationSchema = new Schema<IPaymentAllocation>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    payment: {
      type: Schema.Types.ObjectId,
      ref: "Payment",
      required: true,
      index: true,
    },
    note_item: {
      type: Schema.Types.ObjectId,
      ref: "NoteItem",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
      validate: {
        validator: isValidTakaAmount,
        message:
          "Allocation amount must be a valid positive number in Taka (up to 2 decimals).",
      },
    },
  },
  schemaOptions
);

paymentAllocationSchema.index({ user: 1, note_item: 1 });
paymentAllocationSchema.index({ user: 1, payment: 1 });

const db = getAppDb("hisably");

export const PaymentAllocationModel = db.model<IPaymentAllocation>(
  "PaymentAllocation",
  paymentAllocationSchema
);
