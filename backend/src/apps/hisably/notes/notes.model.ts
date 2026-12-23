import { Schema } from "mongoose";
import { INote, NoteStatus } from "./notes.interface";
import { schemaOptions } from "@/utils/schemaOptions";
import { getAppDb } from "@/config/mongoDbConnection";

const debtNoteSchema = new Schema<INote>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    description: {
      type: String,
      default: null,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: Object.values(NoteStatus),
      default: NoteStatus.ACTIVE,
      required: true,
      index: true,
    },
    color: {
      type: String,
      default: null,
      trim: true,
      maxlength: 30,
    },
  },
  schemaOptions
);

const db = getAppDb("hisably");

export const NoteModel = db.model<INote>("Note", debtNoteSchema);
