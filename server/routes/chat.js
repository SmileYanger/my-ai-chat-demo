import { Router } from 'express'
import config from '../config.js'
import { streamChatRound } from '../services/llm.js'
import { executeTool } from '../tools/index.js'

const router = Router()

router.post('/', async (req, res) => {
  const { messages } = req.body

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages 不能为空' })
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  /** 统一的 SSE 发送 */
  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`)

  // 工作副本，工具调用过程中会不断追加
  const workingMessages = [...messages]

  try {
    for (let round = 0; round < config.MAX_ROUNDS; round++) {
      const result = await streamChatRound(workingMessages, {
        onDelta: (content) => send({ type: 'delta', content }),
      })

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
