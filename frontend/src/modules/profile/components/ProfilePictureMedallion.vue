<template>
  <div class="hover-3d relative group flex">
    <!-- content -->
    <figure class="w-50 h-50 rounded-full border-4 border-yellow-400">
      <img
        class="w-full h-full object-cover"
        :src="props.profilePictureSrc ?? profilePicturePlaceholder"
        alt="Tailwind CSS 3D card"
      />
    </figure>
    <!-- Overlay de edición -->
    <button
      v-if="props.editable"
      class="absolute inset-0 rounded-full bg-black/50 text-white text-4xl opacity-0 group-hover:opacity-100 transition flex items-center justify-center z-20"
      @click="emits('edit', 0)"
    >
      +
    </button>
    <!-- 8 empty divs needed for the 3D effect -->
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
    <div></div>
  </div>
</template>

<script setup lang="ts">
import profilePicturePlaceholder from '@/assets/placeholders/profile-picture-placeholder.png';
interface Props {
  profilePictureSrc?: string;
  editable?: boolean;
}

const emits = defineEmits<{
  edit: [position: number];
}>();

const props = defineProps<Props>();
</script>
