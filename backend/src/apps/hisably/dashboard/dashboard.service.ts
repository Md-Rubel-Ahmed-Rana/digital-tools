import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { NoteModel } from "../notes/notes.model";
import { NoteStatus } from "../notes/notes.interface";
import { NoteItemModel } from "../note-item/note-item.model";
import { DebtDirection } from "../note-item/note-item.interface";
import { PaymentModel } from "../payment/payment.model";
import { PaymentStatus } from "../payment/payment.interface";
import { PaymentAllocationModel } from "../payment-allocation/payment-allocation.model";
import {
  assertValidObjectId,
  buildDirectionalSummary,
  deriveItemBalance,
  getPostedPaidMapByItemIds,
  roundTaka,
} from "../hisably.helpers";

export type DashboardFilters = {
  note_id?: string;
  start_date?: string;
  end_date?: string;
};

class Service {
  async getDashboardSummary(userIdStr: string, filters: DashboardFilters = {}) {
    const userId = assertValidObjectId(userIdStr, "user id");

    const itemQuery: Record<string, unknown> = { user: userId };

    if (filters.note_id) {
      const noteId = assertValidObjectId(filters.note_id, "note id");
      const noteExists = await NoteModel.exists({ _id: noteId, user: userId });
      if (!noteExists) {
        throw new ApiError(HttpStatusCode.NOT_FOUND, "Note not found");
      }
      itemQuery.note = noteId;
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
      itemQuery.borrowed_or_lent_at = dateFilter;
    }

    const [
      allNotes,
      items,
      postedPaymentsCount,
      voidedPaymentsCount,
      recentPaymentsRaw,
    ] = await Promise.all([
      NoteModel.find({ user: userId }).sort({ created_at: -1 }).lean(),
      NoteItemModel.find(itemQuery).sort({ borrowed_or_lent_at: -1 }).lean(),
      PaymentModel.countDocuments({
        user: userId,
        status: PaymentStatus.POSTED,
      }),
      PaymentModel.countDocuments({
        user: userId,
        status: PaymentStatus.VOIDED,
      }),
      PaymentModel.find({ user: userId })
        .sort({ paid_at: -1, _id: -1 })
        .limit(6)
        .lean(),
    ]);

    const itemIds = items.map((i) => i._id);
    const paidMap = await getPostedPaidMapByItemIds(userId, itemIds);
    const summary = buildDirectionalSummary(items as any, paidMap);

    const now = new Date();
    const noteMap = new Map(allNotes.map((n) => [String(n._id), n]));

    let overdueCount = 0;
    const upcomingDueItems: any[] = [];
    const personMap = new Map<
      string,
      {
        person_name: string;
        person_phone: string | null;
        borrowed_principal: number;
        borrowed_paid: number;
        borrowed_remaining: number;
        lent_principal: number;
        lent_received: number;
        lent_remaining: number;
      }
    >();

    const itemsByNote = new Map<string, typeof items>();

    for (const item of items) {
      const paid = paidMap.get(String(item._id)) || 0;
      const balance = deriveItemBalance(item.principal_amount, paid);

      // Note grouping
      const noteKey = String(item.note);
      const noteArr = itemsByNote.get(noteKey) || [];
      noteArr.push(item);
      itemsByNote.set(noteKey, noteArr);

      // Due tracking
      if (item.due_date && balance.remaining_amount > 0) {
        if (new Date(item.due_date) < now) {
          overdueCount += 1;
        }
        const noteDoc = noteMap.get(noteKey);
        upcomingDueItems.push({
          id: String(item._id),
          note: noteKey,
          note_title: noteDoc?.title || "Note",
          direction: item.direction,
          person_name: item.person_name,
          person_phone: item.person_phone ?? null,
          principal_amount: item.principal_amount,
          due_date: item.due_date,
          ...balance,
          is_overdue: new Date(item.due_date) < now,
        });
      }

      // Person breakdown (strictly separate borrowed & lent totals)
      const pKey = item.person_name.trim().toLowerCase();
      const current = personMap.get(pKey) || {
        person_name: item.person_name.trim(),
        person_phone: item.person_phone ?? null,
        borrowed_principal: 0,
        borrowed_paid: 0,
        borrowed_remaining: 0,
        lent_principal: 0,
        lent_received: 0,
        lent_remaining: 0,
      };

      if (!current.person_phone && item.person_phone) {
        current.person_phone = item.person_phone;
      }

      if (item.direction === DebtDirection.BORROWED) {
        current.borrowed_principal = roundTaka(
          current.borrowed_principal + item.principal_amount
        );
        current.borrowed_paid = roundTaka(current.borrowed_paid + paid);
        current.borrowed_remaining = roundTaka(
          current.borrowed_remaining + balance.remaining_amount
        );
      } else {
        current.lent_principal = roundTaka(
          current.lent_principal + item.principal_amount
        );
        current.lent_received = roundTaka(current.lent_received + paid);
        current.lent_remaining = roundTaka(
          current.lent_remaining + balance.remaining_amount
        );
      }

      personMap.set(pKey, current);
    }

    upcomingDueItems.sort(
      (a, b) =>
        new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    );

    const recentPaymentIds = recentPaymentsRaw.map(
      (p) => new Types.ObjectId(String(p._id))
    );
    const recentAllocations =
      recentPaymentIds.length > 0
        ? await PaymentAllocationModel.find({
            user: userId,
            payment: { $in: recentPaymentIds },
          })
            .populate({
              path: "note_item",
              select: "person_name direction",
            })
            .lean()
        : [];

    const allocsByPayment = new Map<string, any[]>();
    for (const alloc of recentAllocations) {
      const k = String(alloc.payment);
      const list = allocsByPayment.get(k) || [];
      const itemDoc = alloc.note_item as any;
      list.push({
        id: String(alloc._id),
        amount: alloc.amount,
        person_name: itemDoc?.person_name || "Unknown",
        direction: itemDoc?.direction || null,
      });
      allocsByPayment.set(k, list);
    }

    const recent_payments = recentPaymentsRaw.map((p) => ({
      ...p,
      id: String(p._id),
      allocations: allocsByPayment.get(String(p._id)) || [],
    }));

    const note_summaries = allNotes.map((note) => {
      const noteItems = itemsByNote.get(String(note._id)) || [];
      return {
        id: String(note._id),
        title: note.title,
        status: note.status,
        color: note.color ?? null,
        items_count: noteItems.length,
        summary: buildDirectionalSummary(noteItems as any, paidMap),
      };
    });

    const activeNotesCount = allNotes.filter(
      (n) => n.status === NoteStatus.ACTIVE
    ).length;
    const archivedNotesCount = allNotes.length - activeNotesCount;

    return {
      summary,
      counts: {
        active_notes: activeNotesCount,
        archived_notes: archivedNotesCount,
        posted_payments: postedPaymentsCount,
        voided_payments: voidedPaymentsCount,
        overdue_items: overdueCount,
      },
      recent_payments,
      upcoming_due_items: upcomingDueItems.slice(0, 6),
      person_breakdown: Array.from(personMap.values()).sort(
        (a, b) =>
          b.borrowed_remaining +
          b.lent_remaining -
          (a.borrowed_remaining + a.lent_remaining)
      ),
      note_summaries,
    };
  }
}

export const DashboardService = new Service();
