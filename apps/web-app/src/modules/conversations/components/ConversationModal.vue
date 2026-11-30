<template>
  <BaseModal
    :open="props.open"
    :title="props.otherUser.fullName"
    title-class="wii-title-left"
    size="lg"
    @close="onCloseConversation"
  >
    <template #icon>
      <img
        :src="props.otherUser.photoUrl ?? placeholder"
        :alt="`Foto de perfil de ${props.otherUser.fullName}`"
        class="h-12 w-12 shrink-0 rounded-full object-cover sm:h-16 sm:w-16"
      />
    </template>

    <div class="flex h-[62dvh] flex-col sm:h-[68dvh]">
      <!-- Mensajes -->
      <div
        ref="messagesContainer"
        class="flex flex-1 flex-col gap-3 overflow-y-auto pr-1"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        :aria-busy="isLoading"
      >
        <div
          v-if="isLoading"
          class="m-auto flex items-center gap-2 text-base-content"
          role="status"
        >
          <span class="loading loading-spinner loading-md" aria-hidden="true" />
          <span>Cargando mensajes…</span>
        </div>

        <div
          v-else-if="isError"
          class="m-auto flex flex-col items-center gap-3 text-center"
          role="alert"
        >
          <p>No se pudieron cargar los mensajes.</p>
          <button type="button" class="btn btn-sm wii-button" @click="refetch()">Reintentar</button>
        </div>

        <p v-else-if="!messages?.length" class="m-auto text-center text-base-content">
          Aún no hay mensajes. Escribe el primero.
        </p>

        <template v-else>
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
        </template>
      </div>

      <!-- Input -->
      <form class="mt-4 flex items-end gap-2" novalidate @submit.prevent="onSendMessage">
        <div class="min-w-0 flex-1">
          <label :for="messageInputId" class="sr-only">Escribe un mensaje</label>
          <input
            :id="messageInputId"
            ref="messageInputRef"
            v-model="messageInputValue"
            type="text"
            autocomplete="off"
            maxlength="1000"
            placeholder="Escribe un mensaje…"
            class="input wii-input w-full"
            data-autofocus
            :disabled="isSending"
          />
        </div>

        <button
          type="submit"
          class="btn wii-button"
          :disabled="isSending || !messageInputValue.trim()"
          :aria-busy="isSending"
        >
          <span v-if="isSending" class="loading loading-spinner loading-sm" aria-hidden="true" />
          {{ isSending ? 'Enviando…' : 'Enviar' }}
        </button>
      </form>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import { useConversationsStore } from '../store/conversations.store';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { getConversationMessagesAction } from '../actions/get-conversation-messages';
import { markMessagesAsreadAction } from '../actions/mark-messages-asread';
import { computed, nextTick, ref, useId, watch } from 'vue';
import type { ConversationInfo } from '@murmuriWebApp/shared';
import placeholder from '@/assets/placeholders/profile-picture-placeholder.png';
import BaseModal from '@/modules/common/components/BaseModal.vue';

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

const messageInputId = useId();

const {
  data: messages,
  isLoading,
  isError,
  refetch,
} = useQuery({
  queryKey: computed(() => ['conversation', props.conversationId]),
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
const isSending = ref(false);

const onSendMessage = async () => {
  const content = messageInputValue.value.trim();

  if (!content || isSending.value) {
    messageInputRef.value?.focus();
    return;
  }

  isSending.value = true;

  try {
    const sent = await conversationsStore.addMessage(props.conversationId, content);
    if (sent) messageInputValue.value = '';
  } finally {
    isSending.value = false;
  }
};

const onCloseConversation = () => {
  conversationsStore.closeConversation();
  emit('close');
};
</script>
