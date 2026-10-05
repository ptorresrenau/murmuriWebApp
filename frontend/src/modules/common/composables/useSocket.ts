import { io, Socket } from 'socket.io-client';
import { ref } from 'vue';
import { useConversationsStore } from '@/modules/conversations/store/conversations.store';
import type { ConversationMessage } from '@murmuriWebApp/shared';

const socket = ref<Socket | null>(null);

export const useSocket = () => {
  const connect = (token: string) => {
    socket.value?.removeAllListeners();

    socket.value = io(import.meta.env.VITE_WS_URL, {
      extraHeaders: { authentication: token },
    });

    addListeners();
    console.log('CONECTAU');
  };

  const addListeners = () => {
    //AQUI PORQUE SI NO PINIA NO HA INICIADO AUN CUANDO SE LLAMA
    const conversationsStore = useConversationsStore();

    socket.value?.on('new-message', (message: ConversationMessage) => {
      console.log('WS RECIBIDO');

      conversationsStore.receiveMessage(message);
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
