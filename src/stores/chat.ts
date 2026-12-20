import { ChatItem, Mode } from '../types';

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

  /** 最后一条消息，流式追加时常用 */
  const lastMessage = computed(() => {
    const list = sessions.value[modeType.value];
    return list[list.length - 1]
  });
  const loading = computed(() => loadingMap.value[modeType.value]);
  /** 当前模式的错误提示，模板只读这一份，天然按模式隔离 */
  const errorMsg = computed(() => errorMap.value[modeType.value]);
  //切换modeType
  function switchMode(mode: Mode) {
    modeType.value = mode;
  }
  function setLoading(value: boolean) {
    loadingMap.value[modeType.value] = value
  }
  /** 写入错误；流式等异步回调应显式传入发起请求时的模式快照，防止晚到的报错写进当前查看的模式 */
  function setError(message: string, mode: Mode = modeType.value) {
    errorMap.value[mode] = message;
  }
  /** 清空指定模式（默认当前模式）的错误 */
  function clearError(mode: Mode = modeType.value) {
    errorMap.value[mode] = '';
  }

  function pushMessage(item: ChatItem,) {
    sessions.value[modeType.value].push(item)
  }

  /** 流式增量追加到最新一条 */
  function appendToLast(delta: string,) {
    const list = sessions.value[modeType.value];
    const last = list[list.length - 1];
    if (last) last.content += delta;
  }

  /** 整体覆盖最新一条的内容 */
  function setLastContent(content: string,) {
    const list = sessions.value[modeType.value];
    const last = list[list.length - 1];
    if (last) last.content = content;
  }

  function clearMessages() {
    sessions.value[modeType.value] = [];
  }

  return {
    sessions,
    loading,
    errorMsg,
    modeType,
    lastMessage,
    switchMode,
    setLoading,
    setError,
    clearError,
    pushMessage,
    appendToLast,
    setLastContent,
    clearMessages,
  };
});
