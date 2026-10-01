<template>
  <div class="flex flex-wrap gap-2 items-center">
    <span
      v-for="interest in props.profileInterests"
      :key="interest"
      class="badge badge-outline badge-lg gap-1"
    >
      {{ interest }}
      <button v-if="props.editable" class="text-xs" @click="remove(interest)">✕</button>
    </span>

    <input
      v-if="props.editable"
      v-model="draft"
      placeholder="+ interés"
      class="input input-bordered input-sm w-28"
      @keyup.enter="add"
    />

    <span v-if="!props.profileInterests.length && !props.editable" class="text-base-content/60">
      Todavía no hay intereses
    </span>
  </div>
</template>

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
