<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box flex flex-col items-center">
      <h3 class="text-lg font-bold">Log In</h3>
      <div class="modal-action flex flex-col mt-5">
        <form method="dialog" @submit.prevent="submitValues">
          <button
            @click="$emit('close')"
            type="button"
            class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
          >
            ✕
          </button>
          <input
            ref="mailInputRef"
            type="text"
            placeholder="Correo electrónico"
            class="input input-bordered input-primary w-full flex-1"
            v-model="mailInputValue"
          />

          <input
            ref="pwdInputRef"
            type="text"
            placeholder="Contraseña"
            class="input input-bordered input-primary w-full flex-1"
            v-model="pwdInputValue"
          />
          <!-- if there is a button in form, it will close the modal -->
          <div class="flex justify-end mt-5">
            <button type="submit" class="btn btn-primary">Aceptar</button>
          </div>
        </form>
      </div>
    </div>
  </dialog>

  <!-- <div class="modal-backdrop fixed top-0 left-0 z-10 bg-black opacity-50 w-screen h-screen"></div> -->
</template>
<script lang="ts" setup>
import { ref } from 'vue';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [void];
  values: [{ mail: string; pwd: string }];
}>();

const mailInputValue = ref('');
const pwdInputValue = ref('');
const mailInputRef = ref<HTMLInputElement | null>(null);
const pwdInputRef = ref<HTMLInputElement | null>(null);

const submitValues = () => {
  if (!mailInputValue.value) {
    //foco en el elemento
    mailInputRef.value?.focus();
    return;
  }

  if (!pwdInputValue.value) {
    pwdInputRef.value?.focus();
    return;
  }
  emits('values', {
    mail: mailInputValue.value.trim(),
    pwd: pwdInputValue.value.trim(),
  });
  emits('close');

  mailInputValue.value = '';
  pwdInputValue.value = '';
};
</script>
