<template>
  <div class="flex h-[50vh] w-full">
    <img
      v-for="pos in 3"
      :key="pos"
      :src="photos.find((p) => p.position === pos)?.url ?? placeholder"
      class="w-1/3 h-full object-cover"
    />
  </div>
</template>

<script setup lang="ts">
import placeholder from '@/assets/blue-background.jpg';
import type { Photo } from '@murmuriWebApp/shared/src/interfaces/public-profile.interface';

defineProps<{ photos: Photo[] }>();
</script>
