<template>
  <dialog
    ref="dialogRef"
    class="modal"
    :aria-labelledby="titleId"
    @cancel.prevent="requestClose"
    @click.self="onBackdropClick"
  >
    <div
      class="modal-box wii-modal relative max-h-[calc(100dvh-2rem)]"
      :class="sizeClass"
      role="document"
    >
      <button
        type="button"
        class="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 wii-close"
        aria-label="Cerrar ventana"
        @click="requestClose"
      >
        <span aria-hidden="true">✕</span>
      </button>

      <div class="mb-2 flex items-center gap-3 pr-10">
        <slot name="icon" />

        <h2 :id="titleId" class="wii-title min-w-0 flex-1" :class="titleClass">
          {{ title }}
        </h2>
      </div>

      <slot />
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';

interface Props {
  open: boolean;
  title?: string;
  titleClass?: string;
  size?: 'sm' | 'md' | 'lg';
  closeOnBackdrop?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  titleClass: '',
  size: 'md',
  closeOnBackdrop: true,
});

const emit = defineEmits<{ close: [] }>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const titleId = useId();

const sizeClass = computed(
  () =>
    ({
      sm: 'max-w-md',
      md: 'max-w-xl',
      lg: 'wii-modal-wide',
    })[props.size],
);

const requestClose = () => {
  emit('close');
};

const onBackdropClick = () => {
  if (props.closeOnBackdrop) requestClose();
};

/**
 * Usa el diálogo nativo: el navegador se encarga del foco atrapado,
 * de Escape y de devolver el foco al elemento que abrió el modal.
 */
const syncOpenState = async () => {
  await nextTick();

  const dialog = dialogRef.value;
  if (!dialog) return;

  if (props.open && !dialog.open) {
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  } else if (!props.open && dialog.open) {
    dialog.close();
  }
};

watch(() => props.open, syncOpenState, { immediate: true });

onBeforeUnmount(() => {
  if (dialogRef.value?.open) dialogRef.value.close();
});
</script>
