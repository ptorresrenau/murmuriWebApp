import { useIntervalFn } from '@vueuse/core';
import { ref } from 'vue';

/**
 * Ref con la hora actual que se actualiza periódicamente.
 * Sirve para que las cuentas atrás (expiración de solicitudes/conversaciones)
 * se refresquen solas sin recargar la página.
 */
export const useNow = (intervalMs = 30_000) => {
  const now = ref(Date.now());

  useIntervalFn(() => {
    now.value = Date.now();
  }, intervalMs);

  return now;
};
