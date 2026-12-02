import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from '../api/apiSlice';
import { historyApi } from '../features/history/historyApi';
import authReducer from '../features/auth/authSlice';

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    [historyApi.reducerPath]: historyApi.reducer,
    auth: authReducer,
  },
  middleware: (getDefault) =>
    getDefault().concat(apiSlice.middleware, historyApi.middleware),
});