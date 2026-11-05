<template>
  <div>
    <!-- Botón volver -->
    <div class="fixed top-6 left-6 z-20">
      <CommonButton>
        <RouterLink to="/">← Volver</RouterLink>
      </CommonButton>
    </div>

    <!-- Contenido -->
    <div class="min-h-screen min-w-screen flex items-center justify-center px-30 py-20">
      <div class="grid w-full h-full grid-cols-[1fr_3fr] items-center gap-12">
        <!-- INFO IZQUIERDA -->
        <div class="flex justify-center">
          <template v-if="isLoading">
            <div class="flex flex-col items-center gap-4">
              <div class="skeleton w-20 h-20 rounded-full" />
              <div class="flex flex-col items-center gap-2">
                <div class="skeleton h-6 w-40" />
                <div class="skeleton h-4 w-60" />
              </div>
            </div>
          </template>

          <template v-else-if="isError"> Usuario no encontrado </template>

          <template v-else>
            <div class="relative flex flex-col items-center">
              <!-- Medallón -->
              <div class="relative z-10">
                <ProfilePictureMedallion :profile-picture-src="profilePicture" />
              </div>

              <!-- Cuerpo -->
              <div class="wii-profile-card">
                <ProfileNameCard :profile-full-name="publicProfile?.fullName ?? 'Unknown'" />

                <ProfileInterestsCard :profile-interests="publicProfile?.interests ?? []" />
              </div>
            </div>
          </template>
        </div>

        <!-- FOTOS + BOTÓN DERECHA -->
        <div class="flex flex-col items-center gap-6">
          <div class="wii-card w-full overflow-hidden">
            <div class="relative">
              <div v-if="isLoading" class="skeleton h-48 w-full rounded-none" />

              <ProfilePictureBanner v-else :photos="profileBannerPictures" />
            </div>
          </div>

          <!-- Acción -->
          <CommonButton v-if="!isError" @click="requestModalOpen = true">
            Enviar solicitud
          </CommonButton>
        </div>
      </div>
    </div>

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
} = useQuery({
  queryKey: ['publicProfile', idUser.value],
  queryFn: () => getPublicProfileAction(idUser.value),
  enabled: () => !!idUser.value,
});

const profilePicture = computed(
  () => publicProfile.value?.photos.find((p) => p.position === 0)?.url,
);

const profileBannerPictures = computed(
  () => publicProfile.value?.photos.filter((p) => p.position > 0) ?? [],
);

const requestModalOpen = ref(false);
const loginModalOpen = ref(false);
const registerModalOpen = ref(false);
</script>
