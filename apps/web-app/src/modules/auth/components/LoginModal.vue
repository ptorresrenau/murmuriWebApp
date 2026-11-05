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

      <h3 class="wii-title">Log In</h3>

      <div class="modal-action mt-6 flex flex-col">
        <form method="dialog" @submit.prevent="onLogin" class="flex flex-col gap-4">
          <input
            ref="mailInputRef"
            type="text"
            placeholder="Correo electrónico"
            class="input w-full wii-input"
            v-model="mailInputValue"
          />

          <input
            ref="pwdInputRef"
            type="password"
            placeholder="Contraseña"
            class="input w-full wii-input"
            v-model="pwdInputValue"
          />

          <button type="submit" class="btn wii-button mt-2">Aceptar</button>
        </form>
      </div>

      <button
        class="btn wii-redirect mt-6"
        @click="
          $emit('switchToRegister');
          $emit('close');
        "
      >
        Regístrate aquí
      </button>
    </div>
  </dialog>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { useAuthStore } from '../store/auth.store';
import { useToast } from 'vue-toastification';
import { useQueryClient } from '@tanstack/vue-query';
import { getUnreadCountsAction } from '@/modules/conversations/actions/get-unread-counts.action';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [void];
  values: [{ mail: string; pwd: string }];
  switchToRegister: [void];
}>();

const authStore = useAuthStore();
const toast = useToast();
const queryClient = useQueryClient();

const mailInputValue = ref('');
const pwdInputValue = ref('');
const mailInputRef = ref<HTMLInputElement | null>(null);
const pwdInputRef = ref<HTMLInputElement | null>(null);

const onLogin = async () => {
  if (!mailInputValue.value) {
    //foco en el elemento
    mailInputRef.value?.focus();
    return;
  }

  if (!pwdInputValue.value) {
    pwdInputRef.value?.focus();
    return;
  }

  const ok = await authStore.login(mailInputValue.value, pwdInputValue.value);

  if (ok) {
    const unreadCounts = await queryClient.fetchQuery({
      queryKey: ['unreadCounts'],
      queryFn: () => getUnreadCountsAction(),
    });

    const total = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
    if (total > 0) toast.info(`Tienes ${total} mensajes sin leer`);
    emits('close');
  } else {
    toast.error('Mail or pwd are incorrect');
  }
};
</script>
