import { Request, Response } from "express";
import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import pickQueries from "@/shared/pickQueries";
import { paginationFields } from "@/constants/paginationFields";
import { PaymentService } from "./payment.service";
import {
  PaymentDirection,
  PaymentMethod,
  PaymentStatus,
} from "./payment.interface";

class Controller extends BaseController {
  create = this.catchAsync(async (req: Request, res: Response) => {
    const result = await PaymentService.createPayment(req.user?.id, req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Payment created successfully",
      data: result,
    });
  });

  list = this.catchAsync(async (req: Request, res: Response) => {
    const options = pickQueries(req.query, paginationFields);
    const result = await PaymentService.listPayments(req.user?.id, options, {
      direction: req.query.direction as PaymentDirection | undefined,
      method: req.query.method as PaymentMethod | undefined,
      status: req.query.status as PaymentStatus | undefined,
      debt_item_id: req.query.debt_item_id as string | undefined,
      search: req.query.search as string | undefined,
      start_date: req.query.start_date as string | undefined,
      end_date: req.query.end_date as string | undefined,
    });
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Payments retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  });

  listByDebtItem = this.catchAsync(async (req: Request, res: Response) => {
    const options = pickQueries(req.query, paginationFields);
    const result = await PaymentService.listPayments(req.user?.id, options, {
      debt_item_id: req.params.debtItemId,
      status: req.query.status as PaymentStatus | undefined,
      start_date: req.query.start_date as string | undefined,
      end_date: req.query.end_date as string | undefined,
    });
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Debt item payment history retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  });

  getById = this.catchAsync(async (req: Request, res: Response) => {
    const result = await PaymentService.getPaymentById(
      req.user?.id,
      req.params.paymentId
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Payment retrieved successfully",
      data: result,
    });
  });

  voidPayment = this.catchAsync(async (req: Request, res: Response) => {
    const result = await PaymentService.voidPayment(
      req.user?.id,
      req.params.paymentId,
      req.body.void_reason
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Payment voided successfully",
      data: result,
    });
  });
}

export const PaymentController = new Controller();
