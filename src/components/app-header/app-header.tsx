import { FC } from 'react';
import { AppHeaderUI } from '@ui';

import { useSelector } from '../../services/store';

// данные пользователя из юзер слайса
export const AppHeader: FC = () => {
  const user = useSelector((state) => state.userSlice.data);
  return <AppHeaderUI userName={user?.name} />;
};
