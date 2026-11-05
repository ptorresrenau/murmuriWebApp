<template>
  <div class="wii-requests">
    <h2 class="wii-requests-title">Solicitudes enviadas</h2>

    <div>
      <div v-if="isLoading">Cargando...</div>

      <div v-else-if="isError">Error al cargar las solicitudes</div>

      <ul v-else class="flex flex-col gap-3">
        <li
          v-for="req in requests"
          :key="req.userReceiver.idUserReceiver"
          class="group relative flex items-center gap-3 p-3 wii-request"
        >
          <div class="avatar">
            <div class="w-12 rounded-full">
              <img
                :src="req.userReceiver.photoUrl ?? placeholder"
                :alt="req.userReceiver.fullName"
              />
            </div>
          </div>

          <div class="flex flex-1 flex-col">
            <span class="wii-request-name">
              {{ req.userReceiver.fullName }}
            </span>

            <span class="wii-request-time">
              {{ `${formatTimeLeft(req.expiresAt, now)} ⏱️` }}
            </span>
          </div>

          <div class="wii-request-message">
            {{ req.reqMessage }}
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { getRequestsAction } from '../actions/get-requests.action';
import placeholder from '@/assets/placeholders/profile-picture-placeholder.png';
import { useNow } from '@/modules/common/composables/useNow';
import { formatTimeLeft } from '@/modules/common/utils/time';

const now = useNow();

const {
  data: requests,
  isLoading,
  isError,
} = useQuery({
  queryKey: ['myRequests'],
  queryFn: getRequestsAction,
});
</script>
