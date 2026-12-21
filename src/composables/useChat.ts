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
    //AbortController是浏览器原生API,用来取消异步请求（fetch）部分异步操作，避免内存泄漏
    // 例如，在切换路由时，需要取消当前路由的请求，避免请求结果写回当前路由的桶，导致错误显示
    controller = new AbortController();
    // AI 消息改为“收到第一个事件时”才创建，这个标志保证整个流只 push 一次
    let assistantAdded = false;
    try {
      await streamChat(
        sessions.value[mode].map(({ role, content }) => {
          return {role,content}
        }),
        {
          //文字增量处理
          onDelta: (delta) => {
            if (!assistantAdded) {
              pushMessage({ role: 'assistant', content: delta });
              assistantAdded = true;
            } else {
              appendToLast(delta);
            }
            scrollToBottom();
          },
          //工具调用处理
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
          //工具调用结果处理
          onToolResult: (_name, _result) => {
            setLastContent('');
          },
          //错误处理
          onError: (msg) => {
            setError(msg, mode);
          },
        },
        //取消信号
        controller.signal
      );
    } catch (err) {
      // 取消信号时，err.name 为 AbortError，不处理
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message, mode);
      }
    } finally {
      // 无论是否取消信号，都设置 loading 为 false
      // 这样，用户点击发送按钮时，会触发新的请求，而不是继续当前请求
      // 而不是继续当前请求，会导致当前请求的错误信息显示在当前路由的桶里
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
