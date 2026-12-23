import { ClientSession, Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { DebtDirection, INoteItem } from "./note-item/note-item.interface";
import { PaymentModel } from "./payment/payment.model";
import { PaymentStatus } from "./payment/payment.interface";
import { PaymentAllocationModel } from "./payment-allocation/payment-allocation.model";

export enum DebtItemStatus {
  UNPAID = "UNPAID",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
}

export type DirectionalSummary = {
  total_borrowed: number;
  total_repaid: number;
  remaining_payable: number;
  total_lent: number;
  total_received: number;
  remaining_receivable: number;
  net_position: number;
  borrowed_items_count: number;
  lent_items_count: number;
  open_borrowed_count: number;
  open_lent_count: number;
};

export function roundTaka(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function toCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100);
}

export function isValidTakaAmount(value: number): boolean {
  if (!Number.isFinite(value) || value <= 0) return false;
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}

export function assertValidObjectId(id: string, label = "ID"): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(HttpStatusCode.BAD_REQUEST, `Invalid ${label}`);
  }
  return new Types.ObjectId(id);
}

export function deriveItemBalance(totalAmount: number, paidAmount: number) {
  const cleanTotal = roundTaka(totalAmount);
  const cleanPaid = roundTaka(paidAmount);
  const safePaid = Math.max(0, Math.min(cleanTotal, cleanPaid));
  const remaining_amount = Math.max(0, roundTaka(cleanTotal - cleanPaid));
  const status =
    remaining_amount === 0
      ? DebtItemStatus.PAID
      : safePaid > 0
        ? DebtItemStatus.PARTIAL
        : DebtItemStatus.UNPAID;

  return {
    amount: cleanTotal,
    paid_amount: cleanPaid,
    remaining_amount,
    status,
  };
}

export function toObjectId(id: unknown): Types.ObjectId {
  if (id instanceof Types.ObjectId) return id;
  return new Types.ObjectId(String(id));
}

/**
 * Computes total POSTED allocation amount (in Taka) per debt item for a given user.
 * Only allocations whose parent payment has status === POSTED count toward balances.
 */
export async function getPostedPaidMapByItemIds(
  userId: Types.ObjectId,
  itemIds: Array<Types.ObjectId | unknown>,
  session?: ClientSession
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (itemIds.length === 0) return map;

  const objectItemIds = itemIds.map(toObjectId);
  const paymentCollection = PaymentModel.collection.name;

  const pipeline = [
    {
      $match: {
        user: userId,
        note_item: { $in: objectItemIds },
      },
    },
    {
      $lookup: {
        from: paymentCollection,
        localField: "payment",
        foreignField: "_id",
        as: "paymentDoc",
      },
    },
    { $unwind: "$paymentDoc" },
    {
      $match: {
        "paymentDoc.user": userId,
        "paymentDoc.status": PaymentStatus.POSTED,
      },
    },
    {
      $group: {
        _id: "$note_item",
        totalPaid: { $sum: "$amount" },
      },
    },
  ];

  const agg = PaymentAllocationModel.aggregate(pipeline);
  if (session) {
    agg.session(session);
  }
  const rows = await agg.exec();

  for (const row of rows) {
    map.set(String(row._id), roundTaka(Number(row.totalPaid) || 0));
  }

  return map;
}

export function buildDirectionalSummary(
  items: Array<Pick<INoteItem, "_id" | "direction" | "principal_amount">>,
  paidMap: Map<string, number>
): DirectionalSummary {
  let total_borrowed = 0;
  let total_repaid = 0;
  let total_lent = 0;
  let total_received = 0;
  let borrowed_items_count = 0;
  let lent_items_count = 0;
  let open_borrowed_count = 0;
  let open_lent_count = 0;

  for (const item of items) {
    const itemAmount = roundTaka(item.principal_amount);
    const paid = roundTaka(paidMap.get(String(item._id)) || 0);
    const remaining = Math.max(0, roundTaka(itemAmount - paid));

    if (item.direction === DebtDirection.BORROWED) {
      total_borrowed = roundTaka(total_borrowed + itemAmount);
      total_repaid = roundTaka(total_repaid + paid);
      borrowed_items_count += 1;
      if (remaining > 0) open_borrowed_count += 1;
    } else if (item.direction === DebtDirection.LENT) {
      total_lent = roundTaka(total_lent + itemAmount);
      total_received = roundTaka(total_received + paid);
      lent_items_count += 1;
      if (remaining > 0) open_lent_count += 1;
    }
  }

  const remaining_payable = Math.max(0, roundTaka(total_borrowed - total_repaid));
  const remaining_receivable = Math.max(
    0,
    roundTaka(total_lent - total_received)
  );
  const net_position = roundTaka(remaining_receivable - remaining_payable);

  return {
    total_borrowed,
    total_repaid,
    remaining_payable,
    total_lent,
    total_received,
    remaining_receivable,
    net_position,
    borrowed_items_count,
    lent_items_count,
    open_borrowed_count,
    open_lent_count,
  };
}
