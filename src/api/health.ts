/** 后端 /api/health 返回的数据结构 */
export interface HealthInfo {
  status: string
  service: string
  uptime: number // 秒
  time: string
  config: {
    model: string
    port: number
    hasKey: boolean
  }
}

/**
 * 拉取后端健康状态。带 5 秒超时，避免后端挂起时前端一直等。
 * @returns 正常返回 HealthInfo；失败（超时/非200/网络错误）返回 null
 */
export async function fetchHealth(): Promise<HealthInfo | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  try {
    const res = await fetch('/api/health', { signal: controller.signal })
    if (!res.ok) return null
    return (await res.json()) as HealthInfo
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
