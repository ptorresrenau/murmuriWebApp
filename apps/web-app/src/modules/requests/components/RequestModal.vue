<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box wii-modal flex flex-col items-center">
      <button
        @click="$emit('close')"
        type="button"
        class="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 wii-close"
      >
        ✕
      </button>

      <h3 class="wii-title">Enviar solicitud</h3>

      <div class="modal-action mt-6 w-full">
        <form method="dialog" @submit.prevent="onSendingRequest" class="flex w-full flex-col gap-4">
          <input
            ref="requestMessageRef"
            v-model="requestMessageValue"
            type="text"
            placeholder="Pequeño mensaje"
            class="input w-full wii-input"
          />

          <button type="submit" class="btn wii-button mt-2">Aceptar</button>
        </form>
      </div>
    </div>
  </dialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { useToast } from 'vue-toastification';
import { sendRequestAction } from '../actions/send-request.action';

interface Props {
  open: boolean;
  idUserReceiver: string;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [void];
  switchToLogin: [void];
}>();

const authStore = useAuthStore();
const toast = useToast();

const requestMessageValue = ref('');
const requestMessageRef = ref<HTMLInputElement | null>(null);

const onSendingRequest = async () => {
  if (!requestMessageValue.value) {
    //foco en el elemento
    requestMessageRef.value?.focus();
    return;
  }

  await authStore.checkAuthStatus();
  if (!authStore.isAuthenticated) {
    emits('switchToLogin');
    return;
  }

  try {
    const resp = await sendRequestAction(props.idUserReceiver, requestMessageValue.value);

    if (resp.ok) {
      toast.success(resp.message);
      emits('close');
    } else {
      toast.error(resp.message);
    }
  } catch (error) {
    toast.error(error);
  }
};
</script>
