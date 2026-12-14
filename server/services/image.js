import config from '../config.js'

/**
 * 调用上游图片生成接口。
 * @param {string} prompt 画面描述
 * @param {number} count 生成数量
 * @returns {Promise<Array<{url:string, revised_prompt:string}>>}
 * @throws {Error & {status?:number, data?:unknown}} 上游错误时抛出
 */
export async function generateImage(prompt, count = 1) {
  const upstream = await fetch(`${config.BASE}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.KEY}`,
    },
    body: JSON.stringify({
      model: 'cogview-3-flash',
      prompt,
      n: Math.min(Number(count) || 1, 4),
      size: '1024x768',
    }),
  })

  const data = await upstream.json()

  if (!upstream.ok) {
    const err = new Error(data?.error?.message || `上游错误 ${upstream.status}`)
    err.status = upstream.status
    err.data = data
    throw err
  }

  return (data.data || []).map((item) => ({
    url: item.url,
    revised_prompt: item.revised_prompt || prompt,
  }))
}
