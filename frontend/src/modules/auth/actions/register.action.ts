import { murmuriApi } from '@/api/murmuriApi';
import type { AuthResponse } from '../interfaces/auth.response';
import { isAxiosError } from 'axios';

interface RegisterError {
  ok: false;
  message: string;
}

interface RegisterSuccess {
  ok: true;
  idUser: string;
  token: string;
}

export const registerAction = async (
  email: string,
  name: string,
  password: string,
): Promise<RegisterError | RegisterSuccess> => {
  try {
    const { data } = await murmuriApi.post<AuthResponse>('/auth/register', {
      email,
      fullName: name,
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
        message: 'Correo ya registrado',
      };
    }
    throw new Error('No se puedo realizar la petición');
  }
};
