/**
 * 安全计算数学表达式：只允许数字和运算符，避免 eval 注入。
 * @param {string} expression 数学表达式，例如「(3+5)*2」
 * @returns {string}
 */
export function calculate(expression) {
  const cleaned = expression.replace(/\s/g, '')
  if (!/^[\d+\-*/().%]+$/.test(cleaned)) {
    return '表达式包含非法字符，只支持数字和 + - * / ( ) % **'
  }
  try {
    // 用 Function 替代 eval，作用域更干净
    const result = Function(`"use strict"; return (${cleaned})`)()
    if (typeof result !== 'number' || !Number.isFinite(result)) {
      return '计算结果无效'
    }
    return `${expression} = ${result}`
  } catch {
    return '表达式无法计算'
  }
}
