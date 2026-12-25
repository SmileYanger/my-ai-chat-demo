/**
 * 工具定义 + 执行器
 * 定义格式遵循 OpenAI Function Calling 规范，智谱完全兼容
 */
import { getWeather } from './weather.js'
import { calculate } from './calculate.js'
import { getCurrentTime } from './time.js'
import { convertCurrency } from './convertCurrency.js'  
/** 给模型看的工具说明书 */
export const toolDefinitions = [
  {
    type: 'function',
    function: {
      name: 'getWeather',
      description: '查询指定城市的实时天气。当用户询问天气、气温、下雨等问题时使用。',
      parameters: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description: '城市名称，例如「西安」「北京」',
          },
        },
        required: ['city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'calculate',
      description: '计算数学表达式。当用户需要精确计算加减乘除、幂运算时使用。',
      parameters: {
        type: 'object',
        properties: {
          expression: {
            type: 'string',
            description: '数学表达式，例如「(3+5)*2」「2**10」',
          },
        },
        required: ['expression'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getCurrentTime',
      description: '获取当前日期和时间。当用户问「现在几点」「今天几号」时使用。',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type:'function',
    function:{
      name:'convertCurrency',
      description:'将一种货币转化为另一种货币。当用户询问「100美元等于多少人民币」时使用。',
      parameters:{
        type:'object',
        properties:{
          amount:{
            type:'string',
            description:'货币表达式，例如「100美元等于多少人民币」',
          },
           from:{
            type:'string',
            description:'源货币类型，例如「美元」',
          },
          to:{
            type:'string',
            description:'目标货币类型，例如「人民币」',
          },
        },
        required:['amount','from','to'],
      }
    }
  }
]

/**
 * 执行工具调用
 * @param {string} name 工具名
 * @param {Record<string, unknown>} args 参数
 * @returns {Promise<string>} 结果字符串（会回填给模型）
 */
export async function executeTool(name, args) {
  switch (name) {
    case 'getWeather':
      return await getWeather(String(args.city ?? ''))
    case 'calculate':
      return calculate(String(args.expression ?? ''))
    case 'getCurrentTime':
      return getCurrentTime(String(args.expression ?? ''))
    case 'convertCurrency':
      return convertCurrency(
        Number(args.amount),
        String(args.from ?? ''),
        String(args.to ?? ''))
    default:
      return `未知工具: ${name}`
  }
}
