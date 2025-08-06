import { FC, SyntheticEvent, useState } from 'react';

import { LoginUI } from '@ui-pages';
import { Preloader } from '@ui';

import { useDispatch, useSelector } from '../../services/store';
import { loginUser } from '../../slices/userSlice';

export const Login: FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();

  // получение состояние загрузки и ошибки из стора
  const { isLoading, error } = useSelector((state) => state.userSlice);

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  // прелоадер на впемя обработки
  if (isLoading) {
    return <Preloader />;
  }

  return (
    <LoginUI
      // передаем актуальный текст ошибки
      errorText={error || ''}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
