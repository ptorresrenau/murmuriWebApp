<template>
  <div>
    <div v-if="isLoading">Cargando...</div>
    <div v-else-if="isError">Error al cargar las conversaciones</div>
    <ul v-else class="flex flex-col gap-3">
      <li
        v-for="conv in conversations"
        :key="conv.idConversation"
        class="flex items-center gap-3 p-3 rounded-xl bg-base-200 hover:bg-base-300 transition cursor-pointer"
        @click="emit('openConversation', conv.idConversation)"
      >
        <div class="avatar">
          <div class="w-12 rounded-full">
            <img :src="conv.otherUser.photoUrl ?? placeholder" :alt="conv.otherUser.fullName" />
          </div>
        </div>

        <div class="flex flex-col flex-1">
          <span class="font-semibold">{{ conv.otherUser.fullName }}</span>
          <span class="text-sm text-base-content/60">{{ timeLeft(conv.expiresAt) }}</span>
        </div>

        <div class="w-12 rounded-full">
          <p v-if="unreadCounts?.[conv.idConversation]">
            {{ unreadCounts[conv.idConversation] }}
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { getConversationsAction } from '../actions/get-conversations.action';
import placeholder from '@/assets/blue-background.jpg';
import { getUnreadCountsAction } from '../actions/get-unread-counts.action';

const emit = defineEmits<{
  openConversation: [idConversation: string];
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
