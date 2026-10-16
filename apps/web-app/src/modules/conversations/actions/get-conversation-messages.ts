import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

import type { ConversationMessage } from '@murmuriWebApp/shared';

export const getConversationMessagesAction = async (
  idConversation: string,
): Promise<ConversationMessage[]> => {
  try {
    const { data } = await murmuriApi.get<ConversationMessage[]>(`/messages/${idConversation}`);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
