import { Schema, model } from "mongoose";
import { IUser } from "./users.interface";
import { ROLES } from "@/constants/roles";
import { schemaOptions } from "@/utils/schemaOptions";
import { AUTH_PROVIDERS, USER_STATUS } from "./users.enum";

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone_number: { type: String, default: "", trim: true },
    profile_picture: { type: String, default: "" },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    role: { type: String, default: ROLES.USER },
    is_verified: { type: Boolean, default: false },
    auth_provider: {
      type: String,
      enum: Object.values(AUTH_PROVIDERS),
      default: AUTH_PROVIDERS.EMAIL,
    },
    password: { type: String, default: "" },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
    },
    date_of_birth: { type: Date, default: null },
    gender: {
      type: String,
      enum: ["male", "female"],
      default: null,
    },
    last_login_at: { type: Date, default: null },
  },
  schemaOptions
);

export const UserModel = model<IUser>("User", userSchema);
