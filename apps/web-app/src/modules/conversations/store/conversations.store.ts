import type { ConversationInfo, ConversationMessage } from '@murmuriWebApp/shared';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { sendConversationMessageAction } from '../actions/send-conversation-message';
import { useToast } from 'vue-toastification';
import { queryClient } from '@/api/queryClient';

export const useConversationsStore = defineStore('conversations', () => {
  const activeConversationId = ref<string | null>(null);
  const unreadCounts = ref<Record<string, number>>({});

  const openConversation = (conversationId: string, _initialMessages: ConversationMessage[]) => {
    activeConversationId.value = conversationId;

    unreadCounts.value[conversationId] = 0;
  };

  const setActiveConversation = (conversationId: string) => {
    activeConversationId.value = conversationId;
    unreadCounts.value[conversationId] = 0;
  };

  const addMessage = async (conversationId: string, messageContent: string): Promise<boolean> => {
    try {
      const newMessage = await sendConversationMessageAction(conversationId, messageContent);

      queryClient.setQueryData(
        ['conversation', conversationId],
        (old: ConversationMessage[] = []) => [...old, newMessage],
      );

      return true;
    } catch {
      useToast().error('No se pudo enviar el mensaje');
      return false;
    }
  };

  const receiveMessage = (message: ConversationMessage) => {
    const existingMessages = queryClient.getQueryData<ConversationMessage[]>([
      'conversation',
      message.idConversation,
    ]);

    if (existingMessages) {
      queryClient.setQueryData(
        ['conversation', message.idConversation],
        (old: ConversationMessage[] = []) => [...old, message],
      );
    }

    if (message.idConversation !== activeConversationId.value) {
      queryClient.setQueryData(['unreadCounts'], (old: Record<string, number> = {}) => ({
        ...old,
        [message.idConversation]: (old[message.idConversation] ?? 0) + 1,
      }));
    }
  };

  const receiveConversation = (newConversation: ConversationInfo) => {
    queryClient.setQueryData(['myConversations'], (old: ConversationInfo[] = []) => [
      ...old,
      newConversation,
    ]);
  };

  const closeConversation = () => {
    activeConversationId.value = null;
  };

  return {
    activeConversationId,
    unreadCounts,

    openConversation,
    setActiveConversation,
    addMessage,
    receiveMessage,
    receiveConversation,
    closeConversation,
  };
});
