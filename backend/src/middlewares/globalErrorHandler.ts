/* eslint-disable @typescript-eslint/no-unused-vars */
import { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { ZodError, ZodIssue } from "zod";
import mongoose from "mongoose";
import ApiError from "./error";
import { HttpStatusCode } from "@/lib/httpStatus";
import multer from "multer";
import { IGenericErrorMessage } from "@/interfaces/common.interface";

type NormalizedError = {
  statusCode: number;
  message: string;
  errorMessages: IGenericErrorMessage[];
  code?: string;
  details?: Record<string, unknown>;
};

class ErrorHandler {
  public handleZodValidationError(error: ZodError): NormalizedError {
    const errors: IGenericErrorMessage[] = error.issues.map(
      (issue: ZodIssue) => {
        if (issue.code === "unrecognized_keys" && (issue as any).keys) {
          const keys = (issue as any).keys;
          return {
            path: issue?.path[issue.path.length - 1] || "body",
            message: `The field(s) ${keys.map((key: string) => `'${key}'`).join(", ")} are not allowed.`,
          };
        }

        if (
          issue.code === "custom" &&
          issue.message === "At least one field is required"
        ) {
          return {
            path: issue?.path[issue.path.length - 1] || "body",
            message: "Please provide at least one field to update.",
          };
        }

        return {
          path: issue?.path[issue.path.length - 1] || "body",
          message: issue?.message,
        };
      }
    );

    return {
      statusCode: HttpStatusCode.BAD_REQUEST,
      message: errors[0]?.message || "Validation Error",
      errorMessages: errors,
      code: "VALIDATION_ERROR",
    };
  }

  public handleApiError(error: ApiError): NormalizedError {
    return {
      statusCode: error?.statusCode || HttpStatusCode.INTERNAL_SERVER_ERROR,
      message: error.message || "Something went wrong",
      errorMessages: error?.message
        ? [
            {
              path: "",
              message: error.message,
            },
          ]
        : [],
      code: error?.code,
      details: error?.details,
    };
  }

  public handleGenericError(error: Error): NormalizedError {
    return {
      statusCode: HttpStatusCode.INTERNAL_SERVER_ERROR,
      message: error?.message || "Something went wrong",
      errorMessages: error?.message
        ? [
            {
              path: "",
              message: error.message,
            },
          ]
        : [],
    };
  }

  public handleCastError(error: mongoose.Error.CastError): NormalizedError {
    return {
      statusCode: HttpStatusCode.BAD_REQUEST,
      message: `Invalid MongoDB ObjectId`,
      errorMessages: [
        {
          path: error.path,
          message: "Invalid id!",
        },
      ],
      code: "INVALID_ID",
    };
  }

  public handleDuplicateKeyError(error: any): NormalizedError {
    const keyValue = error?.keyValue || {};
    const fields = Object.keys(keyValue);
    const field = fields[0] || "field";
    const friendlyMessage =
      field === "email"
        ? "An account with this email already exists."
        : field === "username"
          ? "This username is already taken."
          : `Duplicate value for ${field}.`;

    return {
      statusCode: HttpStatusCode.CONFLICT,
      message: friendlyMessage,
      errorMessages: [
        {
          path: field,
          message: friendlyMessage,
        },
      ],
      code: "DUPLICATE_KEY",
    };
  }

  public handleMongodbValidationError(
    error: mongoose.Error.ValidationError
  ): NormalizedError {
    const errors: IGenericErrorMessage[] = Object.values(error.errors).map(
      (el: mongoose.Error.ValidatorError | mongoose.Error.CastError) => {
        return {
          path: el?.path,
          message: el?.message,
        };
      }
    );
    return {
      statusCode: HttpStatusCode.BAD_REQUEST,
      message: errors[0]?.message || "Validation Error!",
      errorMessages: errors,
      code: "MONGOOSE_VALIDATION_ERROR",
    };
  }

  public handleMulterError(error: multer.MulterError): NormalizedError {
    if (error.code === "LIMIT_FILE_SIZE") {
      return {
        statusCode: HttpStatusCode.BAD_REQUEST,
        message:
          "Image exceeds 5MB size limit. Please upload a smaller file.",
        errorMessages: [
          {
            path: "file",
            message: "Image exceeds 5MB size limit.",
          },
        ],
      };
    }

    return {
      statusCode: HttpStatusCode.BAD_REQUEST,
      message: error.message || "File upload error.",
      errorMessages: [
        {
          path: "file",
          message: error.message,
        },
      ],
    };
  }

  public globalErrorHandler: ErrorRequestHandler = (
    error,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    let normalized: NormalizedError = {
      statusCode: HttpStatusCode.INTERNAL_SERVER_ERROR,
      message: "Something went wrong",
      errorMessages: [],
    };

    if (error instanceof ZodError) {
      normalized = this.handleZodValidationError(error);
    } else if (
      error instanceof ApiError ||
      error?.constructor?.name === "ApiError" ||
      (error?.statusCode && typeof error.statusCode === "number")
    ) {
      normalized = this.handleApiError(error as ApiError);
    } else if (error?.code === 11000) {
      normalized = this.handleDuplicateKeyError(error);
    } else if (error instanceof multer.MulterError) {
      normalized = this.handleMulterError(error);
    } else if (error instanceof mongoose.Error.CastError) {
      normalized = this.handleCastError(error);
    } else if (error instanceof mongoose.Error.ValidationError) {
      normalized = this.handleMongodbValidationError(error);
    } else if (error instanceof Error) {
      normalized = this.handleGenericError(error);
    }

    res.status(normalized.statusCode).json({
      statusCode: normalized.statusCode,
      success: false,
      message: normalized.message,
      errorMessages: normalized.errorMessages,
      ...(normalized.code
        ? {
            error: {
              code: normalized.code,
              ...(normalized.details ? { details: normalized.details } : {}),
            },
          }
        : {}),
      stack: process.env.NODE_ENV !== "production" ? error?.stack : undefined,
    });
  };
}

export default new ErrorHandler();
