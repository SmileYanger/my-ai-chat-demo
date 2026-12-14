import App from './App.vue';
import router from './router';

// 全局样式统一入口
import './styles/index.css';

createApp(App).use(createPinia()).use(router).mount('#app');
