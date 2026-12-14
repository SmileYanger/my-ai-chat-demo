import express from 'express'
import cors from 'cors'
import config from './config.js'
import chatRoutes from './routes/chat.js'
import imageRoutes from './routes/image.js'
import healthRoutes from './routes/health.js'

/**
 * 应用入口：只负责创建 app、注册中间件与路由、启动监听。
 * 业务逻辑下沉到 routes / services / tools 各层。
 */
const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/health', healthRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/image', imageRoutes)

app.listen(config.PORT, () => {
  console.log(`✅ 后端已启动: http://localhost:${config.PORT}`)
  if (!config.KEY) {
    console.warn('⚠️  未检测到 GLM_KEY / DEEPSEEK_KEY，对话与画图请求会返回 401')
  }
})
