import type { Description,Placeholder } from './types';
// 头像地址：DiceBear 生成的 SVG 头像，稳定可访问，无需本地图片文件
export const AI_AVATAR = 'https://api.dicebear.com/9.x/bottts/svg?seed=Assistant&backgroundColor=c7d2fe';
export const USER_AVATAR = 'https://api.dicebear.com/9.x/avataaars/svg?seed=You&backgroundColor=fde68a';
export const chatDesc:Description={
    title:'开始你的对话',
    subtitle:'输入任何问题，AI 会立刻回复你',
}
export const imgDesc:Description={
    title:'描述你的画面',
    subtitle:'输入画面描述，AI 帮你画出来',
}
export const placeholderTxt:Placeholder={
    chat:'输入消息，Enter 发送，Shift+Enter 换行',
    img:'描述你想要的画面，Enter 生成'
}
 