<template>
  <main class="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 py-16 text-center">
    <p class="wii-404" aria-hidden="true">404</p>
    <h1 class="wii-title text-4xl sm:text-5xl">Página no encontrada</h1>
    <p class="max-w-md text-base-content">
      El murmullo que buscas no existe o se ha ido a otro rincón.
    </p>
    <RouterLink to="/" class="wii-btn mt-2 inline-flex items-center gap-2">
      <span aria-hidden="true">←</span> Volver al inicio
    </RouterLink>
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";

.wii-404 {
  font-family: var(--font-space-age);
  font-size: clamp(4rem, 18vw, 9rem);
  line-height: 1;
  color: var(--color-primary);
  text-shadow: 0 8px 3px white;
}
</style>
