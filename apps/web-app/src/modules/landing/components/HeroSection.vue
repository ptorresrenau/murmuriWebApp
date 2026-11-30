<template>
  <section class="wii-hero">
    <h1 class="wii-title">Murmuri</h1>

    <p class="wii-description">Un pequeño rincón para compartir ideas, historias y murmullos.</p>
  </section>
</template>

<style scoped>
@reference "@/assets/main.css";

.wii-hero {
  @apply flex w-full flex-col items-center justify-center gap-4 px-6 py-16 text-center;
}

.wii-title {
  @apply text-5xl font-black sm:text-7xl lg:text-8xl;
  font-family: var(--font-space-age);
  color: var(--color-primary);
  text-shadow: 0 10px 4px #fff;
}

.wii-description {
  @apply mt-5 max-w-xl leading-relaxed;
  font-family: var(--font-space-age);
  color: var(--color-base-content);
}
</style>
