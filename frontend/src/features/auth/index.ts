"use client";

import { baseApi } from "@/redux/baseApi";

export type AuthProviderType =
  | "google"
  | "facebook"
  | "github"
  | "email"
  | "apple"
  | "twitter"
  | "linkedin"
  | "instagram";

export interface AuthUser {
  _id: string;
  id?: string;
  name: string;
  username: string;
  email: string;
  phone_number?: string;
  profile_picture?: string;
  role: string;
  status: "active" | "inactive" | "banned";
  auth_provider?: AuthProviderType;
  has_password?: boolean;
  is_verified?: boolean;
  gender?: "male" | "female" | null;
  date_of_birth?: string | null;
  last_login_at?: string | null;
  created_at?: string;
}

export interface ApiEnvelope<T> {
  statusCode: number;
  success: boolean;
  message: string | null;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
  };
}

export interface LoginPayload {
  credential: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  username?: string;
  phone_number?: string;
  password: string;
}

export interface UpdateProfilePayload {
  name?: string;
  username?: string;
  phone_number?: string;
  profile_picture?: string;
  gender?: "male" | "female" | null;
  date_of_birth?: string | null;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export interface SetPasswordPayload {
  new_password: string;
}

const authApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    login: builder.mutation<ApiEnvelope<AuthUser>, LoginPayload>({
      query: (payload) => ({
        url: `/auth/login`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [
        "auth",
        "hisably-notes",
        "hisably-items",
        "hisably-payments",
        "hisably-dashboard",
      ],
    }),
    register: builder.mutation<ApiEnvelope<AuthUser>, RegisterPayload>({
      query: (payload) => ({
        url: `/auth/register`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [
        "auth",
        "hisably-notes",
        "hisably-items",
        "hisably-payments",
        "hisably-dashboard",
      ],
    }),
    logout: builder.mutation<ApiEnvelope<null>, void>({
      query: () => ({
        url: `/auth/logout`,
        method: "POST",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
    getLoggedInUser: builder.query<ApiEnvelope<AuthUser>, void>({
      query: () => ({
        url: `/auth/me`,
      }),
      providesTags: ["auth"],
    }),
    updateProfile: builder.mutation<
      ApiEnvelope<AuthUser>,
      UpdateProfilePayload
    >({
      query: (payload) => ({
        url: `/auth/me`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: ["auth"],
    }),
    uploadProfilePicture: builder.mutation<ApiEnvelope<AuthUser>, FormData>({
      query: (formData) => ({
        url: `/auth/me/profile-picture`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: ["auth"],
    }),
    setPassword: builder.mutation<ApiEnvelope<AuthUser>, SetPasswordPayload>({
      query: (payload) => ({
        url: `/auth/set-password`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["auth"],
    }),
    changePassword: builder.mutation<ApiEnvelope<null>, ChangePasswordPayload>({
      query: (payload) => ({
        url: `/auth/change-password`,
        method: "POST",
        body: payload,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(baseApi.util.resetApiState());
        } catch {
          // keep state on error
        }
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetLoggedInUserQuery,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
  useSetPasswordMutation,
  useChangePasswordMutation,
} = authApi;
