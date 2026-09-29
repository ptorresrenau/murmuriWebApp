import AppLayout from '@/AppLayout.vue';
import isAuthenticatedGuard from '@/modules/auth/guards/is-authenticated.guard';
import isNotAuthenticatedGuard from '@/modules/auth/guards/is-not-authenticated.guard';
import LandingView from '@/modules/landing/views/LandingView.vue';
import ProjectsLayout from '@/modules/projects/layouts/ProjectsLayout.vue';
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
          beforeEnter: [isAuthenticatedGuard],
          component: () => import('@/modules/profile/views/MyProfileView.vue'),
        },
        {
          path: 'projects',
          name: 'projects',
          beforeEnter: [isNotAuthenticatedGuard],
          component: () => import('@/modules/projects/views/ProjectsView.vue'),
        },
        {
          path: 'project/:id',
          props: true,
          name: 'project',
          component: () => import('@/modules/projects/views/ProjectView.vue'),
        },
        {
          path: '/:pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/modules/landing/views/LandingView.vue'),
        },
      ],
    },
  ],
});

export default router;
