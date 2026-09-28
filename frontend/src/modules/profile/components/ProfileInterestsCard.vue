<template>
  <div class="flex flex-wrap gap-2">
    <span
      v-for="interest in props.profileInterests"
      :key="interest"
      class="badge badge-outline badge-lg"
    >
      {{ interest }}
    </span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  profileInterests: string[];
}

const props = defineProps<Props>();
</script>
