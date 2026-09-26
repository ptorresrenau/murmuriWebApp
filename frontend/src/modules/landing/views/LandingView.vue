<template>
  <div
    class="min-h-screen bg-cover bg-center bg-[url('@/assets/blue-background.jpg')] flex flex-col items-center justify-center"
  >
    <MailButton
      v-if="!authStore.isAuthenticated"
      @click="loginModalOpen = true"
      class="fixed top-10 right-10"
    >
      Holi
    </MailButton>

    <MailButton
      v-if="authStore.isAuthenticated"
      @click="authStore.logout"
      class="fixed top-10 right-10"
    >
      Adios
    </MailButton>
    <HeroSection />
    <SearchInput />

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
import MailButton from '@/modules/common/components/MailButton.vue';
import HeroSection from '../components/HeroSection.vue';
import SearchInput from '@/modules/common/components/SearchInput.vue';

import { ref } from 'vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
//import { getPublicProfileAction } from '@/modules/auth/actions/get-public-profile.action.ts';
//import { useQuery } from '@tanstack/vue-query';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
//import type { PublicProfile } from '@/modules/auth/interfaces/public-profile.interface.ts';

const authStore = useAuthStore();
const loginModalOpen = ref(false);
const registerModalOpen = ref(false);

// const { data: publicProfile } = useQuery({
//   queryKey: ['publicProfile', { id: 2 }],
//   queryFn: () => getPublicProfileAction('c1e8e81c-1937-480b-a0b6-5c3d58a080cb'),
// });
</script>
