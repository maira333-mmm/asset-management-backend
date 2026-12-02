import { apiSlice } from '../../api/apiSlice';

export const returnsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Create return request (Employee)
    createReturn: builder.mutation({
      query: (data) => ({ url: '/returns', method: 'POST', body: data }),
      invalidatesTags: ['Returns'],
    }),

    // Get pending returns (role-based: Manager & RM)
    getPendingReturns: builder.query({
      query: () => '/returns/pending',
      providesTags: ['Returns'],
    }),

    // Get team returns & fines (Manager & RM)
    getTeamReturns: builder.query({
      query: () => '/returns/team',
      providesTags: ['Returns'],
    }),

    // Get my returns (Employee)
    getMyReturns: builder.query({
      query: () => '/returns/my-returns',
      providesTags: ['Returns'],
    }),

    // Update return status (Manager & RM)
    updateReturnStatus: builder.mutation({
      query: ({ id, data }) => ({
        url: `/returns/${id}/status`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Returns', 'Assets', 'Assignments'],
    }),

    // Pay fine
    payFine: builder.mutation({
      query: ({ id, data }) => ({
        url: `/returns/${id}/pay-fine`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Returns'],
    }),

    // Mark returns as read
    markReturnsAsRead: builder.mutation({
      query: () => ({ url: '/returns/mark-as-read', method: 'PUT' }),
      invalidatesTags: ['Returns'],
    }),
  }),
});

// 🌟 EXPORT BOTH NAMING CONVENTIONS (so purani aur nayi files dono kaam karein)
export const {
  // Standard names
  useCreateReturnMutation,
  useGetPendingReturnsQuery,
  useGetTeamReturnsQuery,
  useGetMyReturnsQuery,
  useUpdateReturnStatusMutation,
  usePayFineMutation,
  useMarkReturnsAsReadMutation,
} = returnsApi;

// 🌟 ALIASES — same hooks but with different names (backward compatibility)
export const {
  useCreateReturnMutation: useCreateReturnRequestMutation,
  useGetMyReturnsQuery: useGetMyReturnsQueryAlias,
  useUpdateReturnStatusMutation: useUpdateReturnRequestStatusMutation,
} = returnsApi;