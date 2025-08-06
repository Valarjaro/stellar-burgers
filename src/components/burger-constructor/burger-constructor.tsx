import { FC, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { TConstructorIngredient } from '@utils-types';
import { BurgerConstructorUI } from '@ui';

import { useDispatch, useSelector } from '../../services/store';

import { clearConstructor } from '../../slices/constructorSlice';
import { createOrder, resetOrderModal } from '../../slices/orderSlice';

export const BurgerConstructor: FC = () => {
  /** TODO: взять переменные constructorItems, orderRequest и orderModalData из стора */
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const constructorItems = useSelector((state) => state.constructorSlice);
  const isAuth = useSelector((state) => state.userSlice.isAuthenticated);

  const orderRequest = useSelector((state) => state.orderSlice.orderRequest);

  const orderModalData = useSelector((state) => state.orderSlice.orderModal);

  // создание заказа
  const onOrderClick = () => {
    // проверки
    // если нет булки или заказ в процессе
    if (!constructorItems.bun || orderRequest) return;
    // неавторизованные переходят на страницу авторизации
    if (!isAuth) {
      navigate('/login');
      return;
    }

    // формируем айдишники
    const ingredients = [
      constructorItems.bun._id,
      ...constructorItems.ingredients.map((item) => item._id),
      constructorItems.bun._id
    ];

    dispatch(createOrder(ingredients))
      .then(() => dispatch(clearConstructor()))
      .catch((err) => console.log(err));
  };
  const closeOrderModal = () => {
    dispatch(resetOrderModal());
  };

  // рассчет стоимости
  const price = useMemo(
    () =>
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      constructorItems.ingredients.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      ),
    [constructorItems]
  );

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
