<template>
  <div class="wii-banner-wrapper">
    <!-- Toolbar -->
    <div class="wii-banner-toolbar"></div>

    <!-- Fotos -->
    <div :class="editable ? 'wii-banner wii-banner-small' : 'wii-banner'">
      <!-- Columna izquierda: dos fotos apiladas -->
      <div class="flex flex-col gap-2 w-1/2 h-full">
        <div
          v-for="pos in [1, 2]"
          :key="pos"
          class="group/photo relative flex-1 overflow-hidden rounded-xl"
        >
          <img
            :src="photos.find((p) => p.position === pos)?.url ?? placeholder"
            class="h-full w-full object- object-top"
          />
          <button v-if="editable && !loading" class="wii-banner-edit" @click="emits('edit', pos)">
            +
          </button>
          <button v-if="loading" class="wii-banner-loading">
            <span class="loading loading-spinner loading-lg text-primary" />
          </button>
        </div>
      </div>

      <!-- Columna derecha: una foto grande -->
      <div class="group/photo relative w-1/2 overflow-hidden rounded-xl">
        <img
          :src="photos.find((p) => p.position === 3)?.url ?? placeholder"
          class="h-full w-full object-cover"
        />
        <button v-if="editable && !loading" class="wii-banner-edit" @click="emits('edit', 3)">
          +
        </button>
        <button v-if="loading" class="wii-banner-loading">
          <span class="loading loading-spinner loading-lg text-primary" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import placeholder from '@/assets/placeholders/banner-picture-placeholder.jpg';
import type { Photo } from '@murmuriWebApp/shared/src/interfaces/public-profile.interface';

defineProps<{ photos: Photo[]; editable?: boolean; loading?: boolean }>();

const emits = defineEmits<{
  edit: [position: number];
}>();
</script>
