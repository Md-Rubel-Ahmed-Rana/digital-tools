import { Request, Response } from "express";
import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import pickQueries from "@/shared/pickQueries";
import { paginationFields } from "@/constants/paginationFields";
import { NoteItemService } from "./note-item.service";
import { DebtDirection } from "./note-item.interface";
import { DebtItemStatus } from "../hisably.helpers";
import { NoteStatus } from "../notes/notes.interface";

class Controller extends BaseController {
  create = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NoteItemService.createItem(
      req.user?.id,
      req.params.noteId,
      req.body
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Debt item created successfully",
      data: result,
    });
  });

  listByNote = this.catchAsync(async (req: Request, res: Response) => {
    const options = pickQueries(req.query, paginationFields);
    const result = await NoteItemService.listItems(req.user?.id, options, {
      note_id: req.params.noteId,
      direction: req.query.direction as DebtDirection | undefined,
      status: req.query.status as DebtItemStatus | "OPEN" | undefined,
      search: req.query.search as string | undefined,
      start_date: req.query.start_date as string | undefined,
      end_date: req.query.end_date as string | undefined,
    });
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Debt items retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  });

  listAll = this.catchAsync(async (req: Request, res: Response) => {
    const options = pickQueries(req.query, paginationFields);
    const result = await NoteItemService.listItems(req.user?.id, options, {
      note_id: req.query.note_id as string | undefined,
      direction: req.query.direction as DebtDirection | undefined,
      status: req.query.status as DebtItemStatus | "OPEN" | undefined,
      note_status: req.query.note_status as NoteStatus | undefined,
      search: req.query.search as string | undefined,
      start_date: req.query.start_date as string | undefined,
      end_date: req.query.end_date as string | undefined,
    });
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Debt items retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  });

  getById = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NoteItemService.getItemById(
      req.user?.id,
      req.params.debtItemId
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Debt item retrieved successfully",
      data: result,
    });
  });

  update = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NoteItemService.updateItem(
      req.user?.id,
      req.params.debtItemId,
      req.body
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Debt item updated successfully",
      data: result,
    });
  });

  remove = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NoteItemService.deleteItem(
      req.user?.id,
      req.params.debtItemId
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Debt item deleted successfully",
      data: result,
    });
  });
}

export const NoteItemController = new Controller();
