<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box w-11/12 max-w-3xl h-[80vh] flex flex-col">
      <!-- Header -->
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-semibold text-lg">Conversación</h3>
        <button class="btn btn-sm btn-ghost btn-circle" @click="onCloseConversation">✕</button>
      </div>

      <!-- Mensajes -->
      <div ref="messagesContainer" class="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
        <div
          v-for="msg in messages"
          :key="msg.idMessage"
          class="chat"
          :class="msg.idUser === authStore.idUser ? 'chat-end' : 'chat-start'"
        >
          <div
            class="chat-bubble"
            :class="
              msg.idUser === authStore.idUser ? 'chat-bubble-primary' : 'chat-bubble-secondary'
            "
          >
            {{ msg.messageContent }}
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="flex gap-2 mt-4">
        <form @submit.prevent="onSendMessage">
          <input
            ref="messageInputRef"
            v-model="messageInputValue"
            type="text"
            placeholder="Escribe un mensaje..."
            class="input input-bordered flex-1"
          />
          <button type="button" class="btn btn-primary">Enviar</button>
        </form>
      </div>
    </div>
    <div class="modal-backdrop" @click="onCloseConversation" />
  </dialog>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import { useConversationsStore } from '../store/conversations.store';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { getConversationMessagesAction } from '../actions/get-conversation-messages';
import { markMessagesAsreadAction } from '../actions/mark-messages-asread';
import { ref, watch } from 'vue';

interface Props {
  open: boolean;
  conversationId: string;
}
const props = defineProps<Props>();
const emit = defineEmits<{ close: [] }>();

const authStore = useAuthStore();
const conversationsStore = useConversationsStore();
const queryClient = useQueryClient();

const { data: messages } = useQuery({
  queryKey: ['conversation', props.conversationId],
  queryFn: () => getConversationMessagesAction(props.conversationId),
  enabled: () => props.open && !!props.conversationId,
});

const messagesContainer = ref<HTMLElement | null>(null);

// Al abrir → solo marca activa
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      conversationsStore.setActiveConversation(props.conversationId);

      markMessagesAsreadAction(props.conversationId);
      queryClient.setQueryData<Record<string, number>>(['unreadCounts'], (old = {}) => ({
        ...old,
        [props.conversationId]: 0,
      }));
    }
  },
  { immediate: true },
);

// Cuando lleguen mensajes → hidrata el store si hace falta

watch(messages, (newMessages) => {
  if (newMessages) {
    conversationsStore.openConversation(props.conversationId, [...newMessages]);
  }

  messagesContainer.value?.scrollTo({
    top: messagesContainer.value.scrollHeight,
    behavior: 'smooth',
  });
});

const messageInputRef = ref<HTMLInputElement | null>(null);
const messageInputValue = ref('');

const onSendMessage = async () => {
  if (!messageInputValue.value) {
    messageInputRef.value?.focus;
    return;
  }

  await conversationsStore.addMessage(props.conversationId, messageInputValue.value);

  messageInputValue.value = '';
};

const onCloseConversation = () => {
  conversationsStore.closeConversation();
  emit('close');
};
</script>
