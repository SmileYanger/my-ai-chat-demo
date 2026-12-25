import { Router } from 'express'
import config from '../config.js'
import { streamChatRound } from '../services/llm.js'
import { executeTool } from '../tools/index.js'
import { SYSTEM_PROMPT } from '../config/prompts.js';
const router = Router()

router.post('/', async (req, res) => {
  const { messages } = req.body

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages 不能为空' })
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')//声明这是SSE
  res.setHeader('Cache-Control', 'no-cache')//禁止缓存
  res.setHeader('Connection', 'keep-alive') //保持长连接
  /**
   * 立即把响应头推给前端， 不等响应体。
   * 前端收到后立刻知道，这个时一个text/event-stream流，要要边收边处理
   * 可以马上进入“等待中”状态，（显示三个点）体验正常，避免用户等待过久
   * 而不必干等到模型吐出第一个字才反应过来
   */
  res.flushHeaders()
  /**
   * 建`clientAbort` ，注册`res.on('close')` ：如果响应没写完连接就断了（前端点了停止/关页面），就`abort()` 取消上游；
   * “取消上游”= 中止对大模型 API 的请求。​ 前端走了，就别让模型继续白干活烧 token。
   */
  const clientAbort = new AbortController()
  res.on('close', () => {
    if (!res.writableEnded) {
      clientAbort.abort()
    }
  })
  res.on('error', () => {
    // 连接断开后可能抛 stream error，吞掉，避免未捕获异常
  })
  /** 统一的 SSE 发送 */
  const send = (obj) => {
    /**
     * 这是在判断“连接是否还能写，不能写就直接放弃”，避免往一个已经关闭的管道里面赛数据导致报错
     * res.writableEnded：你已经主动调过res.end()，或者客户端提前断开连接
     * res.destroyed：你已经主动调过res.destroy()，或者客户端提前断开连接
     */
    if (res.writableEnded || res.destroyed) return //守门员
    res.write(`data: ${JSON.stringify(obj)}\n\n`)
  }

  // 工作副本，工具调用过程中会不断追加
  const workingMessages = [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
  //`messages` 是输入（只读的历史快照），`workingMessages` 是工作台（工具调用过程中不断往里加东西）。把两者分开，输入永远干净、可调试、可复用；工作台随便改不影响别人。这跟你不会在菜谱原件上直接画涂改、而是复印一份来画记号是一个道理。
  try {
    for (let round = 0; round < config.MAX_ROUNDS; round++) {
      if (clientAbort.signal.aborted) return
      console.log('[DEBUG] toModel[0]:', JSON.stringify(workingMessages[0]).slice(0, 120))
      const result = await streamChatRound(workingMessages, {
        onDelta: (content) => send({ type: 'delta', content }),
      }, clientAbort.signal)

      if (!result.ok) {
        send({ type: 'error', message: `上游错误 ${result.status}: ${result.errorText}` })
        return res.end()
      }

      // 本轮结束：判断是否需要执行工具
      if (result.finishReason === 'tool_calls' && result.toolCalls.length > 0) {
        const toolCalls = result.toolCalls

        // 通知前端：正在调工具（用于显示 loading 文案）
        send({
          type: 'tool_start',
          tools: toolCalls.map((t) => ({ name: t.function.name })),
        })

        // 把 assistant 的 tool_calls 消息加入历史
        workingMessages.push({
          role: 'assistant',
          content: result.fullContent || null,
          tool_calls: toolCalls,
        })

        // 逐个执行，把结果回填
        for (const tc of toolCalls) {
          if (clientAbort.signal.aborted) return
          let args = {}
          try {
            args = JSON.parse(tc.function.arguments || '{}')
          } catch {
            args = {}
          }

          const toolResult = await executeTool(tc.function.name, args)

          send({
            type: 'tool_result',
            name: tc.function.name,
            result: toolResult,
          })

          workingMessages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: toolResult,
          })
        }

        // 继续下一轮，让模型基于工具结果生成最终回答
        continue
      }

      // 没有工具调用 → 正常结束
      send({ type: 'done' })
      return res.end()
    }

    // 超过最大轮数
    send({ type: 'error', message: '工具调用轮数超限' })
    res.end()
  } catch (err) {
    console.error('请求失败:', err)
    try {
      send({ type: 'error', message: err.message })
    } catch {
      /* 连接已断 */
    }
    res.end()
  }
})

export default router
