<template>
  <div :class="['flex flex-wrap items-center justify-center gap-2', { 'mb-15': !editable }]">
    <span
      v-for="interest in props.profileInterests"
      :key="interest"
      class="badge badge-lg wii-interest"
    >
      {{ interest }}

      <button v-if="props.editable" class="wii-interest-remove" @click="remove(interest)">✕</button>
    </span>

    <input
      v-if="props.editable"
      v-model="draft"
      placeholder="+ interés"
      class="input input-sm wii-interest-input"
      @keyup.enter="add"
    />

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
  color: var(--color-primary);
  box-shadow: 0 2px 6px rgba(143, 168, 192, 0.25);
  font-family: var(--font-neuropol);
}

.wii-interest-remove {
  color: var(--color-base-content);
}

.wii-interest-remove:hover {
  color: var(--color-error);
}

.wii-interest-input {
  @apply rounded-full;
  border-color: var(--color-base-300);
  background: white;
  font-family: var(--font-neuropol);
}

.wii-interest-input:focus {
  border-color: var(--color-primary);
  outline-color: var(--color-primary);
}

.wii-interest-empty {
  color: var(--color-base-content);
  opacity: 0.6;
}
</style>

<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  profileInterests: string[];
  editable?: boolean;
}
const props = defineProps<Props>();
const emit = defineEmits<{ save: [string[]] }>();

const draft = ref('');

const add = () => {
  const v = draft.value.trim();
  if (v) emit('save', [...props.profileInterests, v]);
  draft.value = '';
};

const remove = (interest: string) => {
  emit(
    'save',
    props.profileInterests.filter((i) => i != interest),
  );
};
</script>
