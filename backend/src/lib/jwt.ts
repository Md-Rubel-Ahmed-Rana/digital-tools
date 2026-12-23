import { NextFunction, Request, Response } from "express";
import jwt, {
  JsonWebTokenError,
  JwtPayload,
  TokenExpiredError,
} from "jsonwebtoken";
import { envConfig } from "../config";
import { IJWtPayload } from "@/interfaces/common.interface";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "./httpStatus";
import { cookieManager } from "@/shared/cookie";
import { IRoles } from "@/constants/roles";
import { IUser } from "@/modules/users/users.interface";
import { UserModel } from "@/modules/users/users.model";
import { USER_STATUS } from "@/modules/users/users.enum";

class JWT {
  private signToken = async (
    payload: Partial<IUser> | IJWtPayload,
    secret: string,
    expiresIn: string
  ): Promise<string> => {
    return jwt.sign(payload as object, secret, { expiresIn } as any);
  };

  private generateAccessToken = async (
    payload: Partial<IUser> | IJWtPayload
  ): Promise<string> => {
    return this.signToken(
      payload,
      envConfig.jwt.secret,
      envConfig.jwt.access_token_expires || "7d"
    );
  };

  private generateRefreshToken = async (
    payload: Partial<IUser> | IJWtPayload
  ): Promise<string> => {
    return this.signToken(
      payload,
      envConfig.jwt.secret,
      envConfig.jwt.refresh_token_expires || "30d"
    );
  };

  async generateTokens(
    payload: Partial<IUser> | IJWtPayload
  ): Promise<{ access_token: string; refresh_token: string }> {
    const access_token = await this.generateAccessToken(payload);
    const refresh_token = await this.generateRefreshToken(payload);
    return { access_token, refresh_token };
  }

  async generateEmailVerificationToken(payload: Partial<IUser>) {
    return await this.signToken(payload, envConfig.jwt.secret, "10m");
  }

  authenticate(allowedRoles?: IRoles[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
      const { access_token, refresh_token } = this.extractTokens(req);

      if (!access_token && !refresh_token) {
        return next(
          new ApiError(
            HttpStatusCode.UNAUTHORIZED,
            "Unauthenticated access. Please login to access resource(s)"
          )
        );
      }

      if (!access_token && refresh_token) {
        return this.handleExpiredAccessToken(
          refresh_token,
          req,
          res,
          next,
          allowedRoles
        );
      }

      try {
        const payload = jwt.verify(
          access_token!,
          envConfig.jwt.secret
        ) as unknown as IJWtPayload;

        if (!payload?.id) {
          return next(
            new ApiError(
              HttpStatusCode.UNAUTHORIZED,
              "Invalid authentication token"
            )
          );
        }

        if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
          if (!allowedRoles.includes(payload.role as IRoles)) {
            return next(
              new ApiError(HttpStatusCode.FORBIDDEN, "Forbidden: Access denied")
            );
          }
        }

        req.user = payload;
        return next();
      } catch (error: any) {
        if (error instanceof TokenExpiredError && refresh_token) {
          return this.handleExpiredAccessToken(
            refresh_token,
            req,
            res,
            next,
            allowedRoles
          );
        }

        if (error?.statusCode === HttpStatusCode.FORBIDDEN) {
          return next(
            new ApiError(HttpStatusCode.FORBIDDEN, "Forbidden: Access denied")
          );
        }

        cookieManager.clearTokens(res);
        return next(
          new ApiError(
            HttpStatusCode.UNAUTHORIZED,
            "Authentication failed. Please login again."
          )
        );
      }
    };
  }

  async verifyEmailVerificationToken(token: string) {
    if (!token) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "Verification token is required"
      );
    }

    try {
      const decoded = jwt.verify(token, envConfig.jwt.secret) as JwtPayload;
      return decoded;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new ApiError(
          HttpStatusCode.UNAUTHORIZED,
          "Your verification link has expired. Please request a new one."
        );
      }

      if (error instanceof JsonWebTokenError) {
        throw new ApiError(
          HttpStatusCode.UNAUTHORIZED,
          "Invalid or malformed verification token"
        );
      }

      throw new ApiError(
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        "Failed to verify email token"
      );
    }
  }

  private extractTokens(req: Request): {
    access_token: string | undefined;
    refresh_token: string | undefined;
  } {
    const access_token =
      req.cookies?.[envConfig.jwt.access_cookie_name] || undefined;
    const refresh_token =
      req.cookies?.[envConfig.jwt.refresh_cookie_name] || undefined;

    return { access_token, refresh_token };
  }

  private handleExpiredAccessToken = async (
    refresh_token: string,
    req: Request,
    res: Response,
    next: NextFunction,
    allowedRoles?: IRoles[]
  ) => {
    try {
      const decoded = jwt.verify(
        refresh_token,
        envConfig.jwt.secret
      ) as IJWtPayload;

      if (!decoded?.id) {
        cookieManager.clearTokens(res);
        return next(
          new ApiError(HttpStatusCode.UNAUTHORIZED, "Invalid refresh token")
        );
      }

      const user = await UserModel.findById(decoded.id).select({ password: 0 });
      if (!user) {
        cookieManager.clearTokens(res);
        return next(
          new ApiError(HttpStatusCode.UNAUTHORIZED, "User session invalid")
        );
      }

      if (user.status === USER_STATUS.BANNED) {
        cookieManager.clearTokens(res);
        return next(
          new ApiError(
            HttpStatusCode.FORBIDDEN,
            "Your account has been banned. Please contact support."
          )
        );
      }

      if (user.status === USER_STATUS.INACTIVE) {
        cookieManager.clearTokens(res);
        return next(
          new ApiError(
            HttpStatusCode.UNAUTHORIZED,
            "Your account is inactive."
          )
        );
      }

      const payload: IJWtPayload = {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role as IRoles,
      };

      if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
        if (!allowedRoles.includes(payload.role)) {
          return next(
            new ApiError(HttpStatusCode.FORBIDDEN, "Forbidden: Access denied")
          );
        }
      }

      const { access_token, refresh_token: new_refresh_token } =
        await this.generateTokens(payload);
      cookieManager.setTokens(res, access_token, new_refresh_token);
      req.user = payload;

      return next();
    } catch (error) {
      cookieManager.clearTokens(res);
      return next(
        new ApiError(
          HttpStatusCode.UNAUTHORIZED,
          "Session expired. Please login again."
        )
      );
    }
  };
}

export const JwtInstance = new JWT();
