import { murmuriApi } from '@/api/murmuriApi';
import { isAxiosError } from 'axios';

import type { ConversationMessage } from '@murmuriWebApp/shared/src/index';

export const sendConversationMessageAction = async (
  idConversation: string,
  messageContent: string,
): Promise<ConversationMessage> => {
  try {
    const { data } = await murmuriApi.post<ConversationMessage>(`/messages/`, {
      idConversation,
      messageContent,
    });
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
