<template>
  <div class="flex items-center gap-2">
    <h2 v-if="!isEditing" class="text-2xl font-bold">
      {{ props.profileFullName || 'Sin nombre' }}
    </h2>
    <input
      v-else
      v-model="draft"
      class="input input-bordered input-sm w-full max-w-xs"
      @keyup.enter="save"
      @keyup.esc="cancel"
    />

    <button
      v-if="props.editable"
      class="btn btn-ghost btn-xs"
      @click="isEditing ? save() : start()"
    >
      {{ isEditing ? '✓' : '✏️' }}
    </button>
  </div>
</template>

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
