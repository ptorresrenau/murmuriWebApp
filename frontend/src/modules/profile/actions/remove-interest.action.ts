import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

export const removeInterestAction = async (interest: string): Promise<string> => {
  try {
    const { data } = await murmuriApi.delete<string>('/interests', {
      data: { interests: [interest] },
    });
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
