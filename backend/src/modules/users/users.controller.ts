import BaseController from "@/shared/baseController";
import { Request, Response } from "express";
import { UserService } from "./users.service";
import { HttpStatusCode } from "@/lib/httpStatus";
import { cookieManager } from "@/shared/cookie";
import pickQueries from "@/shared/pickQueries";
import { paginationFields } from "@/constants/paginationFields";
import { userFilterableFields } from "./users.constants";
import { IUserFilters } from "./users.interface";
import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { ROLES } from "@/constants/roles";

class Controller extends BaseController {
  getLoggedInUser = this.catchAsync(async (req: Request, res: Response) => {
    const user = await UserService.getLoggedInUser(req?.user?.id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Authenticated user retrieved successfully",
      data: user,
    });
  });

  updateMe = this.catchAsync(async (req: Request, res: Response) => {
    const result = await UserService.updateMe(req?.user?.id, req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Profile updated successfully",
      data: result,
    });
  });

  getAllUsers = this.catchAsync(async (req: Request, res: Response) => {
    const options = pickQueries(req.query, paginationFields);
    const filters = pickQueries(
      req.query,
      userFilterableFields
    ) as IUserFilters;
    const search_query = req.query.search_query as string;
    const user = await UserService.getAllUsers(options, filters, search_query);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Users retrieved successfully",
      data: user,
    });
  });

  changePassword = this.catchAsync(async (req: Request, res: Response) => {
    await UserService.changePassword(req?.user?.id, req.body);
    cookieManager.clearTokens(res);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Your password has been changed. Please login to your account",
      data: null,
    });
  });

  updateProfilePicture = this.catchAsync(
    async (req: Request, res: Response) => {
      const targetId =
        !req.params?.id || req.params.id === "me"
          ? req.user?.id
          : req.params.id;

      if (targetId !== req.user?.id && req.user?.role !== ROLES.ADMIN) {
        throw new ApiError(
          HttpStatusCode.FORBIDDEN,
          "You are not permitted to update another user's profile"
        );
      }
      const result = await UserService.updateProfilePicture(
        targetId,
        req.body.profile_picture
      );
      this.sendResponse(res, {
        statusCode: HttpStatusCode.OK,
        success: true,
        message: "Profile picture updated successfully",
        data: result,
      });
    }
  );

  updateUser = this.catchAsync(async (req: Request, res: Response) => {
    if (req.params.id !== req.user?.id && req.user?.role !== ROLES.ADMIN) {
      throw new ApiError(
        HttpStatusCode.FORBIDDEN,
        "You are not permitted to update another user"
      );
    }
    const result =
      req.user?.role === ROLES.ADMIN
        ? await UserService.updateUserById(req?.params?.id, req.body)
        : await UserService.updateMe(req?.user?.id, req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "User has been updated successfully",
      data: result,
    });
  });

  deleteAccount = this.catchAsync(async (req: Request, res: Response) => {
    const id = req?.params?.id as unknown as Types.ObjectId;
    const result = await UserService.deleteAccount(id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "User has been deleted successfully",
      data: result,
    });
  });
}

export const UserController = new Controller();
