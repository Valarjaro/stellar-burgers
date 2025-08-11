import { TIngredient, TConstructorIngredient } from '@utils-types';

import {
  constructorReducer,
  addIngredient,
  removeIngredient,
  moveIngredient,
  initialState
} from './constructorSlice';

// моковые данные для тестов

const testBun: TIngredient = {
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
};

const testMainIngredient: TIngredient = {
  _id: '643d69a5c3f7b9001cfa093f',
  name: 'Мясо бессмертных моллюсков Protostomia',
  type: 'main',
  proteins: 433,
  fat: 244,
  carbohydrates: 33,
  calories: 420,
  price: 1337,
  image: 'https://code.s3.yandex.net/react/code/meat-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-02-large.png'
};

const testMainIngredientWithId: TConstructorIngredient = {
  ...testMainIngredient,
  id: 'randomId-1'
};

const anotherTestMainIngredientWithId: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa093e',
  id: 'randomId-2',
  name: 'Филе Люминесцентного тетраодонтимформа',
  type: 'main',
  proteins: 44,
  fat: 26,
  carbohydrates: 85,
  calories: 643,
  price: 988,
  image: 'https://code.s3.yandex.net/react/code/meat-03.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-03-large.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-03-mobile.png'
};

// тесты для редьюсера constructorSlice

describe('Тесты для редьюсера constructorSlice', () => {
  it('должен вернуть начальное состояние (initial state)', () => {
    expect(constructorReducer(undefined, { type: '' })).toEqual(initialState);
  });

  describe('Обработка экшена addIngredient', () => {
    it('Тест, проверяющий работу экшена добавления булки', () => {
      const newState = constructorReducer(initialState, addIngredient(testBun));
      expect(newState.bun).toEqual({
        ...testBun,
        id: expect.any(String)
      });
      expect(newState.ingredients).toHaveLength(0);
    });

    it('Тест, проверяющий работу экшена добавления начинки', () => {
      const newState = constructorReducer(
        initialState,
        addIngredient(testMainIngredient)
      );
      expect(newState.ingredients).toHaveLength(1);
      expect(newState.ingredients[0]).toEqual({
        ...testMainIngredient,
        id: expect.any(String)
      });
      expect(newState.bun).toBeNull();
    });
  });

  it('Тест, проверяющий работу экшена удаления ингредиента', () => {
    const currentState = {
      ...initialState,
      ingredients: [testMainIngredientWithId]
    };
    const newState = constructorReducer(
      currentState,
      removeIngredient(testMainIngredientWithId.id)
    );
    expect(newState.ingredients).toEqual([]);
  });

  it('Тест, проверяющий работу экшена изменения порядка ингредиентов', () => {
    const currentState = {
      ...initialState,
      ingredients: [testMainIngredientWithId, anotherTestMainIngredientWithId]
    };
    const newState = constructorReducer(
      currentState,
      moveIngredient({ fromIndex: 0, toIndex: 1 })
    );
    expect(newState.ingredients).toEqual([
      anotherTestMainIngredientWithId,
      testMainIngredientWithId
    ]);
  });
});
