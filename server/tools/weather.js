/**
 * 查询指定城市的实时天气（wttr.in 免费接口，无需 Key）。
 * @param {string} city 城市名称
 * @returns {Promise<string>}
 */
export async function getWeather(city) {
  if (!city) return '请提供城市名称'
  try {
    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1&lang=zh`
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return `查询失败，状态码 ${res.status}`

    const data = await res.json()
    const cur = data.current_condition?.[0]
    if (!cur) return '未获取到天气数据'

    const desc = cur.lang_zh?.[0]?.value || cur.weatherDesc?.[0]?.value || '未知'
    return `${city}当前天气：${desc}，气温 ${cur.temp_C}°C，体感 ${cur.FeelsLikeC}°C，湿度 ${cur.humidity}%，风速 ${cur.windspeedKmph} km/h`
  } catch (err) {
    return `天气查询出错: ${err.message}`
  }
}
