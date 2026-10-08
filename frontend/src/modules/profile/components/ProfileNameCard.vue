<template>
  <div class="flex flex-col items-center">
    <h2 v-if="!isEditing" class="wii-name">
      {{ props.profileFullName || 'Sin nombre' }}
    </h2>
    <input
      v-else
      v-model="draft"
      class="input input-sm wii-input"
      @keyup.enter="save"
      @keyup.esc="cancel"
    />
    <button
      v-if="props.editable"
      class="btn btn-sm btn-ghost wii-edit"
      @click="isEditing ? save() : start()"
    >
      {{ isEditing ? '✓' : '✏️' }}
    </button>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.wii-name {
  @apply text-2xl font-bold mt-10  self-center-safe;
  font-family: var(--font-flux);
  color: var(--color-primary);

  text-shadow: 0 1px 3px rgba(143, 168, 192, 0.3);
}

.wii-input {
  @apply rounded-xl text-2xl font-bold mt-10  w-auto;
  width: fit-content;
  border-color: var(--color-base-300);
  background: linear-gradient(to bottom, white, var(--color-base-200));
  font-family: var(--font-flux);
}

.wii-edit {
  @apply rounded-xl;
  color: var(--color-primary);
  border-color: var(--color-base-300);
}
</style>

<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  profileFullName: string;
  editable?: boolean;
}
const props = defineProps<Props>();
const emit = defineEmits<{ save: [name: string] }>();

const isEditing = ref(false);
const draft = ref('');

const start = () => {
  draft.value = props.profileFullName;
  isEditing.value = true;
};
const cancel = () => (isEditing.value = false);
const save = () => {
  isEditing.value = false;
  if (draft.value !== props.profileFullName) emit('save', draft.value);
};
</script>
