import { Request, Response } from "express";
import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import pickQueries from "@/shared/pickQueries";
import { paginationFields } from "@/constants/paginationFields";
import { NotesService } from "./notes.service";
import { NoteStatus } from "./notes.interface";

class Controller extends BaseController {
  create = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NotesService.createNote(req.user?.id, req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Note created successfully",
      data: result,
    });
  });

  list = this.catchAsync(async (req: Request, res: Response) => {
    const options = pickQueries(req.query, paginationFields);
    const filters = {
      status: req.query.status as NoteStatus | "ALL" | undefined,
      search: req.query.search as string | undefined,
    };

    const result = await NotesService.listNotes(req.user?.id, options, filters);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Notes retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  });

  getById = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NotesService.getNoteById(
      req.user?.id,
      req.params.noteId
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Note retrieved successfully",
      data: result,
    });
  });

  getSummary = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NotesService.getNoteSummary(
      req.user?.id,
      req.params.noteId
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Note summary retrieved successfully",
      data: result,
    });
  });

  update = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NotesService.updateNote(
      req.user?.id,
      req.params.noteId,
      req.body
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Note updated successfully",
      data: result,
    });
  });

  remove = this.catchAsync(async (req: Request, res: Response) => {
    const result = await NotesService.deleteNote(
      req.user?.id,
      req.params.noteId
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Note deleted successfully",
      data: result,
    });
  });
}

export const NotesController = new Controller();
