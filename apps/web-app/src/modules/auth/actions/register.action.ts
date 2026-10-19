import { murmuriApi } from '@/api/murmuriApi';
import type { AuthResponse } from '@murmuriWebApp/shared';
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
    if (isAxiosError(error) && error.response?.status === 400) {
      return {
        ok: false,
        message: error.response.data.message,
      };
    }
    throw new Error('Request could not be processed');
  }
};
