<template>
  <label class="input wii-search">
    <input
      v-model="searchValue"
      @keydown.enter="sendSearchValue"
      type="search"
      class="grow"
      :placeholder="props.placeholder"
    />
    <button @click="sendSearchValue" class="wii-search-icon">🔍</button>
  </label>
</template>

<script setup lang="ts">
import { ref } from 'vue';
interface Props {
  placeholder: string;
}
const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Introducir término de búsqueda',
});

const emits = defineEmits<{
  search: [query: string];
}>();

const searchValue = ref('');

const sendSearchValue = () => {
  if (!searchValue.value || searchValue.value.length < 10) {
    return;
  }

  emits('search', searchValue.value);
  searchValue.value = '';
};
</script>

<style scoped>
@reference "@/assets/main.css";

.wii-search {
  @apply rounded-2xl border px-4 flex items-center;
  border: var(--border) solid var(--border-color);
  background: linear-gradient(to bottom, white, var(--color-base-200));
  box-shadow: 0 4px 12px rgba(143, 168, 192, 0.35);
  font-family: var(--font-neuropol);
}

.wii-search-icon {
  @apply opacity-50;
}
</style>
