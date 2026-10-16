import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

export const markMessagesAsreadAction = async (idConversation: string): Promise<boolean> => {
  try {
    const { data } = await murmuriApi.patch<boolean>(`/messages/${idConversation}`);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
