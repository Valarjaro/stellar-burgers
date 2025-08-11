import { configureStore } from '@reduxjs/toolkit';
import store, { rootReducer } from './store';

describe('rootReducer initialization', () => {
  test('Тест, проверяющий правильную настройку и работу rootReducer: вызов rootReducer с undefined состоянием и экшеном, который не обрабатывается ни одним редьюсером', () => {
    const newState = rootReducer(undefined, { type: 'UNKNOWN_ACTION' });

    const expectedStore = configureStore({ reducer: rootReducer });
    const expectedState = expectedStore.getState();

    expect(newState).toEqual(expectedState);
  });

  test('Тест, состояние стора приложения соответствует начальному состоянию rootReducer', () => {
    const initialFromRoot = rootReducer(undefined, { type: '@@INIT' });
    const appState = store.getState();

    expect(appState).toEqual(initialFromRoot);
  });
});