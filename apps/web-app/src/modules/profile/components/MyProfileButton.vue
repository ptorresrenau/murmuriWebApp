<template>
  <button @click="$emit('click')" class="btn btn-circle btn-secondary">
    <slot />
  </button>
</template>
<script lang="ts" setup>
defineEmits(['click']);
</script>
