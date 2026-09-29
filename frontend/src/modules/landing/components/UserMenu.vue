<template>
  <ul class="menu bg-base-200 rounded-box w-56">
    <li>
      <details close>
        <summary>
          <slot />
        </summary>
        <ul>
          <li><RouterLink to="/myProfile">Mi perfil</RouterLink></li>
          <li><button @click="emit('logout')">Cerrar sesión</button></li>
        </ul>
      </details>
    </li>
  </ul>
</template>

<script setup lang="ts">
const emit = defineEmits(['logout']);
</script>
