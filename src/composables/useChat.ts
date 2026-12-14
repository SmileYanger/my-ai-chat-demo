import { streamChat, generateImages } from '../api';
import type { Mode } from '../types';

// 头像地址：DiceBear 生成的 SVG 头像，稳定可访问，无需本地图片文件
export const AI_AVATAR = 'https://api.dicebear.com/9.x/bottts/svg?seed=Assistant&backgroundColor=c7d2fe';
export const USER_AVATAR = 'https://api.dicebear.com/9.x/avataaars/svg?seed=You&backgroundColor=fde68a';

/** 当前模式：对话 / 画图（由路由 meta.mode 决定） */
export function useChat() {
  const route = useRoute();
  const mode = computed<Mode>(() => (route.meta.mode as Mode | undefined) ?? 'chat');
  const chatStore = useChatStore();
  const { messages, loading, lastMessage } = storeToRefs(chatStore);
  const { setLoading, pushMessage, appendToLast, setLastContent, clearMessages } = chatStore;
  const input = ref('');
  const errorMsg = ref('');
  const listRef = ref<HTMLElement | null>(null);
  const fileInput = ref<HTMLInputElement | null>(null);
  const previewUrl = ref('');

  let controller: AbortController | null = null;

  const canSend = computed(() => input.value.trim().length > 0 && !loading.value);

  const placeholder = computed(() =>
    mode.value === 'chat' ? '输入消息，Enter 发送，Shift+Enter 换行' : '描述你想要的画面，Enter 生成'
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

    errorMsg.value = '';
    pushMessage({ role: 'user', content: text });
    input.value = '';
    setLoading(true);
    await scrollToBottom();

    if (mode.value === 'image') {
      await doGenerateImage(text);
    } else {
      await doChat();
    }
  }

  /** 画图分支：一次性返回，无流式 */
  async function doGenerateImage(prompt: string) {
    try {
      const images = await generateImages(prompt, 1);
      pushMessage({ role: 'assistant', content: '', images });
    } catch (err) {
      errorMsg.value = err instanceof Error ? err.message : '生成失败';
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  }

  /** 对话分支：流式 + 工具调用 */
  async function doChat() {
    pushMessage({ role: 'assistant', content: '' });
    controller = new AbortController();

    try {
      await streamChat(
        messages.value.slice(0, -1).map(({ role, content }) => ({ role, content })),
        {
          onDelta: (delta) => {
            appendToLast(delta);
            scrollToBottom();
          },
          onToolStart: (names) => {
            if (lastMessage.value && !lastMessage.value.content) {
              setLastContent(`🔧 正在调用：${names.join(', ')}…`);
            }
          },
          onToolResult: (_name, _result) => {
            setLastContent('');
          },
          onError: (msg) => {
            errorMsg.value = msg;
          },
        },
        controller.signal
      );
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        errorMsg.value = err.message;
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
    errorMsg.value = '';
  }

  function triggerUpload() {
    fileInput.value?.click();
  }

  function handleFileChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      errorMsg.value = '只能上传图片文件';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      errorMsg.value = '图片不能超过 10MB';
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
    messages,
    input,
    loading,
    errorMsg,
    listRef,
    fileInput,
    previewUrl,
    mode,
    canSend,
    placeholder,
    scrollToBottom,
    send,
    stop,
    clearAll,
    triggerUpload,
    handleFileChange,
    previewImage,
    closePreview,
  };
}
