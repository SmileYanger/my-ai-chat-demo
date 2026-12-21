import { get } from './http';

/** 后端 /api/health 返回的数据结构 */
export interface HealthInfo {
  status: string;
  service: string;
  uptime: number; // 秒
  time: string;
  config: {
    model: string;
    port: number;
    hasKey: boolean;
  };
}

/**
 * 拉取后端健康状态。
 * 轮询场景不弹全局提示（silent），失败统一返回 null。
 */
export async function fetchHealth(): Promise<HealthInfo | null> {
  try {
    return await get<HealthInfo>('/health', { timeout: 50000, silent: true });
  } catch {
    return null;
  }
}
