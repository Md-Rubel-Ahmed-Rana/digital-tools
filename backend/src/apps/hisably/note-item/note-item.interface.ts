import { ObjectId } from "mongoose";

export enum DebtDirection {
  BORROWED = "BORROWED", // I received money; I owe the counterparty.
  LENT = "LENT", // I gave money; the counterparty owes me.
}

export type INoteItem = {
  _id: ObjectId;
  id: ObjectId;
  user: ObjectId;
  note: ObjectId;
  direction: DebtDirection;
  person_name: string;
  person_phone?: string | null;
  principal_amount: number;
  description?: string | null;
  borrowed_or_lent_at: Date;
  due_date?: Date | null;
};
