import { ObjectId } from "mongoose";

export type IPaymentAllocation = {
  _id: ObjectId;
  id: ObjectId;
  user: ObjectId;
  payment: ObjectId;
  note_item: ObjectId;
  amount: number;
};
