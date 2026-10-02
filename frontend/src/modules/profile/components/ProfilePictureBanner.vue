<template>
  <div class="flex h-[30vh] w-full">
    <div v-for="pos in 3" :key="pos" class="relative group/photo w-1/3 h-full">
      <img
        :src="photos.find((p) => p.position === pos)?.url ?? placeholder"
        class="w-full h-full object-cover"
      />

      <button
        v-if="editable"
        class="absolute inset-0 bg-black/40 text-white text-4xl opacity-0 group-hover/photo:opacity-100 transition flex items-center justify-center"
        @click="emits('edit', pos)"
      >
        +
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import placeholder from '@/assets/placeholders/banner-picture-placeholder.jpg';
import type { Photo } from '@murmuriWebApp/shared/src/interfaces/public-profile.interface';

defineProps<{ photos: Photo[]; editable?: boolean }>();

const emits = defineEmits<{
  edit: [position: number];
}>();
</script>
