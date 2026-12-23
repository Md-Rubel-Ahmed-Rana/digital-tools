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
    await AuthService.register(req.body);

    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: `Your account has been created successfully`,
      data: null,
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
    const result = await AuthService.resetPassword(req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Your password has been reset successfully",
      data: result,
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
      message: "User has been logged in  successfully",
      data: user,
    });
  });

  changePassword = this.catchAsync(async (req: Request, res: Response) => {
    await AuthService.changePassword(req.user?.id, req.body);
    cookieManager.clearTokens(res);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Your password has been changed successfully",
      data: null,
    });
  });

  googleLogin = this.catchAsync(async (req: Request, res: Response) => {
    if (req?.user) {
      const { access_token, refresh_token } = await AuthService.googleLogin(
        req.user
      );
      cookieManager.setTokens(res, access_token, refresh_token);
      res.redirect(envConfig.google_auth.redirect_url);
    }
  });

  logout = this.catchAsync(async (req: Request, res: Response) => {
    cookieManager.clearTokens(res);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "User logged out successfully",
      data: null,
    });
  });
}

export const AuthController = new Controller();
