<template>
  <div class="flex h-[50vh] w-full">
    <img
      v-for="(url, index) in props.bannerPicturesSrc"
      :key="index"
      :src="url"
      class="w-1/3 h-full object-cover"
    />
  </div>
</template>

<script setup lang="ts">
interface Props {
  bannerPicturesSrc?: string[];
}

const props = defineProps<Props>();
</script>
