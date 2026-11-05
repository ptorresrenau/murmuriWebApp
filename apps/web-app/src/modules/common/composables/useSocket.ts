import { io, Socket } from 'socket.io-client';
import { ref } from 'vue';
import { useConversationsStore } from '@/modules/conversations/store/conversations.store';
import type { ConversationMessage, ConversationInfo } from '@murmuriWebApp/shared';
import { useToast } from 'vue-toastification';

const socket = ref<Socket | null>(null);

export const useSocket = () => {
  const connect = (token: string) => {
    socket.value?.removeAllListeners();
    socket.value?.disconnect();

    socket.value = io(import.meta.env.VITE_WS_URL, {
      extraHeaders: { authentication: token },
    });

    addListeners();
  };

  const addListeners = () => {
    //AQUI PORQUE SI NO PINIA NO HA INICIADO AUN CUANDO SE LLAMA
    const conversationsStore = useConversationsStore();

    socket.value?.on('new-message', (message: ConversationMessage) => {
      conversationsStore.receiveMessage(message);
      useToast().info(`Tienes un nuevo mensaje de ${message.idUser}`);
    });

    socket.value?.on('is_match', (newConversation: ConversationInfo) => {
      useToast().info(`Tienes un nuevo match con ${newConversation.otherUser.fullName}`);
      conversationsStore.receiveConversation(newConversation);
    });
  };

  const disconnect = () => {
    socket.value?.disconnect();
    socket.value = null;
  };

  //   const emit = (event: string, payload?: any) => {
  //     socket.value?.emit(event, payload)
  //   }

  return { socket, connect, disconnect };
};
