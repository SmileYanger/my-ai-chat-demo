import { Router } from 'express'
import { generateImage } from '../services/image.js'

const router = Router()

router.post('/', async (req, res) => {
  const { prompt, count = 1 } = req.body

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: '缺少 prompt' })
  }

  try {
    const images = await generateImage(prompt, count)
    res.json({ images })
  } catch (err) {
    console.error('图片生成失败:', err)
    const status = err.status || 500
    res.status(status).json(err.data || { error: err.message || '图片生成失败' })
  }
})

export default router
