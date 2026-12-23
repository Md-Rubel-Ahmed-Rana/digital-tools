import { baseApi } from "@/redux/baseApi";

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: ({
        payload,
      }: {
        payload: { credential: string; password: string };
      }) => ({
        url: `/auth/login`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["auth"],
    }),
    getLoggedInUser: builder.query({
      query: () => ({
        url: `/auth`,
      }),
      providesTags: ["auth"],
    }),
  }),
});

export const { useLoginMutation, useGetLoggedInUserQuery } = authApi;
