import './assets/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { VueQueryPlugin } from '@tanstack/vue-query';
import Toast from 'vue-toastification';
import 'vue-toastification/dist/index.css';

import App from './App.vue';
import router from './router';
import { queryClient } from './api/queryClient';
import { setUnauthorizedHandler } from './api/murmuriApi';
import { useAuthStore } from './modules/auth/store/auth.store';

const app = createApp(App);

app.use(createPinia());
app.use(VueQueryPlugin, { queryClient });
app.use(router);
app.use(Toast);

setUnauthorizedHandler(() => {
  const authStore = useAuthStore();

  if (authStore.isAuthenticated) {
    authStore.logout();
  }

  if (router.currentRoute.value.meta.requiresAuth) {
    void router.push({ name: 'landing' });
  }
});

app.mount('#app');
