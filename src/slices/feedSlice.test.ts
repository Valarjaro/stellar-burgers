import { configureStore } from '@reduxjs/toolkit';

import { getFeedsApi } from '@api';
import { TOrdersData } from '@utils-types';

import { feedReducer, getFeeds, initialState } from './feedSlice';

// мокирование API
jest.mock('@api', () => ({
  getFeedsApi: jest.fn()
}));

// моковые данные
const testFeedsData: TOrdersData = {
  orders: [
    {
      _id: '683d31e6c2f30c001cb2919f',
      ingredients: ['id1', 'id2'],
      status: 'done',
      name: 'Тестовый бургер',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      number: 1
    }
  ],
  total: 100,
  totalToday: 10
};

// тесты для feedSlice
describe('Тесты для feedSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('должен вернуть начальное состояние (initial state)', () => {
    expect(feedReducer(undefined, { type: '' })).toEqual(initialState);
  });

  describe('Тест асинхронного экшена getFeeds', () => {
    it('должен успешно получить ленту заказов (fulfilled)', async () => {
      (getFeedsApi as jest.Mock).mockResolvedValue(testFeedsData);
      const store = configureStore({
        reducer: { feed: feedReducer }
      });

      await store.dispatch(getFeeds());

      const state = store.getState().feed;
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.orders).toEqual(testFeedsData.orders);
      expect(state.total).toEqual(testFeedsData.total);
      expect(state.totalToday).toEqual(testFeedsData.totalToday);
    });

    it('должен обработать ошибку получения ленты заказов (rejected)', async () => {
      const error = new Error('Get feeds error');
      (getFeedsApi as jest.Mock).mockRejectedValue(error);
      const store = configureStore({
        reducer: { feed: feedReducer }
      });

      await store.dispatch(getFeeds());

      const state = store.getState().feed;
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe(error.message);
      // проверка, что данные остались в начальном состоянии
      expect(state.orders).toEqual([]);
      expect(state.total).toBe(0);
      expect(state.totalToday).toBe(0);
    });
  });
});
