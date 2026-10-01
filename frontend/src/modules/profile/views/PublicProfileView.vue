<template>
  <div class="min-h-screen flex flex-col items-center">
    <div class="relative w-full">
      <ProfilePictureBanner :photos="profileBannerPictures" />

      <div class="absolute bottom-0 translate-x-1/4 translate-y-1/2 z-10">
        <div v-if="isLoading">Cargando...</div>
        <div v-else-if="isError">Usuario no encontrado</div>
        <ProfilePictureMedallion v-else :profile-picture-src="profilePicture" />
      </div>

      <div class="absolute bottom-0 translate-x-10/9 translate-y-2/2 z-10 flex flex-col gap-2">
        <ProfileNameCard :profile-full-name="publicProfile?.fullName ?? 'Unknown'" />
        <ProfileInterestsCard :profile-interests="publicProfile?.interests ?? []" />
      </div>
    </div>

    <div class="w-full mt-16"></div>

    <MailButton @click="requestModalOpen = true"> Enviar solicitud </MailButton>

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
import MailButton from '@/modules/common/components/MailButton.vue';
import RequestModal from '@/modules/requests/components/RequestModal.vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';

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
