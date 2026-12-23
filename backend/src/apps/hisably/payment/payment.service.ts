import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { paginationHelpers } from "@/helpers/paginationHelpers";
import { IPaginationOptions } from "@/interfaces/pagination.interfaces";
import { NoteModel } from "../notes/notes.model";
import { NoteStatus } from "../notes/notes.interface";
import { NoteItemModel } from "../note-item/note-item.model";
import { DebtDirection } from "../note-item/note-item.interface";
import { PaymentModel } from "./payment.model";
import {
  PaymentDirection,
  PaymentMethod,
  PaymentStatus,
} from "./payment.interface";
import { PaymentAllocationModel } from "../payment-allocation/payment-allocation.model";
import {
  assertValidObjectId,
  deriveItemBalance,
  getPostedPaidMapByItemIds,
  roundTaka,
  toCents,
} from "../hisably.helpers";

export type PaymentListFilters = {
  direction?: PaymentDirection;
  method?: PaymentMethod;
  status?: PaymentStatus;
  debt_item_id?: string;
  search?: string;
  start_date?: string;
  end_date?: string;
};

type CreatePaymentInput = {
  direction: PaymentDirection;
  amount: number;
  method: PaymentMethod;
  paid_at?: string;
  description?: string | null;
  reference_number?: string | null;
  allocations: Array<{ debt_item_id: string; amount: number }>;
};

class Service {
  async createPayment(userIdStr: string, payload: CreatePaymentInput) {
    const userId = assertValidObjectId(userIdStr, "user id");

    const cleanAmount = roundTaka(payload.amount);
    const cleanAllocations = payload.allocations.map((alloc) => ({
      debt_item_id: alloc.debt_item_id,
      amount: roundTaka(alloc.amount),
    }));

    const allocationSumCents = cleanAllocations.reduce(
      (sum, alloc) => sum + toCents(alloc.amount),
      0
    );
    const paymentAmountCents = toCents(cleanAmount);

    if (allocationSumCents !== paymentAmountCents) {
      throw new ApiError(
        HttpStatusCode.UNPROCESSABLE_ENTITY,
        "Sum of allocation amounts must equal the total payment amount.",
        "",
        "ALLOCATION_TOTAL_MISMATCH",
        {
          paymentAmount: cleanAmount,
          allocationSum: roundTaka(allocationSumCents / 100),
        }
      );
    }

    const itemIds: Types.ObjectId[] = [];
    const seenIds = new Set<string>();
    for (const alloc of cleanAllocations) {
      const objId = assertValidObjectId(alloc.debt_item_id, "debt item id");
      const key = String(objId);
      if (seenIds.has(key)) {
        throw new ApiError(
          HttpStatusCode.BAD_REQUEST,
          "Duplicate debt item in allocations. Combine amounts into one allocation per item.",
          "",
          "DUPLICATE_ALLOCATION_ITEM",
          { debtItemId: key }
        );
      }
      seenIds.add(key);
      itemIds.push(objId);
    }

    const requiredDebtDirection =
      payload.direction === PaymentDirection.OUTGOING
        ? DebtDirection.BORROWED
        : DebtDirection.LENT;

    const session = await PaymentModel.db.startSession();
    let createdPaymentId: Types.ObjectId | null = null;

    try {
      await session.withTransaction(async () => {
        const items = await NoteItemModel.find({
          _id: { $in: itemIds },
          user: userId,
        })
          .session(session)
          .lean();

        if (items.length !== itemIds.length) {
          throw new ApiError(
            HttpStatusCode.NOT_FOUND,
            "One or more target debt items were not found."
          );
        }

        const itemMap = new Map(items.map((i) => [String(i._id), i]));

        // Verify none of the parent notes are archived
        const noteIds = Array.from(
          new Set(items.map((i) => String(i.note)))
        ).map((id) => new Types.ObjectId(id));

        const notes = await NoteModel.find({
          _id: { $in: noteIds },
          user: userId,
        })
          .session(session)
          .lean();

        const archivedNote = notes.find(
          (n) => n.status === NoteStatus.ARCHIVED
        );
        if (archivedNote) {
          throw new ApiError(
            HttpStatusCode.UNPROCESSABLE_ENTITY,
            `Cannot record a payment for archived note "${archivedNote.title}". Restore the note first.`,
            "",
            "NOTE_ARCHIVED",
            { noteId: String(archivedNote._id) }
          );
        }

        // Verify direction compatibility
        for (const item of items) {
          if (item.direction !== requiredDebtDirection) {
            throw new ApiError(
              HttpStatusCode.UNPROCESSABLE_ENTITY,
              payload.direction === PaymentDirection.OUTGOING
                ? "Outgoing payments can only be allocated to BORROWED debt items."
                : "Incoming receipts can only be allocated to LENT debt items.",
              "",
              "DIRECTION_MISMATCH",
              {
                debtItemId: String(item._id),
                itemDirection: item.direction,
                paymentDirection: payload.direction,
              }
            );
          }
        }

        // Verify outstanding balance inside transaction
        const paidMap = await getPostedPaidMapByItemIds(
          userId,
          itemIds,
          session
        );

        for (const alloc of cleanAllocations) {
          const item = itemMap.get(String(new Types.ObjectId(alloc.debt_item_id)))!;
          const paid = paidMap.get(String(item._id)) || 0;
          const remaining = Math.max(0, roundTaka(item.principal_amount - paid));

          if (toCents(alloc.amount) > toCents(remaining)) {
            throw new ApiError(
              HttpStatusCode.CONFLICT,
              `Allocation exceeds outstanding balance for ${item.person_name}.`,
              "",
              "ALLOCATION_EXCEEDS_BALANCE",
              {
                debtItemId: String(item._id),
                remainingAmount: remaining,
                requestedAmount: alloc.amount,
              }
            );
          }
        }

        const [createdPayment] = await PaymentModel.create(
          [
            {
              user: userId,
              direction: payload.direction,
              amount: cleanAmount,
              method: payload.method || PaymentMethod.CASH,
              paid_at: payload.paid_at ? new Date(payload.paid_at) : new Date(),
              description: payload.description?.trim() || null,
              reference_number: payload.reference_number?.trim() || null,
              status: PaymentStatus.POSTED,
            },
          ],
          { session }
        );

        createdPaymentId = new Types.ObjectId(String(createdPayment._id));

        await PaymentAllocationModel.create(
          cleanAllocations.map((alloc) => ({
            user: userId,
            payment: createdPayment._id,
            note_item: new Types.ObjectId(alloc.debt_item_id),
            amount: alloc.amount,
          })),
          { session, ordered: true }
        );
      });
    } finally {
      await session.endSession();
    }

    return await this.getPaymentById(userIdStr, String(createdPaymentId));
  }

  async listPayments(
    userIdStr: string,
    options: IPaginationOptions,
    filters: PaymentListFilters
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const {
      page = 1,
      limit = 20,
      skip,
      sortBy = "paid_at",
      sortOrder = "desc",
    } = paginationHelpers.calculatePagination(options);

    const allowedSortFields = new Set(["paid_at", "amount", "created_at"]);
    const safeSortBy = allowedSortFields.has(sortBy) ? sortBy : "paid_at";

    const query: Record<string, unknown> = { user: userId };

    if (
      filters.direction &&
      Object.values(PaymentDirection).includes(filters.direction)
    ) {
      query.direction = filters.direction;
    }

    if (
      filters.method &&
      Object.values(PaymentMethod).includes(filters.method)
    ) {
      query.method = filters.method;
    }

    if (
      filters.status &&
      Object.values(PaymentStatus).includes(filters.status)
    ) {
      query.status = filters.status;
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
        if (/^\d{4}-\d{2}-\d{2}$/.test(filters.end_date!)) {
          end.setUTCHours(23, 59, 59, 999);
        }
        dateFilter.$lte = end;
      }
      query.paid_at = dateFilter;
    }

    let restrictedPaymentIds: Types.ObjectId[] | null = null;

    if (filters.debt_item_id) {
      const debtItemId = assertValidObjectId(
        filters.debt_item_id,
        "debt item id"
      );
      const itemExists = await NoteItemModel.exists({
        _id: debtItemId,
        user: userId,
      });
      if (!itemExists) {
        throw new ApiError(HttpStatusCode.NOT_FOUND, "Debt item not found");
      }
      const allocs = await PaymentAllocationModel.find({
        user: userId,
        note_item: debtItemId,
      })
        .select("payment")
        .lean();
      restrictedPaymentIds = allocs.map(
        (a) => new Types.ObjectId(String(a.payment))
      );
    }

    if (filters.search?.trim()) {
      const regex = new RegExp(filters.search.trim(), "i");
      const matchingItems = await NoteItemModel.find({
        user: userId,
        $or: [{ person_name: regex }, { person_phone: regex }],
      })
        .select("_id")
        .lean();

      let paymentIdsFromPerson: Types.ObjectId[] = [];
      if (matchingItems.length > 0) {
        const allocs = await PaymentAllocationModel.find({
          user: userId,
          note_item: { $in: matchingItems.map((i) => i._id) },
        })
          .select("payment")
          .lean();
        paymentIdsFromPerson = allocs.map(
          (a) => new Types.ObjectId(String(a.payment))
        );
      }

      query.$or = [
        { description: regex },
        { reference_number: regex },
        ...(paymentIdsFromPerson.length > 0
          ? [{ _id: { $in: paymentIdsFromPerson } }]
          : []),
      ];
    }

    if (restrictedPaymentIds !== null) {
      query._id = { $in: restrictedPaymentIds };
    }

    const [payments, total] = await Promise.all([
      PaymentModel.find(query)
        .sort({ [safeSortBy]: sortOrder === "asc" ? 1 : -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      PaymentModel.countDocuments(query),
    ]);

    const paymentIds = payments.map((p) => new Types.ObjectId(String(p._id)));
    const allocations =
      paymentIds.length > 0
        ? await PaymentAllocationModel.find({
            user: userId,
            payment: { $in: paymentIds },
          })
            .populate({
              path: "note_item",
              select: "person_name person_phone direction principal_amount note",
            })
            .lean()
        : [];

    const allocsByPayment = new Map<string, any[]>();
    for (const alloc of allocations) {
      const key = String(alloc.payment);
      const list = allocsByPayment.get(key) || [];
      const itemDoc = alloc.note_item as any;
      list.push({
        ...alloc,
        id: String(alloc._id),
        note_item: itemDoc?._id
          ? {
              ...itemDoc,
              id: String(itemDoc._id),
              note: String(itemDoc.note),
            }
          : null,
      });
      allocsByPayment.set(key, list);
    }

    const enriched = payments.map((p) => ({
      ...p,
      id: String(p._id),
      allocations: allocsByPayment.get(String(p._id)) || [],
    }));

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

  async getPaymentById(userIdStr: string, paymentIdStr: string) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const paymentId = assertValidObjectId(paymentIdStr, "payment id");

    const payment = await PaymentModel.findOne({
      _id: paymentId,
      user: userId,
    }).lean();

    if (!payment) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Payment not found");
    }

    const allocations = await PaymentAllocationModel.find({
      user: userId,
      payment: paymentId,
    })
      .populate({
        path: "note_item",
        select: "person_name person_phone direction principal_amount note",
      })
      .lean();

    const itemIds = allocations
      .map((a) => (a.note_item as any)?._id)
      .filter(Boolean) as Types.ObjectId[];
    const paidMap = await getPostedPaidMapByItemIds(userId, itemIds);

    return {
      ...payment,
      id: String(payment._id),
      allocations: allocations.map((alloc) => {
        const itemDoc = alloc.note_item as any;
        const paid = itemDoc?._id ? paidMap.get(String(itemDoc._id)) || 0 : 0;
        return {
          ...alloc,
          id: String(alloc._id),
          note_item: itemDoc?._id
            ? {
                ...itemDoc,
                id: String(itemDoc._id),
                note: String(itemDoc.note),
                ...deriveItemBalance(itemDoc.principal_amount, paid),
              }
            : null,
        };
      }),
    };
  }

  async voidPayment(
    userIdStr: string,
    paymentIdStr: string,
    voidReason: string
  ) {
    const userId = assertValidObjectId(userIdStr, "user id");
    const paymentId = assertValidObjectId(paymentIdStr, "payment id");

    const session = await PaymentModel.db.startSession();
    try {
      await session.withTransaction(async () => {
        const payment = await PaymentModel.findOne({
          _id: paymentId,
          user: userId,
        }).session(session);

        if (!payment) {
          throw new ApiError(HttpStatusCode.NOT_FOUND, "Payment not found");
        }

        if (payment.status === PaymentStatus.VOIDED) {
          throw new ApiError(
            HttpStatusCode.CONFLICT,
            "Payment is already voided.",
            "",
            "ALREADY_VOIDED"
          );
        }

        payment.status = PaymentStatus.VOIDED;
        payment.voided_at = new Date();
        payment.void_reason = voidReason.trim();
        await payment.save({ session });
      });
    } finally {
      await session.endSession();
    }

    return await this.getPaymentById(userIdStr, paymentIdStr);
  }
}

export const PaymentService = new Service();
