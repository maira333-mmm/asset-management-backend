import { apiSlice } from '../../api/apiSlice';

export const assignmentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAvailableAssets: builder.query({
      query: () => '/assignments/available-assets',
      providesTags: ['Assets'],
    }),
    assignAsset: builder.mutation({
      query: (data) => ({ url: '/assignments/assign', method: 'POST', body: data }),
      invalidatesTags: ['Assets'],
    }),
    getMyAssets: builder.query({
      query: () => '/assignments/my-assets',
      providesTags: ['Assets'],
    }),
    getMyAssignments: builder.query({
      query: () => '/assignments/my-assignments',
      providesTags: ['Assets'],
    }),
    // 🌟 NAYA: Dropdown ke liye Team Members
    getMyTeam: builder.query({
      query: () => '/assignments/my-team',
      providesTags: ['Employees'],
    }),
  }),
});

export const { 
  useGetAvailableAssetsQuery, 
  useAssignAssetMutation,
  useGetMyAssetsQuery,
  useGetMyAssignmentsQuery,
  useGetMyTeamQuery // 🌟 Export kiya
} = assignmentsApi;