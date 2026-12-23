import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { paginationHelpers } from "@/helpers/paginationHelpers";
import { IPaginationOptions } from "@/interfaces/pagination.interfaces";
import { NoteModel } from "../notes/notes.model";
import { NoteStatus } from "../notes/notes.interface";
import { NoteItemModel } from "./note-item.model";
import { DebtDirection } from "./note-item.interface";
import { PaymentAllocationModel } from "../payment-allocation/payment-allocation.model";
import { PaymentModel } from "../payment/payment.model";
import { PaymentStatus } from "../payment/payment.interface";
import {
  DebtItemStatus,
  assertValidObjectId,
  deriveItemBalance,
  getPostedPaidMapByItemIds,
  roundTaka,
} from "../hisably.helpers";

export type DebtItemFilters = {
  note_id?: string;
  direction?: DebtDirection;
  status?: DebtItemStatus | "OPEN";
  note_status?: NoteStatus;
  search?: string;
  start_date?: string;
  end_date?: string;
};

class Service {
  async createItem(
    userIdStr: string,
    noteIdStr: string,
    payload: {
      direction: DebtDirection;
      person_name: string;
      person_phone?: string | null;
      amount?: number;
      principal_amount?: number;
      description?: string | null;
      borrowed_or_lent_at?: string;
      due_date?: string | null;
    }
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const noteId = assertValidObjectId(noteIdStr, "note id");

    const rawAmount = payload.amount ?? payload.principal_amount;
    if (rawAmount === undefined) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "Amount in Taka is required"
      );
    }
    const cleanAmount = roundTaka(rawAmount);

    const note = await NoteModel.findOne({ _id: noteId, user: userId });
    if (!note) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
    }

    if (note.status === NoteStatus.ARCHIVED) {
      throw new ApiError(
        HttpStatusCode.UNPROCESSABLE_ENTITY,
        "Cannot add debt items to an archived note. Restore the note first.",
        "",
        "NOTE_ARCHIVED"
      );
    }

    const item = await NoteItemModel.create({
      user: userId,
      note: noteId,
      direction: payload.direction,
      person_name: payload.person_name.trim(),
      person_phone: payload.person_phone?.trim() || null,
      principal_amount: cleanAmount,
      description: payload.description?.trim() || null,
      borrowed_or_lent_at: payload.borrowed_or_lent_at
        ? new Date(payload.borrowed_or_lent_at)
        : new Date(),
      due_date: payload.due_date ? new Date(payload.due_date) : null,
    });

    const balance = deriveItemBalance(item.principal_amount, 0);
    return {
      ...item.toJSON(),
      id: String(item._id),
      note_info: {
        id: String(note._id),
        title: note.title,
        status: note.status,
        color: note.color,
      },
      ...balance,
    };
  }

  async listItems(
    userIdStr: string,
    options: IPaginationOptions,
    filters: DebtItemFilters
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const {
      page = 1,
      limit = 20,
      skip,
      sortBy = "borrowed_or_lent_at",
      sortOrder = "desc",
    } = paginationHelpers.calculatePagination(options);

    const allowedSortFields = new Set([
      "borrowed_or_lent_at",
      "due_date",
      "principal_amount",
      "person_name",
      "created_at",
    ]);
    const safeSortBy = allowedSortFields.has(sortBy)
      ? sortBy
      : "borrowed_or_lent_at";

    const query: Record<string, unknown> = { user: userId };

    if (filters.note_id) {
      const noteId = assertValidObjectId(filters.note_id, "note id");
      const noteExists = await NoteModel.exists({ _id: noteId, user: userId });
      if (!noteExists) {
        throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
      }
      query.note = noteId;
    }

    if (
      filters.direction &&
      Object.values(DebtDirection).includes(filters.direction)
    ) {
      query.direction = filters.direction;
    }

    if (filters.note_status && Object.values(NoteStatus).includes(filters.note_status)) {
      const matchingNotes = await NoteModel.find({
        user: userId,
        status: filters.note_status,
      })
        .select("_id")
        .lean();
      query.note = query.note
        ? query.note
        : { $in: matchingNotes.map((n) => n._id) };
    }

    if (filters.search?.trim()) {
      const regex = new RegExp(filters.search.trim(), "i");
      query.$or = [{ person_name: regex }, { person_phone: regex }];
    }

    if (filters.start_date || filters.end_date) {
      const start = filters.start_date ? new Date(filters.start_date) : null;
      const end = filters.end_date ? new Date(filters.end_date) : null;

      if (start && Number.isNaN(start.getTime())) {
        throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid start_date");
      }
      if (end && Number.isNaN(end.getTime())) {
        throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid end_date");
      }
      if (start && end && start > end) {
        throw new ApiError(
          HttpStatusCode.BAD_REQUEST,
          "start_date cannot be after end_date"
        );
      }

      const dateFilter: Record<string, Date> = {};
      if (start) dateFilter.$gte = start;
      if (end) {
        // If only YYYY-MM-DD was passed, cover full end day
        if (/^\d{4}-\d{2}-\d{2}$/.test(filters.end_date!)) {
          end.setUTCHours(23, 59, 59, 999);
        }
        dateFilter.$lte = end;
      }
      query.borrowed_or_lent_at = dateFilter;
    }

    const allMatchingItems = await NoteItemModel.find(query)
      .sort({ [safeSortBy]: sortOrder === "asc" ? 1 : -1, _id: -1 })
      .populate({
        path: "note",
        select: "title status color",
      })
      .lean();

    const itemIds = allMatchingItems.map((i) => i._id);
    const paidMap = await getPostedPaidMapByItemIds(userId, itemIds);

    let enriched = allMatchingItems.map((item) => {
      const paid = paidMap.get(String(item._id)) || 0;
      const balance = deriveItemBalance(item.principal_amount, paid);
      const noteDoc = item.note as any;
      return {
        ...item,
        id: String(item._id),
        note: noteDoc?._id ? String(noteDoc._id) : String(item.note),
        note_info: noteDoc?._id
          ? {
              id: String(noteDoc._id),
              title: noteDoc.title,
              status: noteDoc.status,
              color: noteDoc.color ?? null,
            }
          : null,
        ...balance,
      };
    });

    if (filters.status) {
      if (filters.status === "OPEN") {
        enriched = enriched.filter((i) => i.remaining_amount > 0);
      } else if (
        Object.values(DebtItemStatus).includes(filters.status as DebtItemStatus)
      ) {
        enriched = enriched.filter((i) => i.status === filters.status);
      }
    }

    const total = enriched.length;
    const paginated = enriched.slice(skip, skip + limit);

    return {
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
      data: paginated,
    };
  }

  async getItemById(userIdStr: string, itemIdStr: string) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const itemId = assertValidObjectId(itemIdStr, "debt item id");

    const item = await NoteItemModel.findOne({ _id: itemId, user: userId })
      .populate({ path: "note", select: "title status color" })
      .lean();

    if (!item) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Debt item not found");
    }

    const paidMap = await getPostedPaidMapByItemIds(userId, [itemId]);
    const paid = paidMap.get(String(item._id)) || 0;
    const balance = deriveItemBalance(item.principal_amount, paid);

    const allocations = await PaymentAllocationModel.find({
      user: userId,
      note_item: itemId,
    })
      .populate({
        path: "payment",
        select:
          "direction amount method paid_at description reference_number status voided_at void_reason created_at",
      })
      .sort({ created_at: -1 })
      .lean();

    const noteDoc = item.note as any;

    return {
      ...item,
      id: String(item._id),
      note: noteDoc?._id ? String(noteDoc._id) : String(item.note),
      note_info: noteDoc?._id
        ? {
            id: String(noteDoc._id),
            title: noteDoc.title,
            status: noteDoc.status,
            color: noteDoc.color ?? null,
          }
        : null,
      ...balance,
      allocations: allocations.map((alloc) => ({
        ...alloc,
        id: String(alloc._id),
        payment: alloc.payment
          ? {
              ...(alloc.payment as any),
              id: String((alloc.payment as any)._id),
            }
          : null,
      })),
    };
  }

  async updateItem(
    userIdStr: string,
    itemIdStr: string,
    payload: {
      person_name?: string;
      person_phone?: string | null;
      amount?: number;
      principal_amount?: number;
      description?: string | null;
      borrowed_or_lent_at?: string;
      due_date?: string | null;
    }
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const itemId = assertValidObjectId(itemIdStr, "debt item id");

    const item = await NoteItemModel.findOne({ _id: itemId, user: userId });
    if (!item) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Debt item not found");
    }

    const paidMap = await getPostedPaidMapByItemIds(userId, [itemId]);
    const currentPaid = paidMap.get(String(item._id)) || 0;

    const nextAmountRaw = payload.amount ?? payload.principal_amount;
    const nextAmount =
      nextAmountRaw !== undefined ? roundTaka(nextAmountRaw) : undefined;

    if (nextAmount !== undefined && nextAmount !== item.principal_amount) {
      if (currentPaid > 0) {
        throw new ApiError(
          HttpStatusCode.CONFLICT,
          "Loan amount cannot be edited after posted payments exist.",
          "",
          "AMOUNT_LOCKED_AFTER_PAYMENT",
          {
            debtItemId: itemIdStr,
            paidAmount: currentPaid,
          }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    if (payload.person_name !== undefined)
      updateData.person_name = payload.person_name.trim();
    if (payload.person_phone !== undefined)
      updateData.person_phone = payload.person_phone?.trim() || null;
    if (nextAmount !== undefined) updateData.principal_amount = nextAmount;
    if (payload.description !== undefined)
      updateData.description = payload.description?.trim() || null;
    if (payload.borrowed_or_lent_at !== undefined)
      updateData.borrowed_or_lent_at = new Date(payload.borrowed_or_lent_at);
    if (payload.due_date !== undefined)
      updateData.due_date = payload.due_date ? new Date(payload.due_date) : null;

    const updated = await NoteItemModel.findOneAndUpdate(
      { _id: itemId, user: userId },
      updateData,
      { new: true, runValidators: true }
    )
      .populate({ path: "note", select: "title status color" })
      .lean();

    const balance = deriveItemBalance(updated!.principal_amount, currentPaid);
    const noteDoc = updated!.note as any;

    return {
      ...updated,
      id: String(updated!._id),
      note: noteDoc?._id ? String(noteDoc._id) : String(updated!.note),
      note_info: noteDoc?._id
        ? {
            id: String(noteDoc._id),
            title: noteDoc.title,
            status: noteDoc.status,
            color: noteDoc.color ?? null,
          }
        : null,
      ...balance,
    };
  }

  async deleteItem(userIdStr: string, itemIdStr: string) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const itemId = assertValidObjectId(itemIdStr, "debt item id");

    const item = await NoteItemModel.findOne({ _id: itemId, user: userId });
    if (!item) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Debt item not found");
    }

    const allocations = await PaymentAllocationModel.find({
      user: userId,
      note_item: itemId,
    })
      .select("payment")
      .lean();

    if (allocations.length > 0) {
      const paymentIds = allocations.map((a) => a.payment);
      const postedCount = await PaymentModel.countDocuments({
        _id: { $in: paymentIds },
        user: userId,
        status: PaymentStatus.POSTED,
      });

      if (postedCount > 0) {
        throw new ApiError(
          HttpStatusCode.CONFLICT,
          "Cannot delete a debt item that has posted payments. Void the payments or archive the note instead.",
          "",
          "ITEM_HAS_POSTED_PAYMENTS",
          { postedPaymentsCount: postedCount }
        );
      }
    }

    await NoteItemModel.deleteOne({ _id: itemId, user: userId });
    return { id: itemIdStr };
  }
}

export const NoteItemService = new Service();
