import { FC, useEffect, useCallback } from 'react';

import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';

import { useDispatch, useSelector } from '../../services/store';
import { getFeeds } from '../../slices/feedSlice';

export const Feed: FC = () => {
  /** TODO: взять переменную из стора */
  const dispatch = useDispatch();
  // получаем из стора не только заказы, но и флаг загрузки
  const { orders, isLoading } = useSelector((state) => state.feedSlice);

  useEffect(() => {
    // загрузка данных при монтировании компонента
    dispatch(getFeeds());
  }, [dispatch]);

  const handleGetFeeds = useCallback(() => {
    dispatch(getFeeds());
  }, [dispatch]);

  // для отображения прелоадера
  if (isLoading) {
    return <Preloader />;
  }

  // если загрузка завершена, и заказов всё ещё нет, показываем сообщение.
  if (!orders.length) {
    return <p>Лента заказов пуста.</p>;
  }

  // если всё хорошо, отрисовываем
  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
