import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

export const getUnreadCountsAction = async (): Promise<Record<string, number>> => {
  try {
    const { data } = await murmuriApi.get<Record<string, number>>(`/messages`);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
