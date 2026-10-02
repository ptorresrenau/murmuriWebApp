<template>
  <div>
    <div v-if="isLoading">Cargando...</div>
    <div v-else-if="isError">Error al cargar las solicitudes</div>
    <ul v-else class="flex flex-col gap-3">
      <li
        v-for="req in requests"
        :key="req.userReceiver.idUserReceiver"
        class="group relative flex items-center gap-3 p-3 rounded-xl bg-base-200 hover:bg-base-300 transition"
      >
        <div class="avatar">
          <div class="w-12 rounded-full">
            <img :src="req.userReceiver.photoUrl ?? placeholder" :alt="req.userReceiver.fullName" />
          </div>
        </div>

        <div class="flex flex-col flex-1">
          <span class="font-semibold">{{ req.userReceiver.fullName }}</span>
          <span class="text-sm text-base-content/60">{{ timeLeft(req.expiresAt) }}</span>
        </div>

        <div
          class="absolute left-0 -top-10 hidden group-hover:block bg-base-100 border border-base-300 rounded-lg px-3 py-2 text-sm shadow z-10 w-full"
        >
          {{ req.reqMessage }}
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { getRequestsAction } from '../actions/get-requests.action';
import placeholder from '@/assets/blue-background.jpg';

const {
  data: requests,
  isLoading,
  isError,
} = useQuery({
  queryKey: ['myRequests'],
  queryFn: getRequestsAction,
});

const timeLeft = (expiresAt: Date) => {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Caducada';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days}d ${hours}h`;
};
</script>
