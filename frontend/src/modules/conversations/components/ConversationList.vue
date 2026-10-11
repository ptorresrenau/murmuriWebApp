<template>
  <div class="wii-requests">
    <h2 class="wii-requests-title">Conversaciones</h2>

    <div>
      <div v-if="isLoading">Cargando...</div>

      <div v-else-if="isError">Error al cargar las conversaciones</div>

      <ul v-else class="flex flex-col gap-3">
        <li
          v-for="conv in conversations"
          :key="conv.idConversation"
          class="wii-request group relative flex cursor-pointer items-center gap-3 p-3"
          @click="emit('openConversation', conv.idConversation, conv.otherUser)"
        >
          <div class="avatar">
            <div class="w-12 rounded-full">
              <img :src="conv.otherUser.photoUrl ?? placeholder" :alt="conv.otherUser.fullName" />
            </div>
          </div>

          <div class="flex flex-1 flex-col">
            <span class="wii-request-name">
              {{ conv.otherUser.fullName }}
            </span>

            <span class="wii-request-time">
              {{ `${timeLeft(conv.expiresAt)} ⏱️` }}
            </span>
          </div>

          <div v-if="unreadCounts?.[conv.idConversation]" class="wii-unread">
            {{ unreadCounts[conv.idConversation] }}
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { getConversationsAction } from '../actions/get-conversations.action';
import placeholder from '@/assets/placeholders/profile-picture-placeholder.png';
import { getUnreadCountsAction } from '../actions/get-unread-counts.action';
import type { ConversationInfo } from '@murmuriWebApp/shared/src/index';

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
} = useQuery({
  queryKey: ['myConversations'],
  queryFn: getConversationsAction,
});

const timeLeft = (expiresAt: Date) => {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Caducada';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days}d ${hours}h`;
};
</script>
