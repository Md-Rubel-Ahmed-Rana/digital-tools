import BaseController from "@/shared/baseController";
import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { HttpStatusCode } from "@/lib/httpStatus";
import { cookieManager } from "@/shared/cookie";
import { envConfig } from "@/config/index";
import {
  I2FALoginResponse,
  ILoginResponse,
} from "@/interfaces/common.interface";

class Controller extends BaseController {
  register = this.catchAsync(async (req: Request, res: Response) => {
    const { access_token, refresh_token, user } = await AuthService.register(
      req.body
    );

    cookieManager.setTokens(res, access_token, refresh_token);

    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Your account has been created successfully",
      data: user,
    });
  });

  getLoggedInUser = this.catchAsync(async (req: Request, res: Response) => {
    const result = await AuthService.getLoggedInUser(req.user?.id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Authenticated user retrieved successfully",
      data: result,
    });
  });

  forgetPassword = this.catchAsync(async (req: Request, res: Response) => {
    const { dynamicMessage } = await AuthService.forgetPassword(
      req.body.credential
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: dynamicMessage,
      data: null,
    });
  });

  resetPassword = this.catchAsync(async (req: Request, res: Response) => {
    const { access_token, refresh_token, user } =
      await AuthService.resetPassword(req.body);
    cookieManager.setTokens(res, access_token, refresh_token);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Your password has been reset successfully",
      data: user,
    });
  });

  login = this.catchAsync(async (req: Request, res: Response) => {
    const data: any = await AuthService.login(req.body);

    if (data?.is2FAEnabled) {
      const { message, data: verifyData } = data as I2FALoginResponse;

      return this.sendResponse(res, {
        statusCode: HttpStatusCode.OK,
        success: true,
        message,
        data: verifyData,
      });
    }

    const { access_token, refresh_token, user } = data as ILoginResponse;
    cookieManager.setTokens(res, access_token, refresh_token);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "User has been logged in successfully",
      data: user,
    });
  });

  changePassword = this.catchAsync(async (req: Request, res: Response) => {
    await AuthService.changePassword(req.user?.id, req.body);
    cookieManager.clearTokens(res);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Your password has been changed successfully. Please sign in again.",
      data: null,
    });
  });

  setPassword = this.catchAsync(async (req: Request, res: Response) => {
    const result = await AuthService.setPassword(
      req.user?.id,
      req.body.new_password
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message:
        "Password set successfully. You can now sign in with your email/username or social login.",
      data: result,
    });
  });

  googleLogin = this.catchAsync(async (req: Request, res: Response) => {
    const clientBase = (
      envConfig.google_auth.redirect_url || "http://localhost:3000"
    ).replace(/\/+$/, "");

    if (!req?.user) {
      return res.redirect(`${clientBase}/auth/login?error=google_auth_failed`);
    }

    let redirectPath = "/hisably/dashboard";
    if (typeof req.query.state === "string" && req.query.state) {
      try {
        const parsed = JSON.parse(
          Buffer.from(req.query.state, "base64url").toString("utf8")
        );
        if (
          typeof parsed?.redirect === "string" &&
          parsed.redirect.startsWith("/") &&
          !parsed.redirect.startsWith("//")
        ) {
          redirectPath = parsed.redirect;
        }
      } catch {
        // fallback to default redirectPath
      }
    }

    const { access_token, refresh_token } = await AuthService.googleLogin(
      req.user
    );
    cookieManager.setTokens(res, access_token, refresh_token);
    return res.redirect(`${clientBase}${redirectPath}`);
  });

  logout = this.catchAsync(async (req: Request, res: Response) => {
    cookieManager.clearTokens(res);
    res.clearCookie("connect.sid", { path: "/" });
    if (typeof (req as any).session?.destroy === "function") {
      await new Promise<void>((resolve) => {
        (req as any).session.destroy(() => resolve());
      });
    }
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "User logged out successfully",
      data: null,
    });
  });
}

export const AuthController = new Controller();
