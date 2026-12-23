import { NextFunction, Request, Response } from "express";
import ApiError from "./error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { AWSFileUploader } from "@/modules/aws/uploader";
import { UserService } from "@/modules/users/users.service";
import { ROLES } from "@/constants/roles";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_PROFILE_PICTURE_BYTES = 5 * 1024 * 1024; // 5 MB

class Middleware {
  async uploadUserProfilePicture(
    req: Request,
    _res: Response,
    next: NextFunction
  ) {
    const file = req.file;

    if (!file) {
      return next(
        new ApiError(HttpStatusCode.BAD_REQUEST, "Profile picture file is required")
      );
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      return next(
        new ApiError(
          HttpStatusCode.BAD_REQUEST,
          "Only JPG, PNG, WebP, GIF, or AVIF image files are allowed"
        )
      );
    }

    if (file.size > MAX_PROFILE_PICTURE_BYTES) {
      return next(
        new ApiError(
          HttpStatusCode.BAD_REQUEST,
          "Profile picture exceeds 5MB size limit"
        )
      );
    }

    try {
      const profile_picture = await AWSFileUploader.uploadSingleFile(
        file,
        "user/profile-pictures"
      );

      req.body.profile_picture = profile_picture;
      return next();
    } catch (error: any) {
      return next(
        new ApiError(
          HttpStatusCode.INTERNAL_SERVER_ERROR,
          error?.message || "Error uploading profile picture"
        )
      );
    }
  }

  async uploadUserProfilePictureByAdmin(
    req: Request,
    _res: Response,
    next: NextFunction
  ) {
    if (!req.body?.name) {
      return next(
        new ApiError(HttpStatusCode.BAD_REQUEST, "User name is required")
      );
    }

    if (!req.body?.email) {
      return next(
        new ApiError(
          HttpStatusCode.BAD_REQUEST,
          "User email is required"
        )
      );
    }

    if (!req.body?.password) {
      return next(
        new ApiError(HttpStatusCode.BAD_REQUEST, "User password is required")
      );
    }

    if (!req.body?.role) {
      return next(
        new ApiError(
          HttpStatusCode.BAD_REQUEST,
          `User role is required. Available roles are: ${Object.values(ROLES)}`
        )
      );
    }

    const isExist = await UserService.getUserByDynamicKeyValue(
      "email",
      req.body?.email
    );

    if (isExist) {
      return next(new ApiError(HttpStatusCode.CONFLICT, "User already exist"));
    }

    const file = req.file;

    if (file) {
      try {
        const profile_picture = await AWSFileUploader.uploadSingleFile(
          file,
          "user/profile-pictures"
        );

        req.body.profile_picture = profile_picture;
        return next();
      } catch {
        return next(
          new ApiError(
            HttpStatusCode.INTERNAL_SERVER_ERROR,
            "Error uploading profile picture"
          )
        );
      }
    } else {
      return next();
    }
  }
}

export const UserMiddleware = new Middleware();
