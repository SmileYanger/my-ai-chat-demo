import type { ChatItem } from '../types';

/**
 * 聊天内容 store。
 * - 托管消息列表与加载态
 * - 所有写操作收敛到 action 中，组件只读、不直接改 state
 */
export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatItem[]>([]);
  const loading = ref(false);

  /** 最后一条消息，流式追加时常用 */
  const lastMessage = computed(() => messages.value[messages.value.length - 1]);

  function setLoading(value: boolean) {
    loading.value = value;
  }

  function pushMessage(item: ChatItem) {
    messages.value.push(item);
  }

  /** 流式增量追加到最新一条 */
  function appendToLast(delta: string) {
    const last = lastMessage.value;
    if (last) last.content += delta;
  }

  /** 整体覆盖最新一条的内容 */
  function setLastContent(content: string) {
    const last = lastMessage.value;
    if (last) last.content = content;
  }

  function clearMessages() {
    messages.value = [];
  }

  return {
    messages,
    loading,
    lastMessage,
    setLoading,
    pushMessage,
    appendToLast,
    setLastContent,
    clearMessages,
  };
});
