<script setup lang="ts">
/**
 * defineProps是《script setup>的编译宏，用来声明组件props,支持运行时校验+TS类型推导，
 * 实现父组件向子组件传值，props单项只读，不能直接修改
 */
/**
 * 泛型写法
 * interface Props{
  input: string;
  loading: boolean;
  canSend: boolean;
  placeholder: string;
  modeType: string;
}
const props=defineProps<Props>()
 */

const props = defineProps<{
  input: string,
  loading: boolean
  canSend: boolean
  placeholder: string
    modeType: string
}>()
const emit = defineEmits<{
  'update:input': [value: string]
  send: []
  stop: []
  upload: []
}>()

function onInput(e: Event) {
  emit('update:input', (e.target as HTMLTextAreaElement).value)
}
</script>

<template>
  <div class="composer">
    <button class="btn-upload" :disabled="props.loading" aria-label="上传图片" title="上传图片" @click="emit('upload')"
      v-if="props.modeType === 'image'">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="M21 15l-5-5L5 21" />
      </svg>
    </button>
    <textarea :value="props.input" class="input" rows="1" :placeholder="props.placeholder" @input="onInput"
      @keydown.enter.exact.prevent="emit('send')" />
    <button v-if="!props.loading" class="btn-send" :disabled="!props.canSend" aria-label="发送" @click="emit('send')">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
      </svg>
    </button>
    <button v-else class="btn-stop" aria-label="停止" @click="emit('stop')">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
        <rect x="6" y="6" width="12" height="12" rx="2" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.composer {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: #fff;
  border: 1.5px solid #eceef4;
  border-radius: 18px;
  padding: 5px 5px 5px 12px;
  transition: all .2s;
  box-shadow: 0 2px 10px rgba(17, 24, 39, .04);
}

.composer:focus-within {
  border-color: var(--primary);
  background: #fff;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, .12), 0 6px 18px rgba(102, 126, 234, .12);
}

.input {
  flex: 1;
  border: none;
  background: transparent;
  resize: none;
  padding: 9px 0;
  outline: none;
  font-size: 14.5px;
  font-family: inherit;
  line-height: 1.5;
  max-height: 120px;
  color: #1f2937;
}

.input::placeholder {
  color: #9ca3af;
}

.btn-upload {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .2s;
}

.btn-upload:hover:not(:disabled) {
  color: var(--primary);
  background: rgba(102, 126, 234, .1);
  transform: scale(1.08);
}

.btn-upload:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.btn-send,
.btn-stop {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform .15s, box-shadow .2s;
}

.btn-send {
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  box-shadow: 0 3px 10px rgba(102, 126, 234, .4);
}

.btn-send:hover:not(:disabled) {
  transform: scale(1.1);
  box-shadow: 0 5px 16px rgba(102, 126, 234, .55);
}

.btn-send:active:not(:disabled) {
  transform: scale(.92);
}

.btn-send:disabled {
  background: #cbd5e1;
  box-shadow: none;
  cursor: not-allowed;
}

.btn-stop {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  box-shadow: 0 3px 10px rgba(239, 68, 68, .4);
}

.btn-stop:hover {
  transform: scale(1.1);
}

.btn-stop:active {
  transform: scale(.92);
}
</style>
