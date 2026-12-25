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
export async function streamChatRound(messages, callbacks = {}, signal) {
  const { onDelta, onToolCall } = callbacks
  //请求大模型
  const upstream = await fetch(`${config.BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.KEY}`,
    },
    body: JSON.stringify({
      model: config.MODEL,
      messages,//前端传来的历史消息
      tools: toolDefinitions,
      tool_choice: 'auto',
      temperature: 0.3,
      stream: true,
    }),
    signal,//来自中转层的abort,前端断开时取消上游
  })

  if (!upstream.ok) {
    const errText = await upstream.text()
    return { ok: false, status: upstream.status, errorText: errText }
  }
  //大模型推SSE,后端边读边转发
  /**
   * upstream 是 fetch 智谱返回的响应，body 是可读流
     getReader() 拿到读取器，read() 一次给你一块二进制
     TextDecoder 把二进制转文本
  */
  const reader = upstream.body.getReader()
  /**
   * upstream.body是一个ReadableStream可读流，表示大模型响应体的数据会源源不断地到达
   * getReader()拿到一个读取器，之后用reader.read()异步读取数据
   */
  const decoder = new TextDecoder()
  //read()拿到的是原始字节，不是字符串。TextDecoder 把二进制解码成字符串，stream: true 表示按块解码，不等待完整数据
  let buffer = '' //航机缓冲区，用于存储大模型返回的文本增量
  let fullContent = ''//累积完整的文本内容
  /** 累积的 tool_calls，按 index 合并 */
  const toolCallMap = new Map()
//tool_calls 在流式里是按 index 分片、可能交错到达的，Map 以 index 为 key 能准确归位并合并 arguments 字符串；数组虽然可行但有稀疏、遍历、语义不清三个问题。合并完再转数组、解析参数、并行执行。”
  let finishReason = null
/**这里的TCP是传输控制协议
 * 整体原理是：大模型以SSE形式一阵一阵推数据，TCP又会把数据随意切块，所以要用一套“读块-解码-按行缓冲-逐行解析-累积”的机制。把散乱的字节还原成一条条完整事件，同时又分别积累文本和工具调用。
 */
  while (true) {
    const { done, value } = await reader.read()
    //value是这一块的字节，流结束时done===true
    if (done) break
    buffer += decoder.decode(value, { stream: true })
//切行 + 留残行   完整行拿去处理，半截行留在 buffer 等下一块。
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      const t = line.trim()
      if (!t.startsWith('data:')) continue
      const payload = t.slice(5).trim()//去掉data:这5个字符串，再去trim()调空格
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

      const delta = choice.delta//获取文本增量
      if (!delta) continue

      // 普通文本增量 → 实时推给前端
      if (delta.content) {
        fullContent += delta.content//存起来，最后要返回给路由，塞进 assistant 消息
        onDelta?.(delta.content)//实时推给前端，用户才能看到打字机效果
      }

      // 工具调用增量 → 累积，不推前端
      if (Array.isArray(delta.tool_calls)) {//判断是不是数组，因为有的只有文本增量，没有工具调用
        for (const tc of delta.tool_calls) {
          const idx = tc.index ?? 0 //这里的index是大模型返回的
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
