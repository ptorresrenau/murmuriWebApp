<template>
  <div class="group relative flex">
    <figure class="h-50 w-50 rounded-full border-4 wii-medallion">
      <img
        class="h-full w-full rounded-full object-cover"
        :src="props.profilePictureSrc ?? profilePicturePlaceholder"
        alt="Foto de perfil"
      />
    </figure>

    <button
      v-if="props.editable && !props.loading"
      type="button"
      class="absolute inset-0 z-20 flex items-center justify-center rounded-full bg-black/50 text-4xl text-white opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 sm:focus-visible:opacity-100"
      aria-label="Cambiar foto de perfil"
      @click="emits('edit', 0)"
    >
      <span aria-hidden="true">+</span>
    </button>

    <div
      v-if="props.loading"
      class="wii-banner-loading"
      role="status"
      aria-label="Subiendo foto de perfil"
    >
      <span class="loading loading-spinner loading-lg text-primary" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import profilePicturePlaceholder from '@/assets/placeholders/profile-picture-placeholder.png';

interface Props {
  profilePictureSrc?: string;
  editable?: boolean;
  loading?: boolean;
}

const emits = defineEmits<{
  edit: [position: number];
}>();

const props = defineProps<Props>();
</script>
