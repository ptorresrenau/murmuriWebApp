<template>
  <div class="min-h-screen flex flex-col items-center justify-center">
    <video
      autoplay
      muted
      loop
      playsinline
      class="absolute inset-0 w-full h-full object-cover -z-10"
    >
      <source src="@/assets/background-video.mp4" type="video/mp4" />
    </video>

    <LoginButton
      v-if="!authStore.isAuthenticated"
      @click="loginModalOpen = true"
      class="fixed top-10 right-10"
    >
      Log In
    </LoginButton>

    <UserMenu
      v-if="authStore.isAuthenticated"
      @logout="authStore.logout"
      class="fixed top-10 right-10"
    >
      Bienvenid@
    </UserMenu>

    <HeroSection />

    <SearchInput placeholder="Buscar usuario por id" @search="onPublicProfileSearch" />

    <LoginModal
      :open="loginModalOpen"
      @close="loginModalOpen = false"
      @switchToRegister="registerModalOpen = true"
    />

    <RegisterModal
      :open="registerModalOpen"
      @close="registerModalOpen = false"
      @switchToLogin="loginModalOpen = true"
    />
  </div>
</template>
<script setup lang="ts">
import HeroSection from '../components/HeroSection.vue';
import SearchInput from '@/modules/common/components/SearchInput.vue';
import UserMenu from '../components/UserMenu.vue';
import { ref } from 'vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
//import { getPublicProfileAction } from '@/modules/auth/actions/get-public-profile.action.ts';
//import { useQuery } from '@tanstack/vue-query';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import { useToast } from 'vue-toastification';
import type { PublicProfile } from '@/modules/profile/interfaces/public-profile.interface.ts';
import { getPublicProfileAction } from '@/modules/profile/actions/get-public-profile.action.ts';
import { useQueryClient } from '@tanstack/vue-query';
import { useRouter } from 'vue-router';
import LoginButton from '../components/LoginButton.vue';

const authStore = useAuthStore();
const toast = useToast();
const router = useRouter();
const queryClient = useQueryClient();

const loginModalOpen = ref(false);
const registerModalOpen = ref(false);

const onPublicProfileSearch = async (idUser: string) => {
  if (!idUser) return toast.error('Usuario vacío');
  try {
    await queryClient.query<PublicProfile>({
      queryKey: ['publicProfile', idUser],
      queryFn: () => getPublicProfileAction(idUser),
      staleTime: 1000 * 60 * 5,
    });
    router.push(`/profile/${idUser}`);
  } catch {
    toast.error('Este usuario no existe');
  }
};
</script>
