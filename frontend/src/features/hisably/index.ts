"use client";

import { baseApi } from "@/redux/baseApi";
import type { ApiEnvelope } from "@/features/auth";

export type NoteStatus = "ACTIVE" | "ARCHIVED";
export type DebtDirection = "BORROWED" | "LENT";
export type DebtItemStatus = "UNPAID" | "PARTIAL" | "PAID";
export type PaymentDirection = "OUTGOING" | "INCOMING";
export type PaymentMethod =
  | "CASH"
  | "BANK_TRANSFER"
  | "MOBILE_BANKING"
  | "CARD"
  | "OTHER";
export type PaymentStatus = "POSTED" | "VOIDED";

export interface DirectionalSummary {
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
}

export interface HisablyNote {
  id: string;
  _id: string;
  title: string;
  description?: string | null;
  status: NoteStatus;
  color?: string | null;
  items_count: number;
  summary: DirectionalSummary;
  created_at?: string;
  updated_at?: string;
}

export interface HisablyNoteItem {
  id: string;
  _id: string;
  note: string;
  note_info?: {
    id: string;
    title: string;
    status: NoteStatus;
    color?: string | null;
  } | null;
  direction: DebtDirection;
  person_name: string;
  person_phone?: string | null;
  principal_amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: DebtItemStatus;
  description?: string | null;
  borrowed_or_lent_at: string;
  due_date?: string | null;
  created_at?: string;
  updated_at?: string;
  allocations?: Array<{
    id: string;
    amount: number;
    payment: {
      id: string;
      direction: PaymentDirection;
      amount: number;
      method: PaymentMethod;
      paid_at: string;
      description?: string | null;
      reference_number?: string | null;
      status: PaymentStatus;
      voided_at?: string | null;
      void_reason?: string | null;
    } | null;
  }>;
}

export interface HisablyPaymentAllocation {
  id: string;
  amount: number;
  note_item: {
    id: string;
    person_name: string;
    person_phone?: string | null;
    direction: DebtDirection;
    principal_amount: number;
    note: string;
    paid_amount?: number;
    remaining_amount?: number;
    status?: DebtItemStatus;
  } | null;
}

export interface HisablyPayment {
  id: string;
  _id: string;
  direction: PaymentDirection;
  amount: number;
  method: PaymentMethod;
  paid_at: string;
  description?: string | null;
  reference_number?: string | null;
  status: PaymentStatus;
  voided_at?: string | null;
  void_reason?: string | null;
  allocations: HisablyPaymentAllocation[];
  created_at?: string;
}

export interface HisablyDashboardData {
  summary: DirectionalSummary;
  counts: {
    active_notes: number;
    archived_notes: number;
    posted_payments: number;
    voided_payments: number;
    overdue_items: number;
  };
  recent_payments: Array<{
    id: string;
    direction: PaymentDirection;
    amount: number;
    method: PaymentMethod;
    paid_at: string;
    description?: string | null;
    status: PaymentStatus;
    allocations: Array<{
      id: string;
      amount: number;
      person_name: string;
      direction: DebtDirection | null;
    }>;
  }>;
  upcoming_due_items: Array<{
    id: string;
    note: string;
    note_title: string;
    direction: DebtDirection;
    person_name: string;
    person_phone?: string | null;
    principal_amount: number;
    paid_amount: number;
    remaining_amount: number;
    status: DebtItemStatus;
    due_date: string;
    is_overdue: boolean;
  }>;
  person_breakdown: Array<{
    person_name: string;
    person_phone: string | null;
    borrowed_principal: number;
    borrowed_paid: number;
    borrowed_remaining: number;
    lent_principal: number;
    lent_received: number;
    lent_remaining: number;
  }>;
  note_summaries: Array<{
    id: string;
    title: string;
    status: NoteStatus;
    color?: string | null;
    items_count: number;
    summary: DirectionalSummary;
  }>;
}

export interface ListNotesParams {
  status?: NoteStatus | "ALL";
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ListDebtItemsParams {
  note_id?: string;
  direction?: DebtDirection;
  status?: DebtItemStatus | "OPEN";
  note_status?: NoteStatus;
  search?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ListPaymentsParams {
  direction?: PaymentDirection;
  method?: PaymentMethod;
  status?: PaymentStatus;
  debt_item_id?: string;
  search?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface DashboardParams {
  note_id?: string;
  start_date?: string;
  end_date?: string;
}

function cleanParams(params?: Record<string, unknown>) {
  if (!params) return undefined;
  const cleaned: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "" && v !== "ALL") {
      cleaned[k] = v as string | number;
    }
  }
  return cleaned;
}

const hisablyApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    // Dashboard
    getHisablyDashboard: builder.query<
      ApiEnvelope<HisablyDashboardData>,
      DashboardParams | void
    >({
      query: (params) => ({
        url: `/hisably/dashboard/summary`,
        params: cleanParams(params as Record<string, unknown> | undefined),
      }),
      providesTags: ["hisably-dashboard"],
    }),

    // Notes
    listHisablyNotes: builder.query<
      ApiEnvelope<HisablyNote[]>,
      ListNotesParams | void
    >({
      query: (params) => ({
        url: `/hisably/notes`,
        params: cleanParams(params as Record<string, unknown> | undefined),
      }),
      providesTags: ["hisably-notes"],
    }),
    getHisablyNoteById: builder.query<ApiEnvelope<HisablyNote>, string>({
      query: (noteId) => ({
        url: `/hisably/notes/${noteId}`,
      }),
      providesTags: ["hisably-notes"],
    }),
    createHisablyNote: builder.mutation<
      ApiEnvelope<HisablyNote>,
      { title: string; description?: string | null; color?: string | null }
    >({
      query: (body) => ({
        url: `/hisably/notes`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["hisably-notes", "hisably-dashboard"],
    }),
    updateHisablyNote: builder.mutation<
      ApiEnvelope<HisablyNote>,
      {
        noteId: string;
        body: {
          title?: string;
          description?: string | null;
          color?: string | null;
          status?: NoteStatus;
        };
      }
    >({
      query: ({ noteId, body }) => ({
        url: `/hisably/notes/${noteId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["hisably-notes", "hisably-items", "hisably-dashboard"],
    }),
    deleteHisablyNote: builder.mutation<ApiEnvelope<{ id: string }>, string>({
      query: (noteId) => ({
        url: `/hisably/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["hisably-notes", "hisably-dashboard"],
    }),

    // Debt Items
    listHisablyDebtItems: builder.query<
      ApiEnvelope<HisablyNoteItem[]>,
      ListDebtItemsParams | void
    >({
      query: (params) => ({
        url: `/hisably/debt-items`,
        params: cleanParams(params as Record<string, unknown> | undefined),
      }),
      providesTags: ["hisably-items"],
    }),
    getHisablyDebtItemById: builder.query<ApiEnvelope<HisablyNoteItem>, string>(
      {
        query: (debtItemId) => ({
          url: `/hisably/debt-items/${debtItemId}`,
        }),
        providesTags: ["hisably-items"],
      }
    ),
    createHisablyDebtItem: builder.mutation<
      ApiEnvelope<HisablyNoteItem>,
      {
        noteId: string;
        body: {
          direction: DebtDirection;
          person_name: string;
          person_phone?: string | null;
          amount: number;
          description?: string | null;
          borrowed_or_lent_at?: string;
          due_date?: string | null;
        };
      }
    >({
      query: ({ noteId, body }) => ({
        url: `/hisably/notes/${noteId}/items`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["hisably-items", "hisably-notes", "hisably-dashboard"],
    }),
    updateHisablyDebtItem: builder.mutation<
      ApiEnvelope<HisablyNoteItem>,
      {
        debtItemId: string;
        body: {
          person_name?: string;
          person_phone?: string | null;
          amount?: number;
          description?: string | null;
          borrowed_or_lent_at?: string;
          due_date?: string | null;
        };
      }
    >({
      query: ({ debtItemId, body }) => ({
        url: `/hisably/debt-items/${debtItemId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["hisably-items", "hisably-notes", "hisably-dashboard"],
    }),
    deleteHisablyDebtItem: builder.mutation<ApiEnvelope<{ id: string }>, string>(
      {
        query: (debtItemId) => ({
          url: `/hisably/debt-items/${debtItemId}`,
          method: "DELETE",
        }),
        invalidatesTags: ["hisably-items", "hisably-notes", "hisably-dashboard"],
      }
    ),

    // Payments
    listHisablyPayments: builder.query<
      ApiEnvelope<HisablyPayment[]>,
      ListPaymentsParams | void
    >({
      query: (params) => ({
        url: `/hisably/payments`,
        params: cleanParams(params as Record<string, unknown> | undefined),
      }),
      providesTags: ["hisably-payments"],
    }),
    createHisablyPayment: builder.mutation<
      ApiEnvelope<HisablyPayment>,
      {
        direction: PaymentDirection;
        amount: number;
        method: PaymentMethod;
        paid_at?: string;
        description?: string | null;
        reference_number?: string | null;
        allocations: Array<{ debt_item_id: string; amount: number }>;
      }
    >({
      query: (body) => ({
        url: `/hisably/payments`,
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "hisably-payments",
        "hisably-items",
        "hisably-notes",
        "hisably-dashboard",
      ],
    }),
    voidHisablyPayment: builder.mutation<
      ApiEnvelope<HisablyPayment>,
      { paymentId: string; void_reason: string }
    >({
      query: ({ paymentId, void_reason }) => ({
        url: `/hisably/payments/${paymentId}/void`,
        method: "POST",
        body: { void_reason },
      }),
      invalidatesTags: [
        "hisably-payments",
        "hisably-items",
        "hisably-notes",
        "hisably-dashboard",
      ],
    }),
  }),
});

export const {
  useGetHisablyDashboardQuery,
  useListHisablyNotesQuery,
  useGetHisablyNoteByIdQuery,
  useCreateHisablyNoteMutation,
  useUpdateHisablyNoteMutation,
  useDeleteHisablyNoteMutation,
  useListHisablyDebtItemsQuery,
  useGetHisablyDebtItemByIdQuery,
  useCreateHisablyDebtItemMutation,
  useUpdateHisablyDebtItemMutation,
  useDeleteHisablyDebtItemMutation,
  useListHisablyPaymentsQuery,
  useCreateHisablyPaymentMutation,
  useVoidHisablyPaymentMutation,
} = hisablyApi;
