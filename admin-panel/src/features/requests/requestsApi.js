import { apiSlice } from '../../api/apiSlice';

export const requestsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRequest: builder.mutation({
      query: (data) => ({ url: '/requests', method: 'POST', body: data }),
      invalidatesTags: ['Requests'],
    }),
    getMyRequests: builder.query({
      query: () => '/requests/my-requests',
      providesTags: ['Requests'],
    }),
    getPendingRequests: builder.query({
      query: () => '/requests/pending',
      providesTags: ['Requests'],
    }),
    getManagerRequestHistory: builder.query({
      query: () => '/requests/history',
      providesTags: ['Requests'],
    }),
    getTeamReturns: builder.query({
      query: () => '/returns/team',
      providesTags: ['Returns'],
    }),
    updateRequestStatus: builder.mutation({
      query: ({ id, data }) => ({
        url: `/requests/${id}/status`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Requests', 'Assets', 'Assignments'],
    }),
    confirmReceipt: builder.mutation({
      query: ({ id }) => ({
        url: `/requests/${id}/confirm-receipt`,
        method: 'PUT',
      }),
      invalidatesTags: ['Requests', 'Assets', 'Assignments'],
    }),
    getSidebarCounts: builder.query({
      query: () => '/requests/sidebar-counts',
      providesTags: ['Requests', 'Returns'],
      keepUnusedDataFor: 0,
    }),
    markRequestsAsRead: builder.mutation({
      query: () => ({ url: '/requests/mark-as-read', method: 'PUT' }),
      invalidatesTags: ['Requests'],
    }),
  }),
});

export const {
  useCreateRequestMutation,
  useGetMyRequestsQuery,
  useGetPendingRequestsQuery,
  useGetManagerRequestHistoryQuery,
  useGetTeamReturnsQuery,
  useUpdateRequestStatusMutation,
  useConfirmReceiptMutation,
  useGetSidebarCountsQuery,
  useMarkRequestsAsReadMutation,
} = requestsApi;

// Alias so existing imports like `useGetHistoryQuery` work
export const useGetHistoryQuery = useGetManagerRequestHistoryQuery;