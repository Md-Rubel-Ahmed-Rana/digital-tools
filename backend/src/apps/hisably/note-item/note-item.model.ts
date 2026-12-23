import { Schema } from "mongoose";
import { DebtDirection, INoteItem } from "./note-item.interface";
import { schemaOptions } from "@/utils/schemaOptions";
import { getAppDb } from "@/config/mongoDbConnection";
import { isValidTakaAmount } from "../hisably.helpers";

const noteItemSchema = new Schema<INoteItem>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    note: {
      type: Schema.Types.ObjectId,
      ref: "Note",
      required: true,
      index: true,
    },
    direction: {
      type: String,
      enum: Object.values(DebtDirection),
      required: true,
      index: true,
    },
    person_name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    person_phone: {
      type: String,
      default: null,
      trim: true,
      maxlength: 30,
    },
    principal_amount: {
      type: Number,
      required: true,
      min: 0.01,
      validate: {
        validator: isValidTakaAmount,
        message: "Amount must be a valid positive number in Taka (up to 2 decimals).",
      },
    },
    description: {
      type: String,
      default: null,
      trim: true,
      maxlength: 2000,
    },
    borrowed_or_lent_at: {
      type: Date,
      required: true,
      default: Date.now,
    },
    due_date: {
      type: Date,
      default: null,
    },
  },
  schemaOptions
);

noteItemSchema.index({ user: 1, note: 1, direction: 1 });
noteItemSchema.index({ user: 1, direction: 1, borrowed_or_lent_at: -1 });
noteItemSchema.index({ user: 1, due_date: 1 });

const db = getAppDb("hisably");

export const NoteItemModel = db.model<INoteItem>("NoteItem", noteItemSchema);
