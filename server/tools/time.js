/**
 * 获取当前日期和时间（北京时间）。
 * @returns {string}
 */
export function getCurrentTime() {
  const now = new Date()
  const formatted = now.toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'long',
  })
  return `当前时间：${formatted}（北京时间）`
}
