import { getFeedsApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { TOrdersData } from '@utils-types';

// 1. Расширяем тип состояния, добавляя флаги загрузки и ошибки
type TFeedState = TOrdersData & {
  isLoading: boolean;
  error: string | null;
};

// 2. Обновляем начальное состояние
export const initialState: TFeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null
};

export const getFeeds = createAsyncThunk('feed/getFeeds', getFeedsApi);

export const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  selectors: {
    ordersSelector: (state) => state.orders,
    totalSelector: (state) => state.total,
    totalTodaySelector: (state) => state.totalToday,
    isLoadingSelector: (state) => state.isLoading // Добавляем селектор для загрузки
  },
  extraReducers: (builder) => {
    builder
      // 3. Добавляем обработку начала запроса (pending)
      .addCase(getFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null; // Сбрасываем предыдущие ошибки
      })
      // 4. В fulfilled выключаем флаг загрузки
      .addCase(getFeeds.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      // 5. Добавляем обработку ошибки (rejected)
      .addCase(getFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Произошла ошибка';
      });
  }
});

export const feedReducer = feedSlice.reducer;
export const {
  ordersSelector,
  totalSelector,
  totalTodaySelector,
  isLoadingSelector
} = feedSlice.selectors;
