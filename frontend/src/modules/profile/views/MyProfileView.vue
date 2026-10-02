<template>
  <div class="min-h-screen flex flex-col items-center">
    <div class="relative w-full">
      <ProfilePictureBanner :photos="profileBannerPictures" editable @edit="openFilePicker" />

      <div class="absolute bottom-0 translate-x-1/4 translate-y-1/2 z-10">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileSelected"
        />

        <div v-if="isLoading">Cargando...</div>
        <div v-else-if="isError">Usuario no encontrado</div>
        <ProfilePictureMedallion
          v-else
          :profile-picture-src="profilePicture"
          :editable="true"
          @edit="openFilePicker"
        />
      </div>

      <div class="absolute bottom-0 translate-x-10/9 translate-y-2/2 z-10 flex flex-col gap-2">
        <ProfileNameCard
          editable
          :profile-full-name="myProfile?.fullName ?? 'Unknown'"
          @save="updateFullName"
        />
        <ProfileInterestsCard
          editable
          :profile-interests="myProfile?.interests ?? []"
          @save="saveInterests"
        />
      </div>
    </div>
    <RequestList />

    <ConversationList class="bg bg-amber-400" />
    <div class="w-full mt-16"></div>

    <MyProfileMenu @logout="onLogout" class="fixed top-10 right-10"> Mi perfil </MyProfileMenu>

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
import { ref } from 'vue';
import ProfilePictureBanner from '../components/ProfilePictureBanner.vue';
import ProfileInterestsCard from '../components/ProfileInterestsCard.vue';
import ProfileNameCard from '../components/ProfileNameCard.vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import MyProfileMenu from '../components/MyProfileMenu.vue';

import { useRouter } from 'vue-router';
import { useMyProfile } from '../composables/useMyProfile.ts';
import RequestList from '@/modules/requests/components/RequestList.vue';
import ConversationList from '@/modules/conversations/components/ConversationList.vue';

const router = useRouter();
const authStore = useAuthStore();

const {
  myProfile,
  isLoading,
  isError,
  profilePicture,
  profileBannerPictures,
  positionToEdit,
  onFileSelected,
  updateFullName,
  saveInterests,
} = useMyProfile(authStore.idUser);

const loginModalOpen = ref(false);
const registerModalOpen = ref(false);

const fileInput = ref<HTMLInputElement | null>(null);

const openFilePicker = (position: number) => {
  positionToEdit.value = position;
  fileInput.value?.click();
};

const onLogout = () => {
  authStore.logout();
  router.push('/');
};
</script>
