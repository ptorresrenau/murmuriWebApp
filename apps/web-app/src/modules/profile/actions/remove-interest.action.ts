import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

export const removeInterestAction = async (interest: string): Promise<void> => {
  try {
    await murmuriApi.delete<string>('/interests', {
      data: { interests: [interest] },
    });
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Unknown error');
    }
    throw new Error('Request could not be processed');
  }
};
