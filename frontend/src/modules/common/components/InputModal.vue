<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box">
      <h3 class="text-lg font-bold">{{ props.title }}</h3>
      <p class="py-4">Press ESC key or click the button below to close</p>
      <div class="modal-action flex flex-col mt-5">
        <form method="dialog" @submit.prevent="submitValue">
          <input
            ref="inputRef"
            type="text"
            placeholder="Nombre del proyecto"
            class="input input-bordered input-primary w-full flex-1"
            v-model="inputValue"
          />
          <!-- if there is a button in form, it will close the modal -->
          <div class="flex justify-end mt-5">
            <button @click="$emit('close')" type="button" class="btn mr-4">Close</button>
            <button type="submit" class="btn btn-primary">Aceptar</button>
          </div>
        </form>
      </div>
    </div>
  </dialog>

  <!-- <div class="modal-backdrop fixed top-0 left-0 z-10 bg-black opacity-50 w-screen h-screen"></div> -->
</template>
<script lang="ts" setup>
import { ref, watch } from 'vue';

interface Props {
  open: boolean;
  title: string;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [void];
  value: [text: string];
}>();

const inputValue = ref('');
const inputRef = ref<HTMLInputElement | null>(null);

//No FUNCIONA PERO BUENO
watch(props, ({ open }) => {
  if (open) {
    inputRef.value?.focus;
  }
});

const submitValue = () => {
  console.log(inputValue.value);
  if (!inputValue.value) {
    //foco en el elemento
    inputRef.value?.focus();
    return;
  }
  emits('value', inputValue.value.trim());
  emits('close');

  inputValue.value = '';
};
</script>
