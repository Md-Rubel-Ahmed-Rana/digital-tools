import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { paginationHelpers } from "@/helpers/paginationHelpers";
import { IPaginationOptions } from "@/interfaces/pagination.interfaces";
import { NoteModel } from "./notes.model";
import { INote, NoteStatus } from "./notes.interface";
import { NoteItemModel } from "../note-item/note-item.model";
import {
  assertValidObjectId,
  buildDirectionalSummary,
  getPostedPaidMapByItemIds,
} from "../hisably.helpers";

export type NoteListFilters = {
  status?: NoteStatus | "ALL";
  search?: string;
};

class Service {
  async createNote(
    userIdStr: string,
    payload: { title: string; description?: string | null; color?: string | null }
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const note = await NoteModel.create({
      user: userId,
      title: payload.title.trim(),
      description: payload.description ?? null,
      color: payload.color ?? null,
      status: NoteStatus.ACTIVE,
    });

    const summary = buildDirectionalSummary([], new Map());
    return {
      ...note.toJSON(),
      items_count: 0,
      summary,
    };
  }

  async listNotes(
    userIdStr: string,
    options: IPaginationOptions,
    filters: NoteListFilters
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const {
      page = 1,
      limit = 20,
      skip,
      sortBy = "created_at",
      sortOrder = "desc",
    } = paginationHelpers.calculatePagination(options);

    const allowedSortFields = new Set([
      "created_at",
      "updated_at",
      "title",
      "status",
    ]);
    const safeSortBy = allowedSortFields.has(sortBy) ? sortBy : "created_at";

    const query: Record<string, unknown> = { user: userId };

    if (
      filters.status &&
      filters.status !== "ALL" &&
      Object.values(NoteStatus).includes(filters.status as NoteStatus)
    ) {
      query.status = filters.status;
    }

    if (filters.search?.trim()) {
      const regex = new RegExp(filters.search.trim(), "i");
      query.$or = [{ title: regex }, { description: regex }];
    }

    const [notes, total] = await Promise.all([
      NoteModel.find(query)
        .sort({ [safeSortBy]: sortOrder === "asc" ? 1 : -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      NoteModel.countDocuments(query),
    ]);

    const noteIds = notes.map((n) => new Types.ObjectId(String(n._id)));
    const items =
      noteIds.length > 0
        ? await NoteItemModel.find({
            user: userId,
            note: { $in: noteIds },
          })
            .select("_id note direction principal_amount")
            .lean()
        : [];

    const itemIds = items.map((i) => i._id);
    const paidMap = await getPostedPaidMapByItemIds(userId, itemIds);

    const itemsByNote = new Map<string, typeof items>();
    for (const item of items) {
      const key = String(item.note);
      const list = itemsByNote.get(key) || [];
      list.push(item);
      itemsByNote.set(key, list);
    }

    const enriched = notes.map((note) => {
      const noteItems = itemsByNote.get(String(note._id)) || [];
      const summary = buildDirectionalSummary(noteItems as any, paidMap);
      return {
        ...note,
        id: String(note._id),
        items_count: noteItems.length,
        summary,
      };
    });

    return {
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
      data: enriched,
    };
  }

  async getNoteById(userIdStr: string, noteIdStr: string) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const noteId = assertValidObjectId(noteIdStr, "note id");

    const note = await NoteModel.findOne({ _id: noteId, user: userId }).lean();
    if (!note) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
    }

    const summary = await this.getNoteSummary(userIdStr, noteIdStr);
    return {
      ...note,
      id: String(note._id),
      items_count:
        summary.borrowed_items_count + summary.lent_items_count,
      summary,
    };
  }

  async getNoteSummary(userIdStr: string, noteIdStr: string) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const noteId = assertValidObjectId(noteIdStr, "note id");

    const noteExists = await NoteModel.exists({ _id: noteId, user: userId });
    if (!noteExists) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
    }

    const items = await NoteItemModel.find({
      user: userId,
      note: noteId,
    })
      .select("_id direction principal_amount")
      .lean();

    const itemIds = items.map((i) => i._id);
    const paidMap = await getPostedPaidMapByItemIds(userId, itemIds);

    return buildDirectionalSummary(items as any, paidMap);
  }

  async updateNote(
    userIdStr: string,
    noteIdStr: string,
    payload: Partial<Pick<INote, "title" | "description" | "color" | "status">>
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const noteId = assertValidObjectId(noteIdStr, "note id");

    const updateData: Record<string, unknown> = {};
    if (payload.title !== undefined) updateData.title = payload.title.trim();
    if (payload.description !== undefined)
      updateData.description = payload.description ?? null;
    if (payload.color !== undefined) updateData.color = payload.color ?? null;
    if (payload.status !== undefined) updateData.status = payload.status;

    const updated = await NoteModel.findOneAndUpdate(
      { _id: noteId, user: userId },
      updateData,
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
    }

    const summary = await this.getNoteSummary(userIdStr, noteIdStr);
    return {
      ...updated,
      id: String(updated._id),
      items_count:
        summary.borrowed_items_count + summary.lent_items_count,
      summary,
    };
  }

  async deleteNote(userIdStr: string, noteIdStr: string) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const noteId = assertValidObjectId(noteIdStr, "note id");

    const note = await NoteModel.findOne({ _id: noteId, user: userId });
    if (!note) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
    }

    const itemCount = await NoteItemModel.countDocuments({
      user: userId,
      note: noteId,
    });

    if (itemCount > 0) {
      throw new ApiError(
        HttpStatusCode.CONFLICT,
        "Cannot delete a note that has debt items. Archive it instead to preserve financial history.",
        "",
        "NOTE_HAS_ITEMS",
        { itemsCount: itemCount }
      );
    }

    await NoteModel.deleteOne({ _id: noteId, user: userId });
    return { id: noteIdStr };
  }
}

export const NotesService = new Service();
