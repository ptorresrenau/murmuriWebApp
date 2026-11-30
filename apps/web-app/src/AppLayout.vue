<template>
  <video
    autoplay
    muted
    loop
    playsinline
    aria-hidden="true"
    tabindex="-1"
    class="absolute inset-0 -z-10 h-full w-full object-cover"
  >
    <source src="@/assets/background-video.mp4" type="video/mp4" />
  </video>
  <router-view v-slot="{ Component }">
    <Transition name="fade" mode="out-in">
      <component :is="Component" />
    </Transition>
  </router-view>
</template>
<script setup lang="ts"></script>
