import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

export const updateFullNameAction = async (newFullName: string): Promise<string> => {
  try {
    const { data } = await murmuriApi.post<string>(`/auth`, { fullName: newFullName });
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
