<template>
  <h2 class="text-2xl font-bold">{{ props.profileFullName }}</h2>
</template>
<script setup lang="ts">
interface Props {
  profileFullName: string;
}

const props = defineProps<Props>();
</script>
