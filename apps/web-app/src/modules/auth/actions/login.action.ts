import { murmuriApi } from '@/api/murmuriApi';
import type { AuthResponse } from '../interfaces/auth.response';
import { isAxiosError } from 'axios';

interface LoginError {
  ok: false;
  message: string;
}

interface LoginSuccess {
  ok: true;
  idUser: string;
  token: string;
}

export const loginAction = async (
  email: string,
  password: string,
): Promise<LoginError | LoginSuccess> => {
  try {
    const { data } = await murmuriApi.post<AuthResponse>('/auth/login', {
      email,
      password,
    });

    return {
      ok: true,
      idUser: data.id_user,
      token: data.token,
    };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      return {
        ok: false,
        message: 'Usuario o contraseña incorrectos',
      };
    }
    throw new Error('No se puedo realizar la petición');
  }
};
