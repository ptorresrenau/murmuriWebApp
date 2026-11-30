<template>
  <main class="flex min-h-dvh flex-col items-center justify-center px-4 py-20">
    <div class="fixed right-4 top-4 z-20 sm:right-10 sm:top-10">
      <CommonButton v-if="!authStore.isAuthenticated" type="button" @click="loginModalOpen = true">
        Iniciar sesión
      </CommonButton>
    </div>

    <UserMenu
      v-if="authStore.isAuthenticated"
      class="fixed right-4 top-4 z-20 sm:right-10 sm:top-10"
      @logout="authStore.logout"
    >
      Bienvenid@
    </UserMenu>

    <HeroSection />

    <div class="w-full px-2">
      <SearchInput
        class="mx-auto"
        placeholder="Buscar usuario por ID"
        :loading="isSearching"
        @search="onPublicProfileSearch"
      />
    </div>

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
  </main>
</template>
<script setup lang="ts">
import HeroSection from '../components/HeroSection.vue';
import SearchInput from '@/modules/common/components/SearchInput.vue';
import UserMenu from '../components/UserMenu.vue';
import { ref } from 'vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import { useToast } from 'vue-toastification';
import type { PublicProfile } from '@murmuriWebApp/shared';
import { getPublicProfileAction } from '@/modules/profile/actions/get-public-profile.action.ts';
import { useQueryClient } from '@tanstack/vue-query';
import { useRouter } from 'vue-router';
import CommonButton from '@/modules/common/components/CommonButton.vue';

const authStore = useAuthStore();
const toast = useToast();
const router = useRouter();
const queryClient = useQueryClient();

const loginModalOpen = ref(false);
const registerModalOpen = ref(false);
const isSearching = ref(false);

const onPublicProfileSearch = async (idUser: string) => {
  const trimmedId = idUser.trim();
  if (!trimmedId) {
    toast.error('Introduce un ID de usuario');
    return;
  }

  isSearching.value = true;

  try {
    await queryClient.fetchQuery<PublicProfile>({
      queryKey: ['publicProfile', trimmedId],
      queryFn: () => getPublicProfileAction(trimmedId),
      staleTime: 1000 * 60 * 5,
    });

    await router.push({ name: 'public-profile', params: { idUser: trimmedId } });
  } catch {
    toast.error('No encontramos ningún usuario con ese ID');
  } finally {
    isSearching.value = false;
  }
};
</script>
