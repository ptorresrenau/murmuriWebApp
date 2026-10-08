<template>
  <section class="wii-hero">
    <h1 class="wii-title">Murmuri</h1>

    <p class="wii-description">Un pequeño rincón para compartir ideas, historias y murmullos.</p>
  </section>
</template>

<style scoped>
@reference "@/assets/main.css";

.wii-hero {
  @apply flex flex-col items-center justify-center gap-4 px-6 py-16 text-center;
}

.wii-title {
  @apply text-6xl font-black  sm:text-8xl;
  font-family: var(--font-flux);
  color: var(--color-primary);
  text-shadow: 0 10px 4px #ffff;
}

.wii-description {
  @apply mt-5 max-w-xl leading-relaxed;
  font-family: var(--font-flux);

  color: var(--color-base-content);
  opacity: 0.7;
}
</style>
