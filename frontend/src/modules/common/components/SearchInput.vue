<template>
  <label class="input">
    <svg class="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <g
        stroke-linejoin="round"
        stroke-linecap="round"
        stroke-width="2.5"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.3-4.3"></path>
      </g>
    </svg>
    <input
      v-model="searchValue"
      @keydown.enter="sendSearchValue"
      type="search"
      class="grow"
      :placeholder="props.placeholder"
    />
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
