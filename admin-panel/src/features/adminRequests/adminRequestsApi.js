import { apiSlice } from '../../api/apiSlice';

export const adminRequestsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // RM sends request to Admin
    sendAdminRequest: builder.mutation({
      query: (data) => ({
        url: '/admin-requests',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['AdminRequests'],
    }),

    // Admin sees all pending requests
    getPendingAdminRequests: builder.query({
      query: () => '/admin-requests/pending',
      providesTags: ['AdminRequests'],
    }),

    // RM sees their own admin requests
    getMyAdminRequests: builder.query({
      query: () => '/admin-requests/my-requests',
      providesTags: ['AdminRequests'],
    }),

    // Admin approves/rejects
    updateAdminRequestStatus: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin-requests/${id}/status`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['AdminRequests', 'Assets', 'Assignments', 'Requests'],
    }),
  }),
});

export const {
  useSendAdminRequestMutation,
  useGetPendingAdminRequestsQuery,
  useGetMyAdminRequestsQuery,
  useUpdateAdminRequestStatusMutation,
} = adminRequestsApi;