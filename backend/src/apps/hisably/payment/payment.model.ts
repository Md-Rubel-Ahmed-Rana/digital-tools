import { Schema } from "mongoose";
import {
  IPayment,
  PaymentDirection,
  PaymentMethod,
  PaymentStatus,
} from "./payment.interface";
import { schemaOptions } from "@/utils/schemaOptions";
import { getAppDb } from "@/config/mongoDbConnection";

const paymentSchema = new Schema<IPayment>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    direction: {
      type: String,
      enum: Object.values(PaymentDirection),
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "amount must be a safe integer in minor currency units.",
      },
    },
    method: {
      type: String,
      enum: Object.values(PaymentMethod),
      required: true,
      default: PaymentMethod.CASH,
    },
    paid_at: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    description: {
      type: String,
      default: null,
      trim: true,
      maxlength: 2000,
    },
    reference_number: {
      type: String,
      default: null,
      trim: true,
      maxlength: 150,
    },
    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      required: true,
      default: PaymentStatus.POSTED,
      index: true,
    },
    voided_at: {
      type: Date,
      default: null,
    },
    void_reason: {
      type: String,
      default: null,
      trim: true,
      maxlength: 1000,
    },
  },
  schemaOptions
);

const db = getAppDb("hisably");

export const PaymentModel = db.model<IPayment>("Payment", paymentSchema);
