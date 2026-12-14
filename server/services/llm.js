import config from '../config.js'
import { toolDefinitions } from '../tools/index.js'

/**
 * 执行单轮流式对话，封装「请求上游 + 解析 SSE + 累积文本/工具调用」。
 * 通过回调把文本增量实时推给调用方（路由层负责写给前端）。
 *
 * @param {Array} messages 对话历史
 * @param {{ onDelta?: (c:string)=>void, onToolCall?: (tc:object)=>void }} callbacks
 * @returns {Promise<{ ok:boolean, status?:number, errorText?:string, finishReason?:string, fullContent:string, toolCalls:object[] }>}
 */
export async function streamChatRound(messages, callbacks = {}) {
  const { onDelta, onToolCall } = callbacks

  const upstream = await fetch(`${config.BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.KEY}`,
    },
    body: JSON.stringify({
      model: config.MODEL,
      messages,
      tools: toolDefinitions,
      tool_choice: 'auto',
      temperature: 0.3,
      stream: true,
    }),
  })

  if (!upstream.ok) {
    const errText = await upstream.text()
    return { ok: false, status: upstream.status, errorText: errText }
  }

  const reader = upstream.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullContent = ''
  /** 累积的 tool_calls，按 index 合并 */
  const toolCallMap = new Map()
  let finishReason = null

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      const t = line.trim()
      if (!t.startsWith('data:')) continue
      const payload = t.slice(5).trim()
      if (payload === '[DONE]') continue

      let chunk
      try {
        chunk = JSON.parse(payload)
      } catch {
        continue
      }

      const choice = chunk.choices?.[0]
      if (!choice) continue
      if (choice.finish_reason) finishReason = choice.finish_reason

      const delta = choice.delta
      if (!delta) continue

      // 普通文本增量 → 实时推给前端
      if (delta.content) {
        fullContent += delta.content
        onDelta?.(delta.content)
      }

      // 工具调用增量 → 累积，不推前端
      if (Array.isArray(delta.tool_calls)) {
        for (const tc of delta.tool_calls) {
          const idx = tc.index ?? 0
          if (!toolCallMap.has(idx)) {
            toolCallMap.set(idx, {
              id: '',
              type: 'function',
              function: { name: '', arguments: '' },
            })
          }
          const acc = toolCallMap.get(idx)
          if (tc.id) acc.id = tc.id
          if (tc.function?.name) acc.function.name += tc.function.name
          if (tc.function?.arguments) acc.function.arguments += tc.function.arguments
          onToolCall?.(tc)
        }
      }
    }
  }

  return {
    ok: true,
    finishReason,
    fullContent,
    toolCalls: [...toolCallMap.values()],
  }
}
