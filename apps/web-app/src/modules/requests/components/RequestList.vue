<template>
  <section class="wii-requests" aria-labelledby="sent-requests-title">
    <h2 id="sent-requests-title" class="wii-requests-title">Solicitudes enviadas</h2>

    <div v-if="isLoading" class="flex items-center gap-2 text-base-content" role="status">
      <span class="loading loading-spinner loading-sm" aria-hidden="true" />
      <span>Cargando solicitudes…</span>
    </div>

    <div v-else-if="isError" class="flex flex-col items-start gap-3" role="alert">
      <p>No se pudieron cargar las solicitudes.</p>
      <button type="button" class="btn btn-sm wii-button" :disabled="isFetching" @click="refetch()">
        {{ isFetching ? 'Reintentando…' : 'Reintentar' }}
      </button>
    </div>

    <p v-else-if="!requests?.length" class="wii-empty">Todavía no has enviado ninguna solicitud.</p>

    <ul v-else class="flex flex-col gap-3">
      <li
        v-for="req in requests"
        :key="req.userReceiver.idUserReceiver"
        class="wii-request flex items-center gap-3 p-3"
      >
        <div class="avatar">
          <div class="w-12 rounded-full">
            <img
              :src="req.userReceiver.photoUrl ?? placeholder"
              :alt="`Foto de perfil de ${req.userReceiver.fullName}`"
            />
          </div>
        </div>

        <div class="flex min-w-0 flex-1 flex-col">
          <span class="wii-request-name truncate">
            {{ req.userReceiver.fullName }}
          </span>

          <span class="wii-request-time">
            {{ `${formatTimeLeft(req.expiresAt, now)} ⏱️` }}
          </span>

          <span class="wii-request-message">{{ req.reqMessage }}</span>
        </div>
      </li>
    </ul>
  </section>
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
  isFetching,
  refetch,
} = useQuery({
  queryKey: ['myRequests'],
  queryFn: getRequestsAction,
});
</script>
