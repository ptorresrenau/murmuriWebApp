<template>
  <BaseModal :open="props.open" title="Enviar solicitud" size="sm" @close="emits('close')">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="onSendingRequest">
      <div>
        <label :for="messageId" class="wii-label">Mensaje</label>
        <textarea
          :id="messageId"
          ref="requestMessageRef"
          v-model.trim="requestMessageValue"
          class="textarea wii-input min-h-24 w-full"
          placeholder="Cuéntale por qué quieres hablar con esta persona"
          maxlength="200"
          data-autofocus
          :aria-invalid="messageError ? 'true' : undefined"
          :aria-describedby="messageError ? `${messageId}-error` : `${messageId}-help`"
          @blur="touched = true"
        />
        <div class="mt-1 flex items-start justify-between gap-3">
          <p v-if="messageError" :id="`${messageId}-error`" class="wii-field-error" role="alert">
            {{ messageError }}
          </p>
          <p v-else :id="`${messageId}-help`" class="text-sm text-base-content">
            Un mensaje breve ayuda a romper el hielo.
          </p>
          <span class="shrink-0 text-xs text-base-content" aria-hidden="true">
            {{ requestMessageValue.length }}/200
          </span>
        </div>
      </div>

      <p v-if="formError" class="wii-field-error text-center" role="alert">{{ formError }}</p>

      <button
        type="submit"
        class="btn wii-button mt-2"
        :disabled="isSubmitting"
        :aria-busy="isSubmitting"
      >
        <span v-if="isSubmitting" class="loading loading-spinner loading-sm" aria-hidden="true" />
        {{ isSubmitting ? 'Enviando…' : 'Enviar solicitud' }}
      </button>
    </form>
  </BaseModal>
</template>

<script lang="ts" setup>
import { computed, ref, useId, watch } from 'vue';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { useToast } from 'vue-toastification';
import { sendRequestAction } from '../actions/send-request.action';
import BaseModal from '@/modules/common/components/BaseModal.vue';

interface Props {
  open: boolean;
  idUserReceiver: string;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [];
  switchToLogin: [];
}>();

const authStore = useAuthStore();
const toast = useToast();

const messageId = useId();
const requestMessageValue = ref('');
const requestMessageRef = ref<HTMLTextAreaElement | null>(null);
const touched = ref(false);
const submitted = ref(false);
const isSubmitting = ref(false);
const formError = ref('');

const messageError = computed(() => {
  if (!submitted.value && !touched.value) return '';
  if (!requestMessageValue.value) return 'Escribe un mensaje para enviar la solicitud.';
  return '';
});

const onSendingRequest = async () => {
  submitted.value = true;
  formError.value = '';

  if (messageError.value) {
    requestMessageRef.value?.focus();
    return;
  }

  isSubmitting.value = true;

  try {
    await authStore.checkAuthStatus();

    if (!authStore.isAuthenticated) {
      emits('switchToLogin');
      emits('close');
      return;
    }

    const resp = await sendRequestAction(props.idUserReceiver, requestMessageValue.value);

    if (resp.ok) {
      toast.success(resp.message);
      emits('close');
    } else {
      formError.value = resp.message;
      toast.error(resp.message);
    }
  } catch {
    formError.value = 'No se pudo enviar la solicitud. Inténtalo de nuevo.';
    toast.error('No se pudo enviar la solicitud');
  } finally {
    isSubmitting.value = false;
  }
};

watch(
  () => props.open,
  (open) => {
    if (open) return;

    requestMessageValue.value = '';
    touched.value = false;
    submitted.value = false;
    formError.value = '';
  },
);
</script>
