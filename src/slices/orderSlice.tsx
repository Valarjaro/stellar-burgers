import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getOrderByNumberApi, getOrdersApi, orderBurgerApi } from '@api';
import { TOrder } from '@utils-types';

type TOrderState = {
  data: TOrder[]; // массив всех заказов
  orderModal: TOrder | null; // данные для модалки после создания заказа
  orderRequest: boolean; // флаг загрузки именно при создании заказа
  isLoading: boolean; // общий флаг загрузки для получения данных
  selectedOrder: TOrder | null; // данные для страницы отдельного заказа
};

export const initialState: TOrderState = {
  data: [],
  orderModal: null,
  orderRequest: false,
  isLoading: false,
  selectedOrder: null
};

// тханки
// получение всех заказов
export const getOrders = createAsyncThunk('order/getAll', getOrdersApi);

// получение заказа по номеру
export const getOrderByNumber = createAsyncThunk(
  'orders/getByNumber',
  async (number: number) => {
    const response = await getOrderByNumberApi(number);
    return response.orders[0];
  }
);

// создание заказа
export const createOrder = createAsyncThunk(
  'order/create',
  async (ingredients: string[]) => {
    const response = await orderBurgerApi(ingredients);
    return response.order;
  }
);

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    resetOrderModal: (state) => {
      state.orderModal = null;
    }
  },
  selectors: {
    orderModalSelector: (state) => state.orderModal,
    orderRequestSelector: (state) => state.orderRequest,
    selectedOrderSelector: (state) => state.selectedOrder,
    dataSelector: (state) => state.data,
    isLoadingSelector: (state) => state.isLoading
  },
  extraReducers: (builder) => {
    builder.addCase(createOrder.pending, (state) => {
      state.orderRequest = true;
    });
    builder.addCase(createOrder.fulfilled, (state, action) => {
      state.data.push(action.payload);
      state.orderModal = action.payload;
      state.orderRequest = false;
    });
    builder.addCase(createOrder.rejected, (state) => {
      state.orderRequest = false;
    });
    builder.addCase(getOrders.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(getOrders.fulfilled, (state, action) => {
      state.data = action.payload;
      state.isLoading = false;
    });
    builder.addCase(getOrders.rejected, (state) => {
      state.isLoading = false;
    });
    builder
      .addCase(getOrderByNumber.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getOrderByNumber.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(getOrderByNumber.rejected, (state, action) => {
        state.isLoading = false;
      });
  }
});

export const { resetOrderModal } = orderSlice.actions;
export const orderReducer = orderSlice.reducer;
export const {
  orderModalSelector,
  orderRequestSelector,
  selectedOrderSelector,
  dataSelector,
  isLoadingSelector
} = orderSlice.selectors;
