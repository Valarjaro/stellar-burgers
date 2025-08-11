import { configureStore } from '@reduxjs/toolkit';

import {
  getUserApi,
  loginUserApi,
  logoutApi,
  registerUserApi,
  updateUserApi,
  type TRegisterData,
  type TLoginData
} from '@api';
import { TUser } from '@utils-types';

import {
  userReducer,
  getUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUser,
  initialState
} from './userSlice';
import { setCookie, deleteCookie } from '../utils/cookie';


// мокирование API и утилит

jest.mock('@api', () => ({
  getUserApi: jest.fn(),
  loginUserApi: jest.fn(),
  registerUserApi: jest.fn(),
  updateUserApi: jest.fn(),
  logoutApi: jest.fn()
}));

jest.mock('../utils/cookie', () => ({
  setCookie: jest.fn(),
  deleteCookie: jest.fn()
}));

// моковые данные

const testUser: TUser = {
  email: 'test@yandex.ru',
  name: 'name'
};

const testRegisterPayload: TRegisterData = {
  email: 'test@yandex.ru',
  name: 'name',
  password: 'password123'
};

const testLoginPayload: TLoginData = {
  email: 'test@yandex.ru',
  password: 'password123'
};

const testAuthResponse = {
  user: testUser,
  accessToken: 'mockAccessToken',
  refreshToken: 'mockRefreshToken'
};

// тесты для userSlice

describe('Тесты для userSlice', () => {
  const localStorageMock = {
    setItem: jest.spyOn(window.localStorage.__proto__, 'setItem'),
    removeItem: jest.spyOn(window.localStorage.__proto__, 'removeItem')
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // очистка localStorage перед каждым тестом
    localStorage.clear();
  });

  it('должен вернуть начальное состояние (initial state)', () => {
    expect(userReducer(undefined, { type: '' })).toEqual(initialState);
  });

  describe('Тест асинхронного экшена registerUser', () => {
    it('должен успешно зарегистрировать пользователя (fulfilled)', async () => {
      (registerUserApi as jest.Mock).mockResolvedValue(testAuthResponse);
      const store = configureStore({ reducer: { user: userReducer } });

      await store.dispatch(registerUser(testRegisterPayload));

      const state = store.getState().user;
      expect(state.data).toEqual(testUser);
      expect(state.isAuthenticated).toBe(true);
      expect(setCookie).toHaveBeenCalledWith(
        'accessToken',
        testAuthResponse.accessToken
      );
      // Теперь эта проверка будет работать корректно
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'refreshToken',
        testAuthResponse.refreshToken
      );
    });

    it('должен обработать ошибку регистрации (rejected)', async () => {
      (registerUserApi as jest.Mock).mockRejectedValue(
        new Error('Register error')
      );
      const store = configureStore({ reducer: { user: userReducer } });

      await store.dispatch(registerUser(testRegisterPayload));

      const state = store.getState().user;
      expect(state.data).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('Тест асинхронного экшена loginUser', () => {
    it('должен успешно авторизовать пользователя (fulfilled)', async () => {
      (loginUserApi as jest.Mock).mockResolvedValue(testAuthResponse);
      const store = configureStore({ reducer: { user: userReducer } });

      await store.dispatch(loginUser(testLoginPayload));

      const state = store.getState().user;
      expect(state.data).toEqual(testUser);
      expect(state.isAuthenticated).toBe(true);
      expect(setCookie).toHaveBeenCalledWith(
        'accessToken',
        testAuthResponse.accessToken
      );
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'refreshToken',
        testAuthResponse.refreshToken
      );
    });

    it('должен обработать ошибку авторизации (rejected)', async () => {
      (loginUserApi as jest.Mock).mockRejectedValue(new Error('Login error'));
      const store = configureStore({ reducer: { user: userReducer } });

      await store.dispatch(loginUser(testLoginPayload));

      const state = store.getState().user;
      expect(state.data).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('Тест асинхронного экшена getUser', () => {
    it('должен успешно получить данные пользователя (fulfilled)', async () => {
      (getUserApi as jest.Mock).mockResolvedValue({
        user: testUser,
        success: true
      });
      const store = configureStore({ reducer: { user: userReducer } });

      await store.dispatch(getUser());

      const state = store.getState().user;
      expect(state.data).toEqual(testUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('должен обработать ошибку получения данных пользователя (rejected)', async () => {
      (getUserApi as jest.Mock).mockRejectedValue(new Error('Get user error'));
      const store = configureStore({ reducer: { user: userReducer } });

      await store.dispatch(getUser());

      const state = store.getState().user;
      expect(state.data).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('Тест асинхронного экшена updateUser', () => {
    const updatedUser = { ...testUser, name: 'newName' };

    it('должен успешно обновить данные пользователя (fulfilled)', async () => {
      (updateUserApi as jest.Mock).mockResolvedValue({
        user: updatedUser,
        success: true
      });
      const store = configureStore({
        reducer: { user: userReducer },
        preloadedState: {
          user: { ...initialState, data: testUser, isAuthenticated: true }
        }
      });

      await store.dispatch(updateUser({ name: 'newName' }));

      const state = store.getState().user;
      expect(state.data).toEqual(updatedUser);
    });
  });

  describe('Тест асинхронного экшена logoutUser', () => {
    it('должен успешно выйти из системы (fulfilled)', async () => {
      (logoutApi as jest.Mock).mockResolvedValue({ success: true });
      const store = configureStore({
        reducer: { user: userReducer },
        preloadedState: {
          user: { ...initialState, data: testUser, isAuthenticated: true }
        }
      });

      await store.dispatch(logoutUser());

      const state = store.getState().user;
      expect(state.data).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(deleteCookie).toHaveBeenCalledWith('accessToken');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('refreshToken');
    });

    it('должен обработать ошибку выхода из системы (rejected)', async () => {
      (logoutApi as jest.Mock).mockRejectedValue(new Error('Logout error'));
      const preloadedState = {
        user: { ...initialState, data: testUser, isAuthenticated: true }
      };
      const store = configureStore({
        reducer: { user: userReducer },
        preloadedState
      });

      await store.dispatch(logoutUser());

      const state = store.getState().user;
      expect(state.data).toEqual(testUser);
      expect(state.isAuthenticated).toBe(true);
    });
  });
});

