import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import DefaultLayout from '../layouts/DefaultLayout.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      {
        path: '',
        name: 'chat',
        component: () => import('../views/ChatView.vue'),
        meta: { title: 'AI 对话' },
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('../views/SettingsView.vue'),
        meta: { title: '设置' },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 全局前置守卫：统一维护页面标题（企业项目里通常还会在这里做鉴权）
router.beforeEach((to) => {
  const title = to.meta.title as string | undefined;
  document.title = title ? `${title} · AI Chat` : 'AI Chat';
});

export default router;
