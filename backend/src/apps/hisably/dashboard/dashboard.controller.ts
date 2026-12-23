import { Request, Response } from "express";
import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import { DashboardService } from "./dashboard.service";

class Controller extends BaseController {
  getSummary = this.catchAsync(async (req: Request, res: Response) => {
    const result = await DashboardService.getDashboardSummary(req.user?.id, {
      note_id: req.query.note_id as string | undefined,
      start_date: req.query.start_date as string | undefined,
      end_date: req.query.end_date as string | undefined,
    });

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Dashboard summary retrieved successfully",
      data: result,
    });
  });
}

export const DashboardController = new Controller();
