<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box wii-modal">
      <button
        @click="$emit('close')"
        type="button"
        class="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 wii-close"
      >
        ✕
      </button>

      <h3 class="wii-title">Register</h3>

      <div class="modal-action mt-6 flex flex-col w-full">
        <form method="dialog" @submit.prevent="onRegister" class="flex flex-col gap-4 w-full">
          <input
            ref="mailInputRef"
            type="text"
            placeholder="Correo electrónico"
            class="input wii-input w-full"
            v-model="mailInputValue"
          />

          <input
            ref="nameInputRef"
            type="text"
            placeholder="Nombre completo"
            class="input wii-input w-full"
            v-model="nameInputValue"
          />

          <input
            ref="pwdInputRef"
            type="password"
            placeholder="Contraseña"
            class="input wii-input w-full"
            v-model="pwdInputValue"
          />

          <button type="submit" class="btn wii-button mt-2">Aceptar</button>
        </form>
      </div>

      <button
        class="btn wii-redirect mt-6"
        @click="
          $emit('switchToLogin');
          $emit('close');
        "
      >
        LogIn aquí
      </button>
    </div>
  </dialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue';
import { useAuthStore } from '../store/auth.store';
import { useToast } from 'vue-toastification';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [void];
  values: [{ mail: string; pwd: string }];
  switchToLogin: [void];
}>();

const authStore = useAuthStore();
const toast = useToast();

const mailInputValue = ref('');
const pwdInputValue = ref('');
const nameInputValue = ref('');
const mailInputRef = ref<HTMLInputElement | null>(null);
const pwdInputRef = ref<HTMLInputElement | null>(null);
const nameInputRef = ref<HTMLInputElement | null>(null);

const onRegister = async () => {
  if (!mailInputValue.value) {
    //foco en el elemento
    mailInputRef.value?.focus();
    return;
  }

  if (!pwdInputValue.value) {
    pwdInputRef.value?.focus();
    return;
  }

  if (!nameInputValue.value) {
    nameInputRef.value?.focus();
    return;
  }

  const ok = await authStore.register(
    mailInputValue.value,
    nameInputValue.value,
    pwdInputValue.value,
  );

  if (ok) {
    toast.info('Usuario creado correctamente');
    emits('switchToLogin');
  } else {
    toast.error('Algo ha ido mal');
  }
};
</script>
