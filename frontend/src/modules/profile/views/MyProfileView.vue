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
        <ProfileNameCard :profile-full-name="myProfile?.fullName ?? 'Unknown'" />
        <ProfileInterestsCard :profile-interests="myProfile?.interests ?? []" />
      </div>
    </div>

    <div class="w-full mt-16"></div>

    <MyProfileMenu class="fixed top-10 right-10"> Bienvenid@ </MyProfileMenu>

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
import ProfilePictureMedallion from '../components/ProfilePictureMedallion.vue';
import { computed, ref } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import { getPublicProfileAction } from '../actions/get-public-profile.action.ts';
import ProfilePictureBanner from '../components/ProfilePictureBanner.vue';
import ProfileInterestsCard from '../components/ProfileInterestsCard.vue';
import ProfileNameCard from '../components/ProfileNameCard.vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import MyProfileMenu from '../components/MyProfileMenu.vue';

const authStore = useAuthStore();
const idUser = computed(() => authStore.idUser);

const {
  data: myProfile,
  isLoading,
  isError,
} = useQuery({
  queryKey: ['myProfile', idUser],
  queryFn: () => getPublicProfileAction(idUser.value),
});

const profilePicture = computed(() => myProfile.value?.photos[0]?.url);

const profileBannerPictures = computed(
  () => myProfile.value?.photos.filter((p) => p.position > 0) ?? [],
);
const loginModalOpen = ref(false);
const registerModalOpen = ref(false);
</script>
