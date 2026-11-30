<template>
  <div>
    <!-- Botón volver -->
    <div class="fixed left-4 top-4 z-20 sm:left-6 sm:top-6">
      <RouterLink
        to="/"
        class="wii-btn inline-flex items-center gap-2"
        aria-label="Volver al inicio"
      >
        <span aria-hidden="true">←</span> Volver
      </RouterLink>
    </div>

    <!-- Contenido -->
    <main class="flex min-h-dvh w-full items-center justify-center px-4 py-20 sm:px-6 lg:px-10">
      <h1 class="sr-only">Perfil público</h1>

      <div class="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_3fr] lg:gap-12">
        <template v-if="isLoading">
          <!-- INFO IZQUIERDA -->
          <div class="flex justify-center" role="status">
            <span class="sr-only">Cargando perfil…</span>
            <div class="flex flex-col items-center gap-4">
              <div class="skeleton h-20 w-20 rounded-full" aria-hidden="true" />
              <div class="flex flex-col items-center gap-2" aria-hidden="true">
                <div class="skeleton h-6 w-40" />
                <div class="skeleton h-4 w-60" />
              </div>
            </div>
          </div>

          <!-- FOTOS DERECHA -->
          <div class="flex flex-col items-center gap-6">
            <div class="w-full overflow-hidden">
              <div class="skeleton h-48 w-full rounded-none" aria-hidden="true" />
            </div>
          </div>
        </template>

        <div
          v-else-if="isError"
          class="wii-requests flex flex-col items-center gap-4 text-center lg:col-span-2"
          role="alert"
        >
          <p class="text-lg font-bold">No se pudo cargar este perfil</p>
          <p>{{ errorMessage }}</p>
          <div class="flex flex-wrap justify-center gap-3">
            <button type="button" class="btn wii-button" :disabled="isFetching" @click="refetch()">
              {{ isFetching ? 'Reintentando…' : 'Reintentar' }}
            </button>
            <RouterLink to="/" class="btn wii-button">Volver al inicio</RouterLink>
          </div>
        </div>

        <template v-else>
          <!-- INFO IZQUIERDA -->
          <div class="flex justify-center">
            <div class="relative flex flex-col items-center">
              <!-- Medallón -->
              <div class="relative z-10">
                <ProfilePictureMedallion :profile-picture-src="profilePicture" />
              </div>

              <!-- Cuerpo -->
              <div class="wii-profile-card">
                <ProfileNameCard :profile-full-name="publicProfile?.fullName ?? ''" />
                <ProfileInterestsCard :profile-interests="publicProfile?.interests ?? []" />
              </div>
            </div>
          </div>

          <!-- FOTOS + BOTÓN DERECHA -->
          <div class="flex flex-col items-center gap-6">
            <div class="w-full overflow-hidden">
              <ProfilePictureBanner :photos="profileBannerPictures" />
            </div>

            <CommonButton @click="requestModalOpen = true">Enviar solicitud</CommonButton>
          </div>
        </template>
      </div>
    </main>

    <RequestModal
      :open="requestModalOpen"
      :id-user-receiver="idUser"
      @close="requestModalOpen = false"
      @switch-to-login="loginModalOpen = true"
    />

    <LoginModal
      :open="loginModalOpen"
      @close="loginModalOpen = false"
      @switch-to-register="registerModalOpen = true"
    />

    <RegisterModal
      :open="registerModalOpen"
      @close="registerModalOpen = false"
      @switch-to-login="loginModalOpen = true"
    />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import ProfilePictureMedallion from '../components/ProfilePictureMedallion.vue';
import { computed, ref } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import { getPublicProfileAction } from '../actions/get-public-profile.action.ts';
import ProfilePictureBanner from '../components/ProfilePictureBanner.vue';
import ProfileInterestsCard from '../components/ProfileInterestsCard.vue';
import ProfileNameCard from '../components/ProfileNameCard.vue';
import RequestModal from '@/modules/requests/components/RequestModal.vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import CommonButton from '@/modules/common/components/CommonButton.vue';

const route = useRoute();
const idUser = computed(() => route.params.idUser as string);

const {
  data: publicProfile,
  isLoading,
  isError,
  isFetching,
  error,
  refetch,
} = useQuery({
  queryKey: computed(() => ['publicProfile', idUser.value]),
  queryFn: () => getPublicProfileAction(idUser.value),
  enabled: () => !!idUser.value,
});

const errorMessage = computed(() =>
  error.value instanceof Error ? error.value.message : 'No se pudo cargar el perfil.',
);

const profilePicture = computed(
  () => publicProfile.value?.photos.find((photo) => photo.position === 0)?.url,
);

const profileBannerPictures = computed(
  () => publicProfile.value?.photos.filter((photo) => photo.position > 0) ?? [],
);

const requestModalOpen = ref(false);
const loginModalOpen = ref(false);
const registerModalOpen = ref(false);
</script>
