import axios, { AxiosError } from 'axios';
import { ElMessage } from 'element-plus';
import 'element-plus/es/components/message/style/css';

/** 后端错误返回体（尽量兼容多种格式） */
interface ApiErrorBody {
  error?: { message?: string } | string;
  message?: string;
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** 为 true 时不弹出全局错误提示，由调用方自行处理 */
    silent?: boolean;
  }
}

/**
 * 统一请求实例：
 * - baseURL 统一 /api，走 Vite 代理
 * - 请求拦截器注入 token
 * - 响应拦截器解包 data、统一错误提示
 */
const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// 请求拦截：统一注入 token（当前无登录体系，预留）
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截：成功直接返回 data，失败统一转成 Error
request.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status;
    const body = error.response?.data;

    let message = '网络异常，请稍后重试';

    if (status === 401) {
      message = '登录已过期，请重新登录';
    } else if (body) {
      if (typeof body.error === 'string') {
        message = body.error;
      } else if (body.error?.message) {
        message = body.error.message;
      } else if (body.message) {
        message = body.message;
      }
    } else if (error.code === 'ECONNABORTED') {
      message = '请求超时，请稍后重试';
    } else if (!error.response) {
      message = '无法连接服务器，请确认后端已启动';
    }

    if (!error.config?.silent) {
      ElMessage.error(message);
    }

    return Promise.reject(new Error(message));
  }
);

export default request;
