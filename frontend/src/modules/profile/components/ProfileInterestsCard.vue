<template>
  <div class="flex flex-wrap gap-2">
    <template v-if="props.profileInterests.length > 0">
      <span
        v-for="interest in props.profileInterests"
        :key="interest"
        class="badge badge-outline badge-lg"
      >
        {{ interest }}
      </span>
    </template>

    <h2 v-else>Todavía no hay intereses</h2>
  </div>
</template>

<script setup lang="ts">
interface Props {
  profileInterests: string[];
}

const props = defineProps<Props>();
</script>
