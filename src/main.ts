import App from './App.vue';
import router from './router';

// 全局样式统一入口
import './styles/index.css';
const pinia = createPinia();

createApp(App).use(pinia).use(router).mount('#app');