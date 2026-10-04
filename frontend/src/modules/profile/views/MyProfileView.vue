<template>
  <div class="min-h-screen flex flex-col">
    <!-- Banner + medallón + info -->
    <div class="relative w-full">
      <ProfilePictureBanner :photos="profileBannerPictures" editable @edit="openFilePicker" />

      <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileSelected" />

      <div class="absolute bottom-0 translate-x-1/4 translate-y-1/2 z-10">
        <div v-if="isLoading">Cargando...</div>
        <div v-else-if="isError">Usuario no encontrado</div>
        <ProfilePictureMedallion
          v-else
          :profile-picture-src="profilePicture"
          :editable="true"
          @edit="openFilePicker"
        />
      </div>

      <div class="absolute bottom-2 left-48 z-10 flex flex-col gap-2 bg-amber-50">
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

    <!-- Contenido principal -->
    <div class="mt-24 px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
      <section>
        <h2 class="text-lg font-semibold mb-4">Solicitudes enviadas</h2>
        <RequestList />
      </section>

      <section>
        <h2 class="text-lg font-semibold mb-4">Conversaciones activas</h2>
        <ConversationList @open-conversation="openConversation" />
      </section>
    </div>

    <!-- UI fija -->
    <MyProfileMenu @logout="onLogout" class="fixed top-10 right-10"> Mi perfil </MyProfileMenu>

    <ConversationModal
      v-if="activeConversationId"
      :open="conversationModalOpen"
      :conversation-id="activeConversationId"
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
import { useSocket } from '@/modules/common/composables/useSocket.ts';

const router = useRouter();
const authStore = useAuthStore();
const { disconnect } = useSocket();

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

const conversationModalOpen = ref(false);
const activeConversationId = ref<string | null>(null);
const openConversation = (conversationId: string) => {
  activeConversationId.value = conversationId;
  conversationModalOpen.value = true;
};

const fileInput = ref<HTMLInputElement | null>(null);

const openFilePicker = (position: number) => {
  positionToEdit.value = position;
  fileInput.value?.click();
};

const onLogout = () => {
  authStore.logout();
  disconnect();
  router.push('/');
};
</script>
