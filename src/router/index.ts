import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { Mode } from '../types/index';
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', redirect: '/chat' },
      {
        path: 'chat',
        name: 'chat',
        component: () => import('../views/ChatView.vue'),
        meta: { title: 'AI 对话', mode: Mode.CHAT },
      },
      {
        path: 'image',
        name: 'image',
        component: () => import('../views/ChatView.vue'),
        meta: { title: 'AI 画图', mode: Mode.IMAGE },
      },
      {
        path: 'settings',
        redirect: '/settings/general',
        component: () => import('../views/settings/SettingsLayout.vue'),
        meta: { title: '设置' },
        children: [
          {
            path: 'general',
            name: 'settings-general',
            component: () => import('../views/settings/GeneralView.vue'),
            meta: { title: '通用设置' },
          },
          {
            path: 'about',
            name: 'settings-about',
            component: () => import('../views/settings/AboutView.vue'),
            meta: { title: '关于' },
          },
        ],
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/chat' },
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
