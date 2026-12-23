import { Schema } from "mongoose";
import { DebtDirection, INoteItem } from "./note-item.interface";
import { schemaOptions } from "@/utils/schemaOptions";
import { getAppDb } from "@/config/mongoDbConnection";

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
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message:
          "principalAmount must be a safe integer in minor currency units.",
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

const db = getAppDb("hisably");

export const NoteItemModel = db.model<INoteItem>("NoteItem", noteItemSchema);
