<template>
  <section class="wii-requests" aria-labelledby="conversations-title">
    <h2 id="conversations-title" class="wii-requests-title">Conversaciones</h2>

    <div v-if="isLoading" class="flex items-center gap-2 text-base-content" role="status">
      <span class="loading loading-spinner loading-sm" aria-hidden="true" />
      <span>Cargando conversaciones…</span>
    </div>

    <div v-else-if="isError" class="flex flex-col items-start gap-3" role="alert">
      <p>No se pudieron cargar las conversaciones.</p>
      <button type="button" class="btn btn-sm wii-button" :disabled="isFetching" @click="refetch()">
        {{ isFetching ? 'Reintentando…' : 'Reintentar' }}
      </button>
    </div>

    <p v-else-if="!conversations?.length" class="wii-empty">Todavía no tienes conversaciones.</p>

    <ul v-else class="flex flex-col gap-3">
      <li v-for="conv in conversations" :key="conv.idConversation">
        <button
          type="button"
          class="wii-request group flex w-full cursor-pointer items-center gap-3 p-3 text-left"
          :aria-label="conversationLabel(conv)"
          @click="emit('openConversation', conv.idConversation, conv.otherUser)"
        >
          <div class="avatar">
            <div class="w-12 rounded-full">
              <img :src="conv.otherUser.photoUrl ?? placeholder" :alt="''" />
            </div>
          </div>

          <div class="flex min-w-0 flex-1 flex-col">
            <span class="wii-request-name truncate">
              {{ conv.otherUser.fullName }}
            </span>

            <span class="wii-request-time">
              {{ `${formatTimeLeft(conv.expiresAt, now)} ⏱️` }}
            </span>
          </div>

          <span v-if="unreadCounts?.[conv.idConversation]" class="wii-unread" aria-hidden="true">
            {{ unreadCounts[conv.idConversation] }}
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { getConversationsAction } from '../actions/get-conversations.action';
import placeholder from '@/assets/placeholders/profile-picture-placeholder.png';
import { getUnreadCountsAction } from '../actions/get-unread-counts.action';
import { useNow } from '@/modules/common/composables/useNow';
import { formatTimeLeft } from '@/modules/common/utils/time';
import type { ConversationInfo } from '@murmuriWebApp/shared';

const now = useNow();

const emit = defineEmits<{
  openConversation: [idConversation: string, otherUser: ConversationInfo['otherUser']];
}>();

const { data: unreadCounts } = useQuery<Record<string, number>>({
  queryKey: ['unreadCounts'],
  queryFn: () => getUnreadCountsAction(),
});

const {
  data: conversations,
  isLoading,
  isError,
  isFetching,
  refetch,
} = useQuery({
  queryKey: ['myConversations'],
  queryFn: getConversationsAction,
});

const conversationLabel = (conversation: ConversationInfo) => {
  const unread = unreadCounts.value?.[conversation.idConversation] ?? 0;
  const base = `Abrir conversación con ${conversation.otherUser.fullName}`;

  return unread > 0 ? `${base}. ${unread} mensaje${unread === 1 ? '' : 's'} sin leer` : base;
};
</script>
