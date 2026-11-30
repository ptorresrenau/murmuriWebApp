<template>
  <div class="wii-menu">
    <ul class="menu wii-menu-list">
      <li>
        <details>
          <summary class="wii-menu-summary">
            <slot />
          </summary>

          <ul class="wii-menu-items">
            <li>
              <RouterLink to="/myProfile">Mi perfil</RouterLink>
            </li>

            <li>
              <button type="button" @click="emit('logout')">Cerrar sesión</button>
            </li>
          </ul>
        </details>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ logout: [] }>();
</script>
