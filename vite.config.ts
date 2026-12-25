import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';

export default defineConfig({
  base: '/my-ai-chat-demo/', // ← 加这一行，值是 /仓库名/
  plugins: [
    vue(),
    // Vue DevTools 内嵌版：开发时页面左下角出现悬浮入口，可检查组件/Pinia/路由
    // 仅在 vite dev 下生效，build 产物不会包含
    vueDevTools(),
    // 自动引入 Vue / Pinia / Vue Router API 与 src/stores 下的 store
    AutoImport({
      imports: ['vue', 'pinia', 'vue-router'],
      dirs: ['src/stores'],
      resolvers: [ElementPlusResolver()],
      dts: 'src/auto-imports.d.ts',
    }),
    // 自动引入 Element Plus 组件（按需加载，含样式）
    Components({
      resolvers: [ElementPlusResolver()],
      dts: 'src/components.d.ts',
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
