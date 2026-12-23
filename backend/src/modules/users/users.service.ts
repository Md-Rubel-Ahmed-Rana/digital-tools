import ApiError from "@/middlewares/error";
import { IUser, IUserFilters } from "./users.interface";
import { UserModel } from "./users.model";
import { HttpStatusCode } from "@/lib/httpStatus";
import { BcryptInstance } from "@/lib/bcrypt";
import { Types } from "mongoose";
import { IChangePassword } from "@/interfaces/common.interface";
import { emitter } from "@/events/eventEmitter";
import { IPaginationOptions } from "@/interfaces/pagination.interfaces";
import { paginationHelpers } from "@/helpers/paginationHelpers";
import { userSearchableFields } from "./users.constants";
import { AUTH_PROVIDERS, USER_STATUS } from "./users.enum";
import { UUIDService } from "@/lib/uuid";
import { ROLES } from "@/constants/roles";
import { envConfig } from "@/config/index";

function toSafeUser(userDoc: any) {
  if (!userDoc) return null;
  const plain =
    typeof userDoc.toJSON === "function" ? userDoc.toJSON() : { ...userDoc };
  const hasPassword = Boolean(
    typeof plain.password === "string" && plain.password.length > 0
  );
  delete plain.password;
  return {
    ...plain,
    id: String(plain._id || plain.id),
    has_password: hasPassword,
  };
}

class Service {
  async create(data: Partial<IUser>) {
    const normalizedEmail = data.email?.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Email is required");
    }

    const existingEmail = await UserModel.findOne({ email: normalizedEmail });
    if (existingEmail) {
      throw new ApiError(
        HttpStatusCode.CONFLICT,
        "An account with this email already exists. Please login to your account."
      );
    }

    let finalUsername = data.username?.trim().toLowerCase();
    if (finalUsername) {
      const existingUsername = await UserModel.findOne({
        username: finalUsername,
      });
      if (existingUsername) {
        throw new ApiError(
          HttpStatusCode.CONFLICT,
          "This username is already taken. Please choose another username."
        );
      }
    } else {
      finalUsername = await this.generateUniqueUsername(normalizedEmail);
    }

    const payload: Partial<IUser> = {
      name: data.name?.trim(),
      email: normalizedEmail,
      username: finalUsername,
      phone_number: data.phone_number?.trim() || "",
      profile_picture: data.profile_picture || "",
      password: data.password || "",
      role: ROLES.USER,
      status: USER_STATUS.ACTIVE,
      auth_provider: data.auth_provider || AUTH_PROVIDERS.EMAIL,
      is_verified: Boolean(data.is_verified),
      gender: data.gender ?? null,
      date_of_birth: data.date_of_birth ?? null,
    };

    const result = await UserModel.create(payload);

    emitter.emit("user.registered", result._id);

    return toSafeUser(result)!;
  }

  async getLoggedInUser(id: string) {
    const user = await UserModel.findById(id);

    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found!");
    }

    if (user?.status === USER_STATUS.BANNED) {
      throw new ApiError(
        HttpStatusCode.FORBIDDEN,
        "Your account has been banned. You can't access your account. Please contact support."
      );
    }

    return toSafeUser(user)!;
  }

  async updateMe(id: string, data: Partial<IUser>) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found!");
    }

    const updatePayload: Record<string, unknown> = {};

    if (data.name !== undefined) {
      updatePayload.name = data.name.trim();
    }

    if (data.username !== undefined) {
      const normalizedUsername = data.username.trim().toLowerCase();
      if (normalizedUsername !== user.username) {
        const existing = await UserModel.findOne({
          username: normalizedUsername,
          _id: { $ne: user._id },
        });
        if (existing) {
          throw new ApiError(
            HttpStatusCode.CONFLICT,
            "This username is already taken."
          );
        }
      }
      updatePayload.username = normalizedUsername;
    }

    if (data.phone_number !== undefined) {
      updatePayload.phone_number = data.phone_number.trim();
    }

    if (data.profile_picture !== undefined) {
      updatePayload.profile_picture = data.profile_picture;
    }

    if (data.gender !== undefined) {
      updatePayload.gender = data.gender;
    }

    if (data.date_of_birth !== undefined) {
      updatePayload.date_of_birth = data.date_of_birth
        ? new Date(data.date_of_birth)
        : null;
    }

    const updated = await UserModel.findByIdAndUpdate(user._id, updatePayload, {
      new: true,
      runValidators: true,
    });

    return toSafeUser(updated);
  }

  async getAllUsers(
    options: IPaginationOptions,
    filters: IUserFilters,
    search_query: string
  ) {
    const {
      limit = 10,
      page = 1,
      skip,
      sortBy = "created_at",
      sortOrder = "desc",
    } = paginationHelpers.calculatePagination(options);

    const { role, status } = filters;

    const andConditions: any = [];

    if (search_query) {
      andConditions.push({
        $or: userSearchableFields.map((field: string) => ({
          [field]: {
            $regex: search_query,
            $options: "i",
          },
        })),
      });
    }

    if (role) {
      andConditions.push({ role });
    }

    if (status) {
      andConditions.push({ status });
    }

    const whereConditions =
      andConditions.length > 0 ? { $and: andConditions } : {};

    const result = await UserModel.find(whereConditions)
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .skip(skip)
      .limit(limit)
      .select({ password: 0 });

    const total = await UserModel.countDocuments(whereConditions);

    return {
      meta: {
        page,
        limit,
        total,
      },
      data: result,
    };
  }

  async setPassword(id: string, newPassword: string) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found!");
    }

    if (user.password && user.password.length > 0) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "A password is already set for this account. Please use Change Password instead."
      );
    }

    const hashedPassword = await BcryptInstance.hash(newPassword);
    const updated = await UserModel.findByIdAndUpdate(
      user._id,
      { password: hashedPassword },
      { new: true }
    );

    return toSafeUser(updated);
  }

  async changePassword(id: string, data: IChangePassword) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found!");
    }

    if (!user.password) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "No password is set on this social account yet. Please use Set Password first."
      );
    }

    const isPasswordMatched = await BcryptInstance.compare(
      data.old_password,
      user.password
    );

    if (!isPasswordMatched) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "Your current password is incorrect."
      );
    }

    const isSamePassword = await BcryptInstance.compare(
      data.new_password,
      user.password
    );

    if (isSamePassword) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "New password must be different from your current password."
      );
    }

    const newPassword = await BcryptInstance.hash(data.new_password);
    await UserModel.findByIdAndUpdate(user._id, { password: newPassword });
  }

  async updateProfilePicture(id: string, profile_picture: string) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found!");
    }

    const result = await UserModel.findByIdAndUpdate(
      user._id,
      { profile_picture },
      { new: true }
    );

    if (
      user?.profile_picture &&
      envConfig.aws.file_load_base_url &&
      user.profile_picture.startsWith(envConfig.aws.file_load_base_url)
    ) {
      emitter.emit("s3.file.deleted", user.profile_picture);
    }

    return toSafeUser(result);
  }

  async getUserByIdWithPassword(id: string | Types.ObjectId) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found");
    }
    return user;
  }

  async getUserByIdWithoutPassword(id: string | Types.ObjectId) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found");
    }
    return toSafeUser(user)!;
  }

  async getUserByDynamicKeyValue(
    key: keyof IUser,
    value: string | number
  ): Promise<IUser | null> {
    return await UserModel.findOne({ [key]: value });
  }

  async getUserByCredential(credential: string) {
    const trimmed = credential.trim();
    const normalized = trimmed.toLowerCase();
    return await UserModel.findOne({
      $or: [
        { email: normalized },
        { username: normalized },
        { phone_number: trimmed },
      ],
    });
  }

  async getUserByEmailOrPhoneNumber(credential: string) {
    return this.getUserByCredential(credential);
  }

  async updateUserById(id: string | Types.ObjectId, data: Partial<IUser>) {
    const updated = await UserModel.findByIdAndUpdate(id, data, {
      new: true,
    });
    return toSafeUser(updated);
  }

  async deleteAccount(id: Types.ObjectId) {
    const user = await UserModel.findByIdAndDelete(id);
    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found");
    }
    return { id };
  }

  private async generateUniqueUsername(email: string): Promise<string> {
    const rawPrefix = email
      .split("@")[0]
      .replace(/[^a-zA-Z0-9_.-]/g, "")
      .toLowerCase();
    const prefix = rawPrefix.slice(0, 14) || "user";

    for (let attempt = 0; attempt < 5; attempt++) {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const uuidPart = UUIDService.generateFirstPart().slice(0, 4);
      const candidate = `${prefix}${randomNum}${uuidPart}`.toLowerCase();
      const exists = await UserModel.exists({ username: candidate });
      if (!exists) return candidate;
    }

    return `${prefix}_${Date.now()}`.toLowerCase();
  }
}

export const UserService = new Service();
