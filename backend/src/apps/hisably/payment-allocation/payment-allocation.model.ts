import { Schema } from "mongoose";
import { IPaymentAllocation } from "./payment-allocation.interface";
import { schemaOptions } from "@/utils/schemaOptions";
import { getAppDb } from "@/config/mongoDbConnection";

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
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message:
          "allocation amount must be a safe integer in minor currency units.",
      },
    },
  },
  schemaOptions
);

const db = getAppDb("hisably");

export const PaymentAllocationModel = db.model<IPaymentAllocation>(
  "PaymentAllocation",
  paymentAllocationSchema
);
