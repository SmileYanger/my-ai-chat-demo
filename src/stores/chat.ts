import { ChatItem, Mode } from '../constants';

/**
 * 消息id生成器
 */
let messageSeq = 0;
const createMessageId = (): string => {
  messageSeq += 1;
  return `msg_${Date.now().toString(36)}_${messageSeq}`
}
/**
 * 聊天内容 store。
 * - 托管消息列表与加载态
 * - 所有写操作收敛到 action 中，组件只读、不直接改 state
 */
export const useChatStore = defineStore('chat', () => {
  //俩个模式各一份独立的数据
  /**
   * 这里的Record是ts内置的类型， 用来描述键值对对象 ，建是mode,值是ChatItem[]
   * 每个mode对应一个消息列表
   */
  const sessions = ref<Record<Mode, ChatItem[]>>({ chat: [], image: [] });
  const loadingMap = ref<Record<Mode, boolean>>({ chat: false, image: false })
  /** 每个模式各存一份行内错误，避免对话页的报错串到画图页（两个路由复用同一个 ChatView 实例） */
  const errorMap = ref<Record<Mode, string>>({ chat: '', image: '' })
  const modeType = ref<Mode>(Mode.CHAT);

  const loading = computed(() => loadingMap.value[modeType.value]);
  /** 当前模式的错误提示，模板只读这一份，天然按模式隔离 */
  const errorMsg = computed(() => errorMap.value[modeType.value]);

  //切换模式
  const switchMode = (mode: Mode): void => {
    modeType.value = mode;
  }
  //设置指定模式的加载态
  const setLoading = (value: boolean, mode: Mode = modeType.value): void => {
    loadingMap.value[mode] = value
  }
  /**
   * Omit<T, K>`：**剔除**去掉 K 字段
   * 剔除掉item的id字段，
   * id由store统一生成，并把完整消息对象返回，调用方拿返回的id作为后续流式更新的句柄
   */
  const pushMessage = (item: Omit<ChatItem, 'id'>, mode: Mode): ChatItem => {
    const chatItem: ChatItem = {
      ...item,
      id: createMessageId(),
    }
    sessions.value[mode].push(chatItem)
    return chatItem
  }
  //按照id精确追加流式文字增量，目标不存在时静默忽略
  const appendToMessage = (id: string, delte: string, mode: Mode = modeType.value): void=>{
    const target = sessions.value[mode].find(m => m.id === id)
    if (target) target.content += delte
  }
  /** 按 id 整体覆盖某条消息内容（工具提示的写入与清空都走这里） */
const setMessageContent = (id: string, content: string, mode: Mode = modeType.value): void => {
  const target = sessions.value[mode].find((m) => m.id === id);
  if (target) target.content = content;
}

/** 按 id 读取消息，供回调判断“这条气泡当前有没有正文” */
const getMessageById = (id: string, mode: Mode = modeType.value): ChatItem | undefined => {
  return sessions.value[mode].find((m) => m.id === id);
}
  // 写入错误；流式等异步回调应显式传入发起请求时的模式快照，防止晚到的报错写进当前查看的模式 
  const setError = (message: string, mode: Mode = modeType.value): void => {
    errorMap.value[mode] = message;
  }
  //清空指定模式（默认当前模式）的错误 
  const clearError = (mode: Mode = modeType.value): void => {
    errorMap.value[mode] = '';
  }
  //清空当前模式的消息列表
  const clearMessages = (mode:Mode=modeType.value): void => {
    sessions.value[mode] = [];
  }
  return {
  sessions,
  loading,
  errorMsg,
  modeType,
  switchMode,
  setLoading,
  setError,
  clearError,
  pushMessage,
  appendToMessage,
  setMessageContent,
  getMessageById,
  clearMessages,
};
});
