import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

import type { ConversationInfo } from '@murmuriWebApp/shared/src/index';

export const getConversationsAction = async (): Promise<ConversationInfo[]> => {
  try {
    const { data } = await murmuriApi.get<ConversationInfo[]>(`/conversations`);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
