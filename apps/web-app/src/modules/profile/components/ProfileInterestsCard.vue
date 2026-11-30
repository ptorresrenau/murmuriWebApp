<template>
  <div :class="['flex flex-wrap items-center justify-center gap-2', { 'mb-15': !props.editable }]">
    <span
      v-for="interest in props.profileInterests"
      :key="interest"
      class="badge badge-lg wii-interest"
    >
      {{ interest }}

      <button
        v-if="props.editable"
        type="button"
        class="wii-interest-remove"
        :aria-label="`Eliminar interés ${interest}`"
        @click="remove(interest)"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </span>

    <template v-if="props.editable">
      <label :for="interestInputId" class="sr-only">Añadir interés</label>
      <input
        :id="interestInputId"
        v-model="draft"
        type="text"
        maxlength="30"
        placeholder="+ interés"
        class="input input-sm wii-interest-input"
        @keyup.enter="add"
      />
    </template>

    <span v-if="!props.profileInterests.length && !props.editable" class="wii-interest-empty">
      Todavía no hay intereses
    </span>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.wii-interest {
  @apply rounded-full border;
  border-color: var(--color-base-300);
  background: linear-gradient(to bottom, white, var(--color-base-200));
  color: var(--wii-primary-strong);
  box-shadow: 0 2px 6px rgba(143, 168, 192, 0.25);
  font-family: var(--font-neuropol);
}

.wii-interest-remove {
  color: var(--color-base-content);
}

.wii-interest-remove:hover {
  color: var(--wii-error-strong);
}

.wii-interest-input {
  @apply rounded-full;
  border-color: var(--color-base-300);
  background: white;
  font-family: var(--font-neuropol);
}

.wii-interest-input:focus {
  border-color: var(--color-primary);
  outline-color: var(--wii-primary-strong);
}

.wii-interest-empty {
  color: var(--color-base-content);
  opacity: 0.8;
}
</style>

<script setup lang="ts">
import { ref, useId } from 'vue';

interface Props {
  profileInterests: string[];
  editable?: boolean;
}
const props = defineProps<Props>();
const emit = defineEmits<{ save: [string[]] }>();

const interestInputId = useId();
const draft = ref('');

const add = () => {
  const value = draft.value.trim();
  if (value) emit('save', [...props.profileInterests, value]);
  draft.value = '';
};

const remove = (interest: string) => {
  emit(
    'save',
    props.profileInterests.filter((item) => item !== interest),
  );
};
</script>
