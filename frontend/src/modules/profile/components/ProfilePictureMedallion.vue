<template>
  <div class="hover-3d">
    <!-- content -->
    <figure class="w-50 h-50 rounded-full border-4 border-yellow-400">
      <img
        class="w-full h-full object-cover"
        v-if="profilePictureSrc"
        :src="props.profilePictureSrc"
        alt="Tailwind CSS 3D card"
      />
      <div v-else class="skeleton w-full h-full object-cover" />
    </figure>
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
interface Props {
  profilePictureSrc?: string;
}

const props = defineProps<Props>();
</script>
