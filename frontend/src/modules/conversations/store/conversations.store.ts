import type { ConversationMessage } from '@murmuriWebApp/shared';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { sendConversationMessageAction } from '../actions/send-conversation-message';
import { useToast } from 'vue-toastification';

export const useConversationsStore = defineStore('conversations', () => {
  const activeConversationId = ref<string | null>(null);
  const allMessages = ref<Record<string, ConversationMessage[]>>({});
  const unreadCounts = ref<Record<string, number>>({});

  const openConversation = (conversationId: string, initialMessages: ConversationMessage[]) => {
    activeConversationId.value = conversationId;
    if (!allMessages.value[conversationId]) {
      allMessages.value[conversationId] = initialMessages;
    }
    unreadCounts.value[conversationId] = 0;
  };

  const addMessage = async (conversationId: string, messageContent: string) => {
    try {
      const newMessage = await sendConversationMessageAction(conversationId, messageContent);

      if (!allMessages.value[conversationId]) {
        allMessages.value[conversationId] = [];
      }
      allMessages.value[conversationId].push(newMessage);

      if (conversationId !== activeConversationId.value) {
        unreadCounts.value[conversationId] = (unreadCounts.value[conversationId] ?? 0) + 1;
      }
    } catch (error) {
      useToast().error(error);
    }
  };

  const closeConversation = () => {
    activeConversationId.value = null;
  };

  return {
    activeConversationId,
    allMessages,
    unreadCounts,

    openConversation,
    addMessage,
    closeConversation,
  };
});
