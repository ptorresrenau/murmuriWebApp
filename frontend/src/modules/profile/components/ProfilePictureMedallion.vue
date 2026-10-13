<template>
  <div class="relative group flex">
    <figure class="w-50 h-50 rounded-full border-4 wii-medallion">
      <img
        class="w-full h-full object-cover rounded-full"
        :src="props.profilePictureSrc ?? profilePicturePlaceholder"
        alt="Foto de perfil"
      />
    </figure>

    <button
      v-if="props.editable && !props.loading"
      class="absolute inset-0 z-20 flex items-center justify-center rounded-full bg-black/50 text-4xl text-white opacity-0 transition group-hover:opacity-100"
      @click="emits('edit', 0)"
    >
      +
    </button>
    <button v-if="props.loading" class="wii-banner-loading" @click="emits('edit', 0)">
      <span class="loading loading-spinner loading-lg text-primary" />
    </button>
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
