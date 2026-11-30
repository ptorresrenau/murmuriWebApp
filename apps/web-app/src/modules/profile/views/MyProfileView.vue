<template>
  <div>
    <MyProfileMenu class="fixed right-4 top-4 z-20 sm:right-6 sm:top-6" @logout="onLogout">
      Mi perfil
    </MyProfileMenu>
    <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileSelected" />

    <main class="flex min-h-dvh items-center justify-center px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
      <h1 class="sr-only">Mi perfil</h1>

      <div class="grid w-full max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <!-- IZQUIERDA: info + solicitudes -->
        <div class="flex flex-col gap-6">
          <div v-if="isLoading" class="flex flex-col items-center gap-4" role="status">
            <span class="sr-only">Cargando perfil…</span>
            <div class="skeleton h-20 w-20 rounded-full" aria-hidden="true" />
            <div class="skeleton h-6 w-40" aria-hidden="true" />
          </div>

          <div
            v-else-if="isError"
            class="wii-requests flex flex-col items-center gap-4 text-center"
            role="alert"
          >
            <p>No se pudo cargar tu perfil.</p>
            <button type="button" class="btn wii-button" @click="refetch()">Reintentar</button>
          </div>

          <template v-else>
            <div class="flex flex-col items-center gap-4">
              <!-- Medallón -->
              <div class="relative z-10">
                <ProfilePictureMedallion
                  :profile-picture-src="profilePicture"
                  :editable="true"
                  @edit="openFilePicker"
                />
              </div>

              <!-- Cuerpo -->
              <div class="wii-profile-card">
                <ProfileNameCard
                  editable
                  :profile-full-name="myProfile?.fullName ?? ''"
                  @save="updateFullName"
                />
                <ProfileInterestsCard
                  editable
                  :profile-interests="myProfile?.interests ?? []"
                  @save="saveInterests"
                />
              </div>
            </div>
          </template>

          <RequestList />
        </div>

        <!-- DERECHA: fotos + conversaciones -->
        <div class="flex flex-col gap-8">
          <ProfilePictureBanner
            :photos="profileBannerPictures"
            editable
            :loading="isUploadingPhoto"
            @edit="openFilePicker"
          />

          <ConversationList @open-conversation="openConversation" />
        </div>
      </div>
    </main>

    <ConversationModal
      v-if="activeConversationId && conversationOtherUser"
      :open="conversationModalOpen"
      :conversation-id="activeConversationId"
      :other-user="conversationOtherUser"
      @close="conversationModalOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import ProfilePictureMedallion from '../components/ProfilePictureMedallion.vue';
import { ref } from 'vue';
import ProfilePictureBanner from '../components/ProfilePictureBanner.vue';
import ProfileInterestsCard from '../components/ProfileInterestsCard.vue';
import ProfileNameCard from '../components/ProfileNameCard.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import MyProfileMenu from '../components/MyProfileMenu.vue';

import { useRouter } from 'vue-router';
import { useMyProfile } from '../composables/useMyProfile.ts';
import RequestList from '@/modules/requests/components/RequestList.vue';
import ConversationList from '@/modules/conversations/components/ConversationList.vue';
import ConversationModal from '@/modules/conversations/components/ConversationModal.vue';
import type { ConversationInfo } from '@murmuriWebApp/shared';

const router = useRouter();
const authStore = useAuthStore();

const {
  myProfile,
  isLoading,
  isError,
  refetch,
  profilePicture,
  profileBannerPictures,
  positionToEdit,
  isUploadingPhoto,
  onFileSelected,
  updateFullName,
  saveInterests,
} = useMyProfile(authStore.idUser);

const conversationModalOpen = ref(false);
const activeConversationId = ref<string | null>(null);
const conversationOtherUser = ref<ConversationInfo['otherUser'] | null>(null);

const openConversation = (conversationId: string, otherUser: ConversationInfo['otherUser']) => {
  activeConversationId.value = conversationId;
  conversationModalOpen.value = true;
  conversationOtherUser.value = otherUser;
};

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
