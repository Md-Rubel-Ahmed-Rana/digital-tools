import { BcryptInstance } from "@/lib/bcrypt";
import { IUser } from "../users/users.interface";
import { UserService } from "../users/users.service";
import {
  I2FALoginResponse,
  IChangePassword,
  IJWtPayload,
  ILoginCredentials,
  ILoginResponse,
  IResetPassword,
} from "@/interfaces/common.interface";
import { AUTH_PROVIDERS, USER_STATUS } from "../users/users.enum";
import ApiError from "@/middlewares/error";
import { Types } from "mongoose";
import { JwtInstance } from "@/lib/jwt";
import { HttpStatusCode } from "@/lib/httpStatus";
import { IRoles } from "@/constants/roles";

class Service {
  async register(data: Partial<IUser>): Promise<ILoginResponse> {
    if (!data.password) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Password is required");
    }
    const hashedPassword = await BcryptInstance.hash(data.password);

    const createdUser = await UserService.create({
      ...data,
      password: hashedPassword,
      auth_provider: AUTH_PROVIDERS.EMAIL,
    });

    await UserService.updateUserById(createdUser._id as Types.ObjectId, {
      last_login_at: new Date(),
    });

    return await this.generateLoginCredentials(createdUser._id as Types.ObjectId);
  }

  async login(
    data: ILoginCredentials
  ): Promise<ILoginResponse | I2FALoginResponse> {
    const user = await UserService.getUserByCredential(data.credential);
    if (!user || !user.password) {
      throw new ApiError(
        HttpStatusCode.UNAUTHORIZED,
        "Invalid email/username or password"
      );
    }

    if (user.status === USER_STATUS.INACTIVE) {
      throw new ApiError(
        HttpStatusCode.UNAUTHORIZED,
        "Your account is not activated yet. Please activate your account first."
      );
    }

    if (user.status === USER_STATUS.BANNED) {
      throw new ApiError(
        HttpStatusCode.FORBIDDEN,
        "Your account has been banned. Please contact support."
      );
    }

    const isPasswordMatched = await BcryptInstance.compare(
      data.password,
      user.password
    );

    if (!isPasswordMatched) {
      throw new ApiError(
        HttpStatusCode.UNAUTHORIZED,
        "Invalid email/username or password"
      );
    }

    await UserService.updateUserById(user._id as Types.ObjectId, {
      last_login_at: new Date(),
    });

    return await this.generateLoginCredentials(user._id as Types.ObjectId);
  }

  async getLoggedInUser(id: string) {
    const user = await UserService.getUserByIdWithoutPassword(id);

    if (user?.status === USER_STATUS.BANNED) {
      throw new ApiError(
        HttpStatusCode.FORBIDDEN,
        "Your account has been banned. Please contact support."
      );
    }
    return user;
  }

  async resetPassword(data: IResetPassword) {
    const user = await UserService.getUserByDynamicKeyValue(
      "email",
      data.email.trim().toLowerCase()
    );

    if (!user) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "User was not found");
    }

    const newPassword = await BcryptInstance.hash(data.password);

    await UserService.updateUserById(user._id, { password: newPassword });

    return this.generateLoginCredentials(user._id);
  }

  async changePassword(id: string, data: IChangePassword) {
    await UserService.changePassword(id, data);
  }

  async setPassword(id: string, newPassword: string) {
    return await UserService.setPassword(id, newPassword);
  }

  async forgetPassword(credential: string) {
    const user = await UserService.getUserByCredential(credential);

    if (!user) {
      // Generic response to avoid account enumeration
      return {
        dynamicMessage:
          "If an account matches that credential, password reset instructions have been sent.",
      };
    }

    return {
      dynamicMessage:
        "If an account matches that credential, password reset instructions have been sent.",
    };
  }

  async generateLoginCredentials(
    id: Types.ObjectId | string
  ): Promise<ILoginResponse> {
    const user: any = await UserService.getUserByIdWithoutPassword(id);

    const payload: IJWtPayload = {
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      role: user.role as IRoles,
    };
    const { access_token, refresh_token } =
      await JwtInstance.generateTokens(payload);

    return {
      user,
      access_token,
      refresh_token,
    };
  }

  async googleLogin(data: Partial<IUser>): Promise<ILoginResponse> {
    const normalizedEmail = data?.email?.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "Google account email is required"
      );
    }

    const isExist: any = await UserService.getUserByDynamicKeyValue(
      "email",
      normalizedEmail
    );

    if (isExist) {
      if (isExist.status === USER_STATUS.BANNED) {
        throw new ApiError(
          HttpStatusCode.FORBIDDEN,
          "Your account has been banned. Please contact support."
        );
      }

      await UserService.updateUserById(isExist._id, {
        last_login_at: new Date(),
        is_verified: true,
        ...(isExist.profile_picture
          ? {}
          : { profile_picture: data.profile_picture || "" }),
      });
      return await this.generateLoginCredentials(isExist._id);
    } else {
      const result: any = await UserService.create({
        ...data,
        email: normalizedEmail,
        auth_provider: AUTH_PROVIDERS.GOOGLE,
        is_verified: true,
      });
      await UserService.updateUserById(result._id, {
        last_login_at: new Date(),
      });
      return await this.generateLoginCredentials(result._id);
    }
  }
}

export const AuthService = new Service();
