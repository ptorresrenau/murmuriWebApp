import AppLayout from '@/AppLayout.vue';
import isAuthenticatedGuard from '@/modules/auth/guards/is-authenticated.guard';
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      redirect: { name: 'landing' },
      component: AppLayout,
      children: [
        {
          path: 'landing',
          name: 'landing',
          component: () => import('@/modules/landing/views/LandingView.vue'),
        },
        {
          path: 'profile/:idUser',
          props: true,
          name: 'public-profile',
          component: () => import('@/modules/profile/views/PublicProfileView.vue'),
        },
        {
          path: 'myProfile',
          name: 'my-profile',
          meta: { requiresAuth: true },
          beforeEnter: [isAuthenticatedGuard],
          component: () => import('@/modules/profile/views/MyProfileView.vue'),
        },
        {
          path: '/:pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/modules/landing/views/NotFoundView.vue'),
        },
      ],
    },
  ],
});

export default router;
