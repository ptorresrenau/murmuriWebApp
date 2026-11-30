<template>
  <BaseModal :open="props.open" title="Iniciar sesión" size="sm" @close="emits('close')">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="onLogin">
      <div>
        <label :for="mailId" class="wii-label">Correo electrónico</label>
        <input
          :id="mailId"
          ref="mailInputRef"
          v-model.trim="mailInputValue"
          type="email"
          inputmode="email"
          autocomplete="email"
          class="input w-full wii-input"
          placeholder="tu@correo.com"
          data-autofocus
          :aria-invalid="mailError ? 'true' : undefined"
          :aria-describedby="mailError ? mailErrorId : undefined"
          @blur="touched.mail = true"
        />
        <p v-if="mailError" :id="mailErrorId" class="wii-field-error" role="alert">
          {{ mailError }}
        </p>
      </div>

      <div>
        <label :for="pwdId" class="wii-label">Contraseña</label>
        <input
          :id="pwdId"
          ref="pwdInputRef"
          v-model="pwdInputValue"
          type="password"
          autocomplete="current-password"
          class="input w-full wii-input"
          placeholder="Tu contraseña"
          :aria-invalid="pwdError ? 'true' : undefined"
          :aria-describedby="pwdError ? pwdErrorId : undefined"
          @blur="touched.pwd = true"
        />
        <p v-if="pwdError" :id="pwdErrorId" class="wii-field-error" role="alert">
          {{ pwdError }}
        </p>
      </div>

      <p v-if="formError" class="wii-field-error text-center" role="alert">{{ formError }}</p>

      <button
        type="submit"
        class="btn wii-button mt-2"
        :disabled="isSubmitting"
        :aria-busy="isSubmitting"
      >
        <span v-if="isSubmitting" class="loading loading-spinner loading-sm" aria-hidden="true" />
        {{ isSubmitting ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>

    <button type="button" class="btn wii-redirect mt-6 w-full" @click="switchToRegister">
      ¿No tienes cuenta? Regístrate
    </button>
  </BaseModal>
</template>

<script lang="ts" setup>
import { computed, reactive, ref, useId, watch } from 'vue';
import { useAuthStore } from '../store/auth.store';
import { useToast } from 'vue-toastification';
import { useQueryClient } from '@tanstack/vue-query';
import { getUnreadCountsAction } from '@/modules/conversations/actions/get-unread-counts.action';
import BaseModal from '@/modules/common/components/BaseModal.vue';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [];
  switchToRegister: [];
}>();

const authStore = useAuthStore();
const toast = useToast();
const queryClient = useQueryClient();

const baseId = useId();
const mailId = `${baseId}-mail`;
const pwdId = `${baseId}-pwd`;
const mailErrorId = `${baseId}-mail-error`;
const pwdErrorId = `${baseId}-pwd-error`;

const mailInputValue = ref('');
const pwdInputValue = ref('');
const mailInputRef = ref<HTMLInputElement | null>(null);
const pwdInputRef = ref<HTMLInputElement | null>(null);

const touched = reactive({ mail: false, pwd: false });
const submitted = ref(false);
const isSubmitting = ref(false);
const formError = ref('');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mailError = computed(() => {
  if (!submitted.value && !touched.mail) return '';
  if (!mailInputValue.value) return 'Introduce tu correo electrónico.';
  if (!emailPattern.test(mailInputValue.value)) return 'Introduce un correo válido.';
  return '';
});

const pwdError = computed(() => {
  if (!submitted.value && !touched.pwd) return '';
  if (!pwdInputValue.value) return 'Introduce tu contraseña.';
  return '';
});

const onLogin = async () => {
  submitted.value = true;
  formError.value = '';

  if (mailError.value) {
    mailInputRef.value?.focus();
    return;
  }

  if (pwdError.value) {
    pwdInputRef.value?.focus();
    return;
  }

  isSubmitting.value = true;

  try {
    const ok = await authStore.login(mailInputValue.value, pwdInputValue.value);

    if (!ok) {
      formError.value = 'Correo o contraseña incorrectos.';
      toast.error('Correo o contraseña incorrectos');
      return;
    }

    // El login ya ha tenido éxito: un fallo al contar mensajes no debe mostrarse
    // como error de inicio de sesión.
    try {
      const unreadCounts = await queryClient.fetchQuery({
        queryKey: ['unreadCounts'],
        queryFn: () => getUnreadCountsAction(),
      });

      const total = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
      if (total > 0) toast.info(`Tienes ${total} mensajes sin leer`);
    } catch {
      // El contador se reintentará al abrir las conversaciones.
    }

    emits('close');
  } catch {
    formError.value = 'No se pudo iniciar sesión. Inténtalo de nuevo.';
    toast.error('No se pudo iniciar sesión');
  } finally {
    isSubmitting.value = false;
  }
};

const switchToRegister = () => {
  emits('switchToRegister');
  emits('close');
};

watch(
  () => props.open,
  (open) => {
    if (open) return;

    pwdInputValue.value = '';
    submitted.value = false;
    touched.mail = false;
    touched.pwd = false;
    formError.value = '';
  },
);
</script>
