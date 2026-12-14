/** 当前模式：对话 / 画图 */
export type Mode = 'chat' | 'image';

/**
 * 模式状态 store。
 * - 只托管 mode 这一份状态，便于任意组件直接读取
 * - 修改统一走 setMode action，避免组件里直接改 store 状态
 */
export const useModeStore = defineStore('mode', () => {
  const mode = ref<Mode>('chat');

  function setMode(next: Mode) {
    mode.value = next;
  }

  return { mode, setMode };
});
