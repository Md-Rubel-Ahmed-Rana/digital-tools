import { IRoles } from "@/constants/roles";
import { Document, Types } from "mongoose";
import { APPS, AUTH_PROVIDERS } from "./users.enum";

export type IUser = {
  id: Types.ObjectId | string;
  _id: Types.ObjectId | string;
  name: string;
  username: string; // auto generated from name
  phone_number?: string;
  profile_picture?: string;
  email: string;
  role: string;
  is_verified?: boolean;
  auth_provider: AUTH_PROVIDERS;
  app: APPS;
  password: string;
  status: IUserStatus;
  date_of_birth?: Date;
  gender?: "male" | "female";
  last_login_at?: Date;
} & Document;

type IUserStatus = "inactive" | "active" | "banned";

export type IUserFilters = {
  role: IRoles;
  status: "inactive" | "active";
};
