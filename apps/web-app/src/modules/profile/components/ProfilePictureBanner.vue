<template>
  <div class="wii-banner-wrapper" :aria-busy="props.loading">
    <!-- Toolbar -->
    <div class="wii-banner-toolbar" aria-hidden="true" />

    <!-- Fotos -->
    <div :class="props.editable ? 'wii-banner wii-banner-small' : 'wii-banner'">
      <!-- Columna izquierda: dos fotos apiladas -->
      <div class="flex h-full w-1/2 flex-col gap-2">
        <div
          v-for="pos in [1, 2]"
          :key="pos"
          class="group/photo relative flex-1 overflow-hidden rounded-xl"
        >
          <img
            :src="photoUrl(pos)"
            :alt="photoAlt(pos)"
            class="h-full w-full object-cover object-top"
          />
          <button
            v-if="props.editable && !props.loading"
            type="button"
            class="wii-banner-edit"
            :aria-label="`Cambiar foto del banner ${pos}`"
            @click="emits('edit', pos)"
          >
            <span aria-hidden="true">+</span>
          </button>
          <div
            v-if="props.loading"
            class="wii-banner-loading"
            role="status"
            aria-label="Subiendo foto del banner"
          >
            <span class="loading loading-spinner loading-lg text-primary" aria-hidden="true" />
          </div>
        </div>
      </div>

      <!-- Columna derecha: una foto grande -->
      <div class="group/photo relative w-1/2 overflow-hidden rounded-xl">
        <img :src="photoUrl(3)" :alt="photoAlt(3)" class="h-full w-full object-cover" />
        <button
          v-if="props.editable && !props.loading"
          type="button"
          class="wii-banner-edit"
          aria-label="Cambiar foto grande del banner"
          @click="emits('edit', 3)"
        >
          <span aria-hidden="true">+</span>
        </button>
        <div
          v-if="props.loading"
          class="wii-banner-loading"
          role="status"
          aria-label="Subiendo foto del banner"
        >
          <span class="loading loading-spinner loading-lg text-primary" aria-hidden="true" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import placeholder from '@/assets/placeholders/banner-picture-placeholder.jpg';
import type { PhotoResponse } from '@murmuriWebApp/shared';

const props = defineProps<{ photos: PhotoResponse[]; editable?: boolean; loading?: boolean }>();

const emits = defineEmits<{
  edit: [position: number];
}>();

const photoUrl = (position: number) =>
  props.photos.find((photo) => photo.position === position)?.url ?? placeholder;

const photoAlt = (position: number) =>
  props.photos.some((photo) => photo.position === position)
    ? `Foto del banner ${position}`
    : `Foto del banner ${position} no disponible`;
</script>
