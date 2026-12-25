/**
 * 任意两种货币换算（open.er-api.com 免费接口，无需 Key）。
 * @param {number} amount 金额
 * @param {string} from   源货币代码，如 CNY / USD / EUR
 * @param {string} to     目标货币代码
 * @returns {Promise<string>}
 */
export async function convertCurrency(amount, from, to) {
  if (!amount || !from || !to) {
    return '请提供金额、源货币和目标货币代码（如 CNY、USD、EUR）'
  }
  const fromCode = String(from).toUpperCase()
  const toCode = String(to).toUpperCase()

  try {
    // 以源货币为基准查汇率，rates[目标] 就是 1 单位源货币 = ? 目标货币
    const res = await fetch(`https://api.frankfurter.app/latest?from=${fromCode}`, {
      signal: AbortSignal.timeout(10000),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return `汇率查询失败：${data.message || res.status}`
    }

    const rate = data.rates?.[toCode]
    if (rate == null) return `不支持的目标货币：${toCode}`

    const result = Number(amount) * rate
    return `${amount} ${fromCode} = ${result.toFixed(4)} ${toCode}（汇率：1 ${fromCode} = ${rate} ${toCode}）`
  } catch (err) {
    return `汇率查询出错：${err.message}`
  }
}