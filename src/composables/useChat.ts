import { streamChat, generateImages } from '../api';
import { Mode, placeholderTxt } from '../constants';



/** 当前模式：对话 / 画图（由路由 meta.mode 决定） */
export function useChat() {
  const chatStore = useChatStore();
  const { sessions, loading, modeType, errorMsg } = storeToRefs(chatStore);
  const {
    setLoading,
    pushMessage,
    appendToMessage,
    setMessageContent,
    getMessageById,
    clearMessages,
    switchMode,
    setError,
    clearError,
  } = chatStore;

  const input = ref('');
  const listRef = ref<HTMLElement | null>(null);
  const fileInput = ref<HTMLInputElement | null>(null);
  const previewUrl = ref('');

  /** 每个模式各自持有取消器，key 是模式；请求结束时从 Map 移除 */
  let controllers = new Map<Mode, AbortController>();
  // 是否可以发送：非空且未加载中
  const canSend = computed(() => input.value.trim().length > 0 && !loading.value);

  /** 是否显示独立的“等待首字”三点指示器：loading 中且桶里最后一条仍是 user */
  const showTyping = computed(() => {
    if (!loading.value || modeType.value !== Mode.CHAT) return false;
    const list = sessions.value[modeType.value];
    const last = list[list.length - 1];
    return !!last && last.role === 'user';
  });
  const placeholder = computed(() =>
    modeType.value === Mode.CHAT ? placeholderTxt.chat : placeholderTxt.img
  );

  /** 距底部多少 px 内算"在底部"：小于该距离视为用户仍在看最新内容 */
  const BOTTOM_THRESHOLD = 60;
  /** 是否自动跟随到底部：用户滚离底部时变 false，滚回底部时恢复 true */
  const autoScroll = ref(true);

  /** 列表当前是否接近底部 */
  function isAtBottom(): boolean {
    const el = listRef.value;
    if (!el) return true;
    return el.scrollTop + el.clientHeight >= el.scrollHeight - BOTTOM_THRESHOLD;
  }

  /** 滚动监听：根据用户滚动位置更新"是否自动跟随"状态 */
  function handleListScroll() {
    autoScroll.value = isAtBottom();
  }

  /**
   * 滚动到底部。
   * @param force   强制滚（用户主动发消息/发图/出结果），会重置 autoScroll=true
   * @param smooth  是否平滑动画；流式跟随建议 false（瞬间到位，避免高频抖动）
   */
  async function scrollToBottom(options: { force?: boolean; smooth?: boolean } = {}) {
    const { force = false, smooth = false } = options;
    await nextTick();
    const el = listRef.value;
    if (!el) return;
    // 内容没溢出（一屏装得下），没必要滚
    if (el.scrollHeight <= el.clientHeight) return;
    if (force) autoScroll.value = true;
    // 用户正在往上翻历史 → 不强制拽回底部
    if (!force && !autoScroll.value) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }

  async function send() {
    const text = input.value.trim();
    if (!text || loading.value) return;

    // 快照发起时的模式：/chat 与 /image 复用同一个 ChatView 实例，
    // 即使请求途中切换路由，错误等异步结果仍写回发起请求的模式桶，不串到当前界面
    const sendMode = modeType.value;
    clearError(sendMode);
    pushMessage({ role: 'user', content: text }, sendMode);
    input.value = '';
    setLoading(true, sendMode);
    await scrollToBottom({ force: true, smooth: true });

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
      pushMessage({ role: 'assistant', content: '', images }, mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败', mode);
    } finally {
      setLoading(false, mode);
      scrollToBottom({ force: true, smooth: true });
    }
  }

  /** 对话分支：流式 + 工具调用 */
  async function doChat(mode: Mode) {
    //AbortController是浏览器原生API,用来取消异步请求（fetch）部分异步操作，避免内存泄漏 例如，在切换路由时，需要取消当前路由的请求，避免请求结果写回当前路由的桶，导致错误显示     **保存每个模式对应的 AbortController**，方便随时取消对应正在跑的流式请求
    //为本次请求创建一个AbortController，点击停止时用
    controllers.set(mode, new AbortController());
    // null = 还没有创建助手气泡；有值 = 后续所有增量都按这个 id 写回同一条消息
    let assistantId: string | null = null;
    //找到历史记录中非空消息
    const history = sessions.value[mode]
      .filter(m => m.content.trim())
      .map(({ role, content }) => ({ role, content }))//只传递role和content
    try {
      await streamChat(
        history,
        {
          //文字增量处理
          onDelta: (delta) => {
            if (!assistantId) {
              //第一个文字事件才创建冒泡，store返回带id的完整消息
              const currentMessage = pushMessage({ role: 'assistant', content: delta }, mode);
              assistantId = currentMessage.id;
            } else {
              // 之后的增量按 id 精确追加，不再依赖“最后一条”
              appendToMessage(assistantId, delta, mode);
            }
            scrollToBottom();
          },
          //工具调用处理
        //因为第一个事件不一定是文字，模型可能先掉工具（比如天气）这时先到tool_start而不是onDelta
          onToolStart: (names) => {
            const tip = `🔧 正在调用：${names.join(', ')}…`;
            if (!assistantId) {
              // 模型可能还没吐正文就先请求工具：同样按需创建气泡并记住 id
              const message = pushMessage({ role: 'assistant', content: tip }, mode);
              assistantId = message.id;
            } else {
              // 气泡已经存在：仅当它当前没有正文时才写提示，避免覆盖已经流出的正文
              const target = getMessageById(assistantId, mode);
              if (!target?.content) {
                setMessageContent(assistantId, tip, mode);
              }
            }
          },
          // 工具结果返回：清掉提示文字，后续正文继续写回这同一条气泡
          onToolResult: (_name, _result) => {
            if (assistantId) setMessageContent(assistantId, '', mode);
          },
          //错误处理
          onError: (msg) => {
            setError(msg, mode);
          },
        },
        //取消信号
        controllers.get(mode)?.signal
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
      setLoading(false, mode);
      controllers.delete(mode);
    }
  }
  function stop() {
    // 停止按钮只在当前模式 loading 时出现，所以中止当前查看模式的请求
    controllers.get(modeType.value)?.abort();
  }

  function clearAll() {
    clearMessages(modeType.value);
    clearError(modeType.value);
  }

  function triggerUpload() {
    fileInput.value?.click();
  }

  function handleFileChange(e: Event) {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    const mode = modeType.value;
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('只能上传图片文件', mode);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('图片不能超过 10MB', mode);
      return;
    }
    const url = URL.createObjectURL(file);
    pushMessage({ role: 'user', content: '', images: [{ url, revisedPrompt: '' }] }, mode);
    scrollToBottom({ force: true, smooth: true });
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
    handleListScroll,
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
