import { Router } from 'express'
import config from '../config.js'

const router = Router()

/** 进程启动时间，用于计算 uptime */
const startTime = Date.now()

/**
 * GET /api/health
 * 轻量健康检查：不依赖外部服务，进程活着即返回 200。
 * 便于监控/前端探活，以及快速判断 Key 是否配置。
 */
router.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ai-chat-demo-server',
    uptime: Math.floor((Date.now() - startTime) / 1000), // 秒
    time: new Date().toISOString(),
    config: {
      model: config.MODEL,
      port: config.PORT,
      hasKey: Boolean(config.KEY), // 只告诉是否配置，绝不返回密钥本身
    },
  })
})

export default router
