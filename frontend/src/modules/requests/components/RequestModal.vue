<template>
  <dialog class="modal" :open="props.open">
    <div class="modal-box flex flex-col items-center">
      <h3 class="text-lg font-bold">Enviar solicitud</h3>
      <div class="modal-action flex flex-col mt-5">
        <form method="dialog" @submit.prevent="onSendingRequest">
          <button
            @click="$emit('close')"
            type="button"
            class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
          >
            ✕
          </button>
          <input
            ref="requestMessageRef"
            type="text"
            placeholder="Pequeño mensaje"
            class="input input-bordered input-primary w-full flex-1"
            v-model="requestMessageValue"
          />

          <!-- if there is a button in form, it will close the modal -->
          <div class="flex justify-end mt-5">
            <button type="submit" class="btn btn-primary">Aceptar</button>
          </div>
        </form>
      </div>

      <div class="mt-6 text-blue-500 hover:text-blue-100 text-center">
        <button
          @click="
            $emit('switchToLogin');
            $emit('close');
          "
        >
          Regístrate aquí
        </button>
      </div>
    </div>
  </dialog>

  <!-- <div class="modal-backdrop fixed top-0 left-0 z-10 bg-black opacity-50 w-screen h-screen"></div> -->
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
  values: [{ requestMessage: string }];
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
  //const ok = await authStore.login(mailInputValue.value, pwdInputValue.value);

  //   if (ok) {
  //     emits('close');
  //   } else {
  //     toast.error('Mail or pwd are incorrect');
  //   }
};
</script>
