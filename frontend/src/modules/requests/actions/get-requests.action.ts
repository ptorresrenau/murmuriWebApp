import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

import type { ConversationRequestInfo } from '@murmuriWebApp/shared/src/index';

export const getRequestsAction = async (): Promise<ConversationRequestInfo[]> => {
  try {
    const { data } = await murmuriApi.get<ConversationRequestInfo[]>(`/conversation-requests`);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
