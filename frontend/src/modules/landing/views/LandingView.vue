<template>
  <div
    class="min-h-screen bg-cover bg-center bg-[url('@/assets/blue-background.jpg')] flex flex-col items-center justify-center"
  >
    <MailButton @click="modalOpen = true" class="fixed top-10 right-10"> Holi </MailButton>
    <HeroSection />
    <SearchInput />

    <LoginModal :open="modalOpen" title="Nuevo proyecto" @close="modalOpen = false" />
  </div>
</template>
<script setup lang="ts">
import MailButton from '@/modules/common/components/MailButton.vue';
import HeroSection from '../components/HeroSection.vue';
import SearchInput from '@/modules/common/components/SearchInput.vue';

import { ref } from 'vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';

const modalOpen = ref(false);
</script>
