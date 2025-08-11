import { configureStore } from '@reduxjs/toolkit';

import {
  getOrderByNumberApi,
  getOrdersApi,
  orderBurgerApi
} from '@api';
import { TOrder } from '@utils-types';

import {
  orderReducer,
  createOrder,
  getOrderByNumber,
  getOrders,
  initialState,
  resetOrderModal
} from './orderSlice';

// мокирование API

jest.mock('@api', () => ({
  getOrdersApi: jest.fn(),
  orderBurgerApi: jest.fn(),
  getOrderByNumberApi: jest.fn()
}));

// моковые данные

const testOrder: TOrder = {
  _id: '6880e4b14c8ab7001b25d740',
  ingredients: [
    '643d69a5c3f7b9001cfa093c',
    '643d69a5c3f7b9001cfa093e',
    '643d69a5c3f7b9001cfa0941',
    '643d69a5c3f7b9001cfa093f',
    '643d69a5c3f7b9001cfa0940',
    '643d69a5c3f7b9001cfa0947',
    '643d69a5c3f7b9001cfa0946',
    '643d69a5c3f7b9001cfa0943',
    '643d69a5c3f7b9001cfa0942',
    '643d69a5c3f7b9001cfa093c'
  ],
  status: 'done',
  name: 'Space фалленианский краторный люминесцентный бессмертный минеральный spicy био-марсианский метеоритный бургер',
  createdAt: '2025-07-23T13:33:37.520Z',
  updatedAt: '2025-07-23T13:33:38.283Z',
  number: 85013
};

const testOrders: TOrder[] = [testOrder];

// тесты для orderSlice

describe('Тесты для orderSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('должен вернуть начальное состояние (initial state)', () => {
    expect(orderReducer(undefined, { type: '' })).toEqual(initialState);
  });

  it('должен обработать сброс модального окна заказа (resetOrderModal)', () => {
    const currentState = { ...initialState, orderModal: testOrder };
    const newState = orderReducer(currentState, resetOrderModal());
    expect(newState.orderModal).toBeNull();
  });

  describe('Тест асинхронного экшена getOrders', () => {
    it('должен успешно получить список заказов (fulfilled)', async () => {
      (getOrdersApi as jest.Mock).mockResolvedValue(testOrders);
      const store = configureStore({ reducer: { order: orderReducer } });

      await store.dispatch(getOrders());

      const state = store.getState().order;
      expect(state.isLoading).toBe(false);
      expect(state.data).toEqual(testOrders);
    });

    it('должен обработать ошибку получения списка заказов (rejected)', async () => {
      (getOrdersApi as jest.Mock).mockRejectedValue(
        new Error('Get orders error')
      );
      const store = configureStore({ reducer: { order: orderReducer } });

      await store.dispatch(getOrders());

      const state = store.getState().order;
      expect(state.isLoading).toBe(false);
      expect(state.data).toEqual([]);
    });
  });

  describe('Тест асинхронного экшена createOrder', () => {
    const ingredientIds = ['id1', 'id2'];

    it('должен успешно создать заказ (fulfilled)', async () => {
      (orderBurgerApi as jest.Mock).mockResolvedValue({ order: testOrder });
      const store = configureStore({ reducer: { order: orderReducer } });

      await store.dispatch(createOrder(ingredientIds));

      const state = store.getState().order;
      expect(state.orderRequest).toBe(false);
      expect(state.orderModal).toEqual(testOrder);
      expect(state.data).toEqual([testOrder]);
    });

    it('должен обработать ошибку создания заказа (rejected)', async () => {
      (orderBurgerApi as jest.Mock).mockRejectedValue(
        new Error('Create order error')
      );
      const store = configureStore({ reducer: { order: orderReducer } });

      await store.dispatch(createOrder(ingredientIds));

      const state = store.getState().order;
      expect(state.orderRequest).toBe(false);
      expect(state.orderModal).toBeNull();
    });
  });

  describe('Тест асинхронного экшена getOrderByNumber', () => {
    it('должен успешно получить заказ по номеру (fulfilled)', async () => {
      (getOrderByNumberApi as jest.Mock).mockResolvedValue({
        orders: [testOrder],
        success: true
      });
      const store = configureStore({ reducer: { order: orderReducer } });

      await store.dispatch(getOrderByNumber(testOrder.number));

      const state = store.getState().order;
      expect(state.isLoading).toBe(false);
      expect(state.selectedOrder).toEqual(testOrder);
    });

    it('должен обработать ошибку получения заказа по номеру (rejected)', async () => {
      (getOrderByNumberApi as jest.Mock).mockRejectedValue(
        new Error('Get order by number error')
      );
      const store = configureStore({ reducer: { order: orderReducer } });

      await store.dispatch(getOrderByNumber(testOrder.number));

      const state = store.getState().order;
      expect(state.isLoading).toBe(false);
      expect(state.selectedOrder).toBeNull();
    });
  });
});
