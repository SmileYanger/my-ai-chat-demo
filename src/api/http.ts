import type { AxiosRequestConfig } from 'axios';
import request from './request';

// 说明：响应拦截器已把 AxiosResponse 解包为 data，
// 因此这里用断言把返回类型收敛为业务数据类型 T。
export function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return request.get(url, config) as unknown as Promise<T>;
}

export function post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  return request.post(url, data, config) as unknown as Promise<T>;
}
