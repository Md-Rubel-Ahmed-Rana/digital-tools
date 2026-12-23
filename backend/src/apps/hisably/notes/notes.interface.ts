import { ObjectId } from "mongoose";

export enum NoteStatus {
  ACTIVE = "ACTIVE",
  ARCHIVED = "ARCHIVED",
}

export type INote = {
  _id: ObjectId;
  id: ObjectId;
  user: ObjectId;
  title: string;
  description?: string | null;
  status: NoteStatus;
  color?: string | null;
};
