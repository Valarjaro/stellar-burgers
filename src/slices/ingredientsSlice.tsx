import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getIngredientsApi } from '@api';
import { TIngredient } from '@utils-types';

export const fetchIngredients = createAsyncThunk(
  'ingredients/getAll',
  getIngredientsApi
);

// тип состояния
type TIngredientsState = {
  items: TIngredient[]; // все ингредиенты
  buns: TIngredient[]; // булки
  mains: TIngredient[]; // начинки
  sauces: TIngredient[]; // соусы
  isLoading: boolean; // индикатор загрузки
  error: string | null; // сообщение об ошибке, если произошла
};

// начальное состояние. о умолчанию всё пустое, ошибок и загрузки нет
export const initialState: TIngredientsState = {
  items: [],
  buns: [],
  mains: [],
  sauces: [],
  isLoading: false,
  error: null
};

// слайс
export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {}, // все действия – асинхронные
  selectors: {
    bunsSelector: (state) => state.buns,
    mainsSelector: (state) => state.mains,
    saucesSelector: (state) => state.sauces,
    itemsSelector: (state) => state.items,
    isLoadingSelector: (state) => state.isLoading
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Ошибка';
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
        state.buns = action.payload.filter((item) => item.type === 'bun');
        state.mains = action.payload.filter((item) => item.type === 'main');
        state.sauces = action.payload.filter((item) => item.type === 'sauce');
      });
  }
});

export const ingredientsReducer = ingredientsSlice.reducer;
