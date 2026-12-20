import dotenv from 'dotenv'
import {fileURLToPath} from 'node:url'
import {dirname,join} from 'node:path'
//显示加在本文件所在目录下的.env文件，不依赖启动node时的工作目录
const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({path:join(__dirname,'.env')})

/**
 * 集中管理环境变量与运行时配置。
 * 所有模块统一从这里读取，避免散落的 process.env 引用。
 */
export const BASE = process.env.GLM_BASE || 'https://open.bigmodel.cn/api/paas/v4'
export const KEY = process.env.GLM_KEY || process.env.DEEPSEEK_KEY
export const MODEL = process.env.GLM_MODEL || 'glm-4.7-flash'
export const PORT = Number(process.env.PORT) || 3001

/** 最多循环几轮，防止模型无限调工具 */
export const MAX_ROUNDS = 5

export default { BASE, KEY, MODEL, PORT, MAX_ROUNDS }
