import { streamChat, generateImages } from '../api';
import { Mode } from '../types';

// 头像地址：DiceBear 生成的 SVG 头像，稳定可访问，无需本地图片文件
export const AI_AVATAR = 'https://api.dicebear.com/9.x/bottts/svg?seed=Assistant&backgroundColor=c7d2fe';
export const USER_AVATAR = 'https://api.dicebear.com/9.x/avataaars/svg?seed=You&backgroundColor=fde68a';

/** 当前模式：对话 / 画图（由路由 meta.mode 决定） */
export function useChat() {
  const chatStore = useChatStore();
  const { sessions, loading, lastMessage, modeType, errorMsg } = storeToRefs(chatStore);
  const {
    setLoading,
    pushMessage,
    appendToLast,
    setLastContent,
    clearMessages,
    switchMode,
    setError,
    clearError,
  } = chatStore;
  const input = ref('');
  const listRef = ref<HTMLElement | null>(null);
  const fileInput = ref<HTMLInputElement | null>(null);
  const previewUrl = ref('');

  let controller: AbortController | null = null;

  const canSend = computed(() => input.value.trim().length > 0 && !loading.value);
  /** 是否显示独立的“等待首字”三点指示器：loading 中且桶里最后一条仍是 user */
  const showTyping = computed(() => {
    if (!loading.value || modeType.value !== Mode.CHAT) return false;
    const list = sessions.value[modeType.value];
    const last = list[list.length - 1];
    return !!last && last.role === 'user';
  });
  const placeholder = computed(() =>
    modeType.value === Mode.CHAT ? '输入消息，Enter 发送，Shift+Enter 换行' : '描述你想要的画面，Enter 生成'
  );

  async function scrollToBottom() {
    await nextTick();
    listRef.value?.scrollTo({
      top: listRef.value.scrollHeight,
      behavior: 'smooth',
    });
  }

  async function send() {
    const text = input.value.trim();
    if (!text || loading.value) return;

    // 快照发起时的模式：/chat 与 /image 复用同一个 ChatView 实例，
    // 即使请求途中切换路由，错误等异步结果仍写回发起请求的模式桶，不串到当前界面
    const sendMode = modeType.value;
    clearError(sendMode);
    pushMessage({ role: 'user', content: text });
    input.value = '';
    setLoading(true);
    await scrollToBottom();

    if (sendMode === Mode.IMAGE) {
      await doGenerateImage(text, sendMode);
    } else {
      await doChat(sendMode);
    }
  }

  /** 画图分支：一次性返回，无流式 */
  async function doGenerateImage(prompt: string, mode: Mode) {
    try {
      const images = await generateImages(prompt, 1);
      pushMessage({ role: 'assistant', content: '', images });
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败', mode);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  }

  /** 对话分支：流式 + 工具调用 */
  async function doChat(mode: Mode) {
    controller = new AbortController();
    // AI 消息改为“收到第一个事件时”才创建，这个标志保证整个流只 push 一次
    let assistantAdded = false;
    try {
      await streamChat(
        sessions.value[mode].map(({ role, content }) => ({ role, content })),
        {
          onDelta: (delta) => {
            if (!assistantAdded) {
              pushMessage({ role: 'assistant', content: delta });
              assistantAdded = true;
            } else {
              appendToLast(delta);
            }
            scrollToBottom();
          },
          onToolStart: (names) => {
            const tip = `🔧 正在调用：${names.join(', ')}…`;
            if (!assistantAdded) {
              // 模型可能还没吐正文就先请求工具，同样按需创建这一条消息
              pushMessage({ role: 'assistant', content: tip });
              assistantAdded = true;
            } else if (!lastMessage.value?.content) {
              // 已有空消息占位时才写提示，避免覆盖已经流出的正文（保留旧逻辑的判断）
              setLastContent(tip);
            }
          },
          onToolResult: (_name, _result) => {
            setLastContent('');
          },
          onError: (msg) => {
            setError(msg, mode);
          },
        },
        controller.signal
      );
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message, mode);
      }
    } finally {
      setLoading(false);
      controller = null;
    }
  }

  function stop() {
    controller?.abort();
  }

  function clearAll() {
    clearMessages();
    clearError();
  }

  function triggerUpload() {
    fileInput.value?.click();
  }

  function handleFileChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('只能上传图片文件');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('图片不能超过 10MB');
      return;
    }
    const url = URL.createObjectURL(file);
    pushMessage({ role: 'user', content: '', images: [{ url, revisedPrompt: '' }] });
    scrollToBottom();
    target.value = '';
  }

  function previewImage(url: string) {
    previewUrl.value = url;
  }

  function closePreview() {
    previewUrl.value = '';
  }

  return {
    sessions,
    input,
    loading,
    errorMsg,
    listRef,
    fileInput,
    previewUrl,
    modeType,
    canSend,
    placeholder,
    showTyping,
    scrollToBottom,
    send,
    stop,
    clearAll,
    triggerUpload,
    handleFileChange,
    previewImage,
    closePreview,
    switchMode
  };
}
