<template>
  <video autoplay muted loop playsinline class="absolute inset-0 w-full h-full object-cover -z-10">
    <source src="@/assets/background-video.mp4" type="video/mp4" />
  </video>
  <router-view v-slot="{ Component }">
    <Transition name="fade" mode="out-in">
      <component :is="Component" />
    </Transition>
  </router-view>
</template>
<script setup lang="ts"></script>
