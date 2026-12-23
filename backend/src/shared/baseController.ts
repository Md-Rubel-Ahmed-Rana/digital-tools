import { NextFunction, Request, RequestHandler, Response } from "express";

export type IPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
};

type IApiResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string | null;
  data?: T | null;
  meta?: IPaginationMeta;
};

class BaseController {
  public model;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(model: any = "") {
    this.model = model;
  }
  catchAsync =
    (fn: RequestHandler) =>
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        await fn(req, res, next);
      } catch (error) {
        next(error);
      }
    };

  sendResponse<T>(res: Response, data: IApiResponse<T>): void {
    const responseData: IApiResponse<T> = {
      statusCode: data.statusCode,
      success: data.success,
      message: data.message ?? null,
      data: data.data !== undefined ? data.data : null,
      ...(data.meta ? { meta: data.meta } : {}),
    };

    res.status(data.statusCode).json(responseData);
  }
}

export default BaseController;
