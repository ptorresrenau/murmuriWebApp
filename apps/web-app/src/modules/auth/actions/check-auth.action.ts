import { murmuriApi } from '@/api/murmuriApi';
import type { AuthResponse } from '../interfaces/auth.response';
import { isAxiosError } from 'axios';

interface CheckError {
  ok: false;
}

interface CheckSuccess {
  ok: true;
  idUser: string;
  token: string;
}

export const checkAuthAction = async (): Promise<CheckError | CheckSuccess> => {
  try {
    const localToken = localStorage.getItem('token');
    if (!localToken || localToken.length < 10) {
      return { ok: false };
    }
    const resp = await murmuriApi.get<AuthResponse>('/auth/check-status');

    return {
      ok: true,
      idUser: resp.data.id_user,
      token: resp.data.token,
    };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      return { ok: false };
    }
    throw new Error('No se pudo chequear la sesión');
  }
};
