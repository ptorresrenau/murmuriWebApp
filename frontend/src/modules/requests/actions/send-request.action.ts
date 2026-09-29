import { murmuriApi } from '@/api/murmuriApi';
//import type { AuthResponse } from '../interfaces/auth.response';
import { isAxiosError } from 'axios';

interface SendRequestError {
  ok: false;
  message: string;
}

interface SendRequestSuccess {
  ok: true;
  message: string;
}

export const sendRequestAction = async (
  idUserReceiver: string,
  reqMessage: string,
): Promise<SendRequestError | SendRequestSuccess> => {
  try {
    await murmuriApi.post(
      '/conversation-requests',
      {
        idUserReceiver,
        reqMessage,
      },
      { withCredentials: true },
    );

    return {
      ok: true,
      message: 'Solicitud enviada',
    };
  } catch (error) {
    if (isAxiosError(error)) {
      return {
        ok: false,
        message: error.response?.data?.message ?? 'Error al enviar la request',
      };
    }
    throw error;
  }
};
