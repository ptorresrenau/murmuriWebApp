<template>
  <div class="flex flex-col items-center">
    <h2 v-if="!isEditing" class="wii-name">
      {{ props.profileFullName || 'Sin nombre' }}
    </h2>

    <template v-else>
      <label :for="nameId" class="sr-only">Nombre completo</label>
      <input
        :id="nameId"
        ref="nameInput"
        v-model="draft"
        type="text"
        maxlength="60"
        autocomplete="name"
        class="input input-sm wii-input wii-name-input"
        @keyup.enter="save"
        @keyup.esc="cancel"
      />
    </template>

    <button
      v-if="props.editable"
      type="button"
      class="btn btn-sm btn-ghost wii-edit"
      :aria-label="isEditing ? 'Guardar nombre' : 'Editar nombre'"
      :title="isEditing ? 'Guardar nombre' : 'Editar nombre'"
      @click="isEditing ? save() : start()"
    >
      <span aria-hidden="true">{{ isEditing ? '✓' : '✏️' }}</span>
    </button>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.wii-name {
  @apply mt-10 self-center-safe text-2xl font-bold;
  font-family: var(--font-space-age);
  color: var(--wii-primary-strong);

  text-shadow: 0 1px 3px rgba(143, 168, 192, 0.3);
}

.wii-name-input {
  @apply mt-10 w-auto rounded-xl text-2xl font-bold;
  width: fit-content;
  font-family: var(--font-space-age);
}

.wii-edit {
  @apply rounded-xl;
  color: var(--wii-primary-strong);
  border-color: var(--color-base-300);
}
</style>

<script setup lang="ts">
import { nextTick, ref, useId, watch } from 'vue';

interface Props {
  profileFullName: string;
  editable?: boolean;
}
const props = defineProps<Props>();
const emit = defineEmits<{ save: [name: string] }>();

const nameId = useId();
const nameInput = ref<HTMLInputElement | null>(null);
const isEditing = ref(false);
const draft = ref('');

const start = () => {
  draft.value = props.profileFullName;
  isEditing.value = true;
};

const cancel = () => {
  draft.value = props.profileFullName;
  isEditing.value = false;
};

const save = () => {
  const trimmedName = draft.value.trim();

  if (!trimmedName || trimmedName === props.profileFullName) {
    cancel();
    return;
  }

  isEditing.value = false;
  emit('save', trimmedName);
};

watch(isEditing, async (editing) => {
  if (!editing) return;

  await nextTick();
  nameInput.value?.focus();
  nameInput.value?.select();
});
</script>
