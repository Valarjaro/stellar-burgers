import { FC } from 'react';
import { useParams } from 'react-router-dom';

import { Preloader } from '../ui/preloader';
import { IngredientDetailsUI } from '../ui/ingredient-details';
import { useSelector } from '../../services/store';

export const IngredientDetails: FC = () => {
  // получаем все ингридиенты из стора
  const { items: ingredients } = useSelector((state) => state.ingredientsSlice);

  // получаем ид из урла
  const { id } = useParams();

  /** TODO: взять переменную из стора */
  const ingredientData = ingredients.find((items) => items._id === id);

  if (!ingredientData) {
    return <Preloader />;
  }

  return <IngredientDetailsUI ingredientData={ingredientData} />;
};
