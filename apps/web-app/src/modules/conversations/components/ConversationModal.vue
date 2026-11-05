<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box h-[80vh] wii-modal flex flex-col">
      <!-- Header -->
      <div
        class="mb-4 flex items-center gap-4 rounded-2xl border p-3"
        style="
          border-color: var(--color-base-300);
          background: linear-gradient(to bottom, white, var(--color-base-200));
          box-shadow: 0 3px 8px rgba(143, 168, 192, 0.25);
        "
      >
        <img
          :src="props.otherUser.photoUrl ?? placeholder"
          :alt="props.otherUser.fullName"
          class="flex-0 h-[10vh] w-[10vh] rounded-full object-cover"
        />

        <h3 class="wii-title flex-1 text-left text-xl">
          {{ props.otherUser.fullName }}
        </h3>
      </div>

      <!-- Mensajes -->
      <div ref="messagesContainer" class="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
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
      <div class="mt-4">
        <form @submit.prevent="onSendMessage" class="flex items-center gap-2">
          <input
            ref="messageInputRef"
            v-model="messageInputValue"
            type="text"
            placeholder="Escribe un mensaje..."
            class="input wii-input flex-1"
          />

          <button type="submit" class="btn wii-button">Enviar</button>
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
import { nextTick, ref, watch } from 'vue';
import type { ConversationInfo } from '@murmuriWebApp/shared';
import placeholder from '@/assets//placeholders/profile-picture-placeholder.png';

interface Props {
  open: boolean;
  conversationId: string;
  otherUser: ConversationInfo['otherUser'];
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
let lastReadMessageId: string | null = null;

const scrollToBottom = async () => {
  await nextTick();

  const container = messagesContainer.value;
  if (!container) return;

  container.scrollTo({
    top: container.scrollHeight,
    behavior: 'smooth',
  });
};

const markAsRead = async () => {
  try {
    await markMessagesAsreadAction(props.conversationId);
  } catch {
    // Si falla, el contador se resincroniza en el siguiente fetch.
  }

  queryClient.setQueryData<Record<string, number>>(['unreadCounts'], (old = {}) => ({
    ...old,
    [props.conversationId]: 0,
  }));
};

// Al abrir → marca la conversación como activa y leída.
watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) {
      lastReadMessageId = null;
      return;
    }

    conversationsStore.setActiveConversation(props.conversationId);
    await markAsRead();
    await scrollToBottom();
  },
  { immediate: true },
);

// Con la conversación abierta, cada mensaje entrante se marca como leído.
watch(
  () => messages.value,
  async (newMessages) => {
    if (!newMessages?.length) {
      await scrollToBottom();
      return;
    }

    conversationsStore.openConversation(props.conversationId, [...newMessages]);

    const latestMessage = newMessages[newMessages.length - 1];
    const isNewIncomingMessage =
      latestMessage !== undefined &&
      latestMessage.idUser !== authStore.idUser &&
      !latestMessage.isRead &&
      latestMessage.idMessage !== lastReadMessageId;

    if (props.open && isNewIncomingMessage) {
      lastReadMessageId = latestMessage.idMessage;
      await markAsRead();
    }

    await scrollToBottom();
  },
  { flush: 'post' },
);

const messageInputRef = ref<HTMLInputElement | null>(null);
const messageInputValue = ref('');

const onSendMessage = async () => {
  if (!messageInputValue.value) {
    messageInputRef.value?.focus();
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
