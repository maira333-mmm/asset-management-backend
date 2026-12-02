import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const historyApi = createApi({
  reducerPath: 'historyApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['History', 'Fines'],
  endpoints: (builder) => ({
    getHistory: builder.query({
      query: (params = {}) => ({
        url: '/requests/history',
        params,
      }),
      providesTags: ['History'],
    }),
    getFines: builder.query({
      query: () => '/fines',
      providesTags: ['Fines'],
    }),
    issueFine: builder.mutation({
      query: (finePayload) => ({
        url: '/fines',
        method: 'POST',
        body: finePayload,
      }),
      invalidatesTags: ['Fines', 'History'],
    }),
    markFineRead: builder.mutation({
      query: (fineId) => ({
        url: `/fines/${fineId}/read`,
        method: 'PUT',
      }),
      invalidatesTags: ['Fines'],
    }),
  }),
});

export const {
  useGetHistoryQuery,
  useGetFinesQuery,
  useIssueFineMutation,
  useMarkFineReadMutation,
} = historyApi;