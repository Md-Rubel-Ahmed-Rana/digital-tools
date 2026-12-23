import { ObjectId } from "mongoose";

export enum PaymentDirection {
  OUTGOING = "OUTGOING", // Money leaves my account.
  INCOMING = "INCOMING", // Money comes into my account.
}

export enum PaymentMethod {
  CASH = "CASH",
  BANK_TRANSFER = "BANK_TRANSFER",
  MOBILE_BANKING = "MOBILE_BANKING",
  CARD = "CARD",
  OTHER = "OTHER",
}

export enum PaymentStatus {
  POSTED = "POSTED",
  VOIDED = "VOIDED",
}

export type IPayment = {
  _id: ObjectId;
  id: ObjectId;
  user: ObjectId;
  direction: PaymentDirection;
  amount: number;
  method: PaymentMethod;
  paid_at: Date;
  description?: string | null;
  reference_number?: string | null;
  status: PaymentStatus;
  voided_at?: Date | null;
  void_reason?: string | null;
};
