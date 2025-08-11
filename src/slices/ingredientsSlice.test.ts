import { configureStore } from '@reduxjs/toolkit';

import { getIngredientsApi } from '@api';
import { TIngredient } from '@utils-types';

import {
  fetchIngredients,
  ingredientsReducer,
  initialState
} from './ingredientsSlice';

// мокирование API
jest.mock('@api', () => ({
  getIngredientsApi: jest.fn()
}));

// моковые данные
const testIngredients: TIngredient[] = [
  {
    _id: '643d69a5c3f7b9001cfa093c',
    name: 'Краторная булка N-200i',
    type: 'bun',
    proteins: 80,
    fat: 24,
    carbohydrates: 53,
    calories: 420,
    price: 1255,
    image: 'https://code.s3.yandex.net/react/code/bun-02.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png'
  },
  {
    _id: '643d69a5c3f7b9001cfa093e',
    name: 'Филе Люминесцентного тетраодонтимформа',
    type: 'main',
    proteins: 44,
    fat: 26,
    carbohydrates: 85,
    calories: 643,
    price: 988,
    image: 'https://code.s3.yandex.net/react/code/meat-03.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/meat-03-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/meat-03-large.png'
  },
  {
    _id: '643d69a5c3f7b9001cfa0942',
    name: 'Соус Spicy-X',
    type: 'sauce',
    proteins: 30,
    fat: 20,
    carbohydrates: 40,
    calories: 30,
    price: 90,
    image: 'https://code.s3.yandex.net/react/code/sauce-02.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/sauce-02-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/sauce-02-large.png'
  }
];

// тесты для ingredientsSlice

describe('Тесты для ingredientsSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('должен вернуть начальное состояние (initial state)', () => {
    expect(ingredientsReducer(undefined, { type: '' })).toEqual(initialState);
  });

  describe('Тест асинхронного экшена fetchIngredients', () => {
    it('должен успешно получить ингредиенты и отсортировать их (fulfilled)', async () => {
      (getIngredientsApi as jest.Mock).mockResolvedValue(testIngredients);
      const store = configureStore({
        reducer: { ingredients: ingredientsReducer }
      });

      await store.dispatch(fetchIngredients());

      const state = store.getState().ingredients;
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.items).toEqual(testIngredients);
      expect(state.buns).toEqual(
        testIngredients.filter((item) => item.type === 'bun')
      );
      expect(state.mains).toEqual(
        testIngredients.filter((item) => item.type === 'main')
      );
      expect(state.sauces).toEqual(
        testIngredients.filter((item) => item.type === 'sauce')
      );
    });

    it('должен обработать ошибку получения ингредиентов (rejected)', async () => {
      const error = new Error('Fetch ingredients error');
      (getIngredientsApi as jest.Mock).mockRejectedValue(error);
      const store = configureStore({
        reducer: { ingredients: ingredientsReducer }
      });

      await store.dispatch(fetchIngredients());

      const state = store.getState().ingredients;
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe(error.message);
      expect(state.items).toEqual([]);
      expect(state.buns).toEqual([]);
      expect(state.mains).toEqual([]);
      expect(state.sauces).toEqual([]);
    });
  });
});
