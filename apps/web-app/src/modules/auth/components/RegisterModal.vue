<template>
  <BaseModal :open="props.open" title="Crear cuenta" size="sm" @close="emits('close')">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="onRegister">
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
        <label :for="nameId" class="wii-label">Nombre completo</label>
        <input
          :id="nameId"
          ref="nameInputRef"
          v-model.trim="nameInputValue"
          type="text"
          autocomplete="name"
          class="input w-full wii-input"
          placeholder="Cómo quieres que te llamen"
          :aria-invalid="nameError ? 'true' : undefined"
          :aria-describedby="nameError ? nameErrorId : undefined"
          @blur="touched.name = true"
        />
        <p v-if="nameError" :id="nameErrorId" class="wii-field-error" role="alert">
          {{ nameError }}
        </p>
      </div>

      <div>
        <label :for="pwdId" class="wii-label">Contraseña</label>
        <input
          :id="pwdId"
          ref="pwdInputRef"
          v-model="pwdInputValue"
          type="password"
          autocomplete="new-password"
          class="input w-full wii-input"
          placeholder="Al menos 6 caracteres"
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
        {{ isSubmitting ? 'Creando cuenta…' : 'Crear cuenta' }}
      </button>
    </form>

    <button type="button" class="btn wii-redirect mt-6 w-full" @click="switchToLogin">
      ¿Ya tienes cuenta? Inicia sesión
    </button>
  </BaseModal>
</template>

<script lang="ts" setup>
import { computed, reactive, ref, useId, watch } from 'vue';
import { useAuthStore } from '../store/auth.store';
import { useToast } from 'vue-toastification';
import BaseModal from '@/modules/common/components/BaseModal.vue';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emits = defineEmits<{
  close: [];
  switchToLogin: [];
}>();

const authStore = useAuthStore();
const toast = useToast();

const baseId = useId();
const mailId = `${baseId}-mail`;
const nameId = `${baseId}-name`;
const pwdId = `${baseId}-pwd`;
const mailErrorId = `${baseId}-mail-error`;
const nameErrorId = `${baseId}-name-error`;
const pwdErrorId = `${baseId}-pwd-error`;

const mailInputValue = ref('');
const pwdInputValue = ref('');
const nameInputValue = ref('');
const mailInputRef = ref<HTMLInputElement | null>(null);
const pwdInputRef = ref<HTMLInputElement | null>(null);
const nameInputRef = ref<HTMLInputElement | null>(null);

const touched = reactive({ mail: false, name: false, pwd: false });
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

const nameError = computed(() => {
  if (!submitted.value && !touched.name) return '';
  if (!nameInputValue.value) return 'Introduce tu nombre.';
  if (nameInputValue.value.length < 2) return 'El nombre es demasiado corto.';
  return '';
});

const pwdError = computed(() => {
  if (!submitted.value && !touched.pwd) return '';
  if (!pwdInputValue.value) return 'Introduce una contraseña.';
  if (pwdInputValue.value.length < 6) return 'Usa al menos 6 caracteres.';
  return '';
});

const onRegister = async () => {
  submitted.value = true;
  formError.value = '';

  if (mailError.value) {
    mailInputRef.value?.focus();
    return;
  }

  if (nameError.value) {
    nameInputRef.value?.focus();
    return;
  }

  if (pwdError.value) {
    pwdInputRef.value?.focus();
    return;
  }

  isSubmitting.value = true;

  try {
    const ok = await authStore.register(
      mailInputValue.value,
      nameInputValue.value,
      pwdInputValue.value,
    );

    if (!ok) {
      formError.value = 'No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.';
      toast.error('No se pudo crear la cuenta');
      return;
    }

    toast.info('Cuenta creada correctamente');
    emits('close');
  } catch {
    formError.value = 'No se pudo crear la cuenta. Inténtalo de nuevo.';
    toast.error('No se pudo crear la cuenta');
  } finally {
    isSubmitting.value = false;
  }
};

const switchToLogin = () => {
  emits('switchToLogin');
  emits('close');
};

watch(
  () => props.open,
  (open) => {
    if (open) return;

    pwdInputValue.value = '';
    submitted.value = false;
    touched.mail = false;
    touched.name = false;
    touched.pwd = false;
    formError.value = '';
  },
);
</script>
