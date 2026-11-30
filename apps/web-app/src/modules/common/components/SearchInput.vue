<template>
  <form class="w-full max-w-xl" role="search" novalidate @submit.prevent="sendSearchValue">
    <div class="input wii-search w-full">
      <label :for="inputId" class="sr-only">Buscar usuario por ID</label>
      <input
        :id="inputId"
        v-model="searchValue"
        type="search"
        class="grow"
        autocomplete="off"
        spellcheck="false"
        :placeholder="props.placeholder"
        :aria-invalid="showError ? 'true' : undefined"
        :aria-describedby="helpId"
        :disabled="props.loading"
        @input="submitted = false"
      />
      <button
        type="submit"
        class="wii-search-icon"
        :disabled="props.loading"
        :aria-label="props.loading ? 'Buscando usuario' : 'Buscar usuario'"
      >
        <span v-if="props.loading" class="loading loading-spinner loading-sm" aria-hidden="true" />
        <span v-else aria-hidden="true">🔍</span>
      </button>
    </div>

    <p
      :id="helpId"
      class="wii-search-hint"
      :class="{ 'wii-field-error': showError }"
      aria-live="polite"
    >
      {{ helpMessage }}
    </p>
  </form>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';

interface Props {
  placeholder: string;
  minLength?: number;
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  minLength: 10,
  loading: false,
});

const emits = defineEmits<{
  search: [query: string];
}>();

const helpId = useId();
const inputId = `${helpId}-input`;

const searchValue = ref('');
const submitted = ref(false);

const trimmedValue = computed(() => searchValue.value.trim());
const isTooShort = computed(
  () => trimmedValue.value.length > 0 && trimmedValue.value.length < props.minLength,
);
const showError = computed(() => submitted.value && trimmedValue.value.length < props.minLength);

const helpMessage = computed(() => {
  if (props.loading) return 'Buscando usuario…';
  if (!showError.value) {
    return `Introduce el ID completo del usuario (mínimo ${props.minLength} caracteres).`;
  }
  if (!trimmedValue.value) return 'Introduce un ID de usuario.';
  if (isTooShort.value) return `El ID debe tener al menos ${props.minLength} caracteres.`;
  return '';
});

const sendSearchValue = () => {
  submitted.value = true;

  if (props.loading || trimmedValue.value.length < props.minLength) return;

  emits('search', trimmedValue.value);
  searchValue.value = '';
  submitted.value = false;
};
</script>

<style scoped>
@reference "@/assets/main.css";

.wii-search {
  @apply flex items-center rounded-2xl border px-4;
  border: var(--border) solid var(--border-color);
  background: linear-gradient(to bottom, white, var(--color-base-200));
  box-shadow: 0 4px 12px rgba(143, 168, 192, 0.35);
  font-family: var(--font-neuropol);
}

.wii-search:focus-within {
  border-color: var(--color-primary);
}

.wii-search-icon {
  @apply p-1;
  color: var(--color-base-content);
  cursor: pointer;
}

.wii-search-icon:disabled {
  @apply cursor-not-allowed opacity-50;
}

.wii-search-hint {
  @apply mt-2 text-center text-sm;
  color: var(--color-base-content);
}

.wii-search-hint.wii-field-error {
  color: var(--wii-error-strong);
}
</style>
