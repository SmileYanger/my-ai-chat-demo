<script setup lang="ts">
import ChatHeader from './components/ChatHeader.vue'
import ChatMessage from './components/ChatMessage.vue'
import Composer from './components/Composer.vue'
import ImagePreview from './components/ImagePreview.vue'
import { useChat } from './composables/useChat'

const {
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
  send,
  stop,
  clearAll,
  triggerUpload,
  handleFileChange,
  previewImage,
  closePreview,
} = useChat()
</script>

<template>
  <div class="app">
    <div class="chat-card">
      <ChatHeader :loading="loading" @clear="clearAll" />

      <main ref="listRef" class="list">
        <div v-if="messages.length === 0" class="welcome">
          <div class="welcome-icon">{{ mode === 'chat' ? '💬' : '🎨' }}</div>
          <h2>{{ mode === 'chat' ? '开始你的对话' : '描述你的画面' }}</h2>
          <p>{{ mode === 'chat' ? '输入任何问题，AI 会立刻回复你' : '输入画面描述，AI 帮你画出来' }}</p>
        </div>

        <ChatMessage
          v-for="(msg, i) in messages"
          :key="i"
          :msg="msg"
          :loading="loading"
          :is-last="i === messages.length - 1"
          @preview="previewImage"
        />

        <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
      </main>

      <footer class="footer">
        <Composer
          v-model:mode="mode"
          v-model:input="input"
          :loading="loading"
          :can-send="canSend"
          :placeholder="placeholder"
          @send="send"
          @stop="stop"
          @upload="triggerUpload"
        />
        <input ref="fileInput" type="file" accept="image/*" class="hidden-file" @change="handleFileChange" />
      </footer>
    </div>

    <ImagePreview v-if="previewUrl" :url="previewUrl" @close="closePreview" />
  </div>
</template>

<style scoped>
.app {
  --primary: #667eea;
  --primary-2: #764ba2;
  --user: #f59e0b;
  --user-2: #ef4444;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #eef2ff, #fdf2f8 50%, #ecfeff);
  background-size: 200% 200%;
  animation: bgShift 18s ease infinite;
}
@keyframes bgShift { 0%,100%{background-position:0 50%} 50%{background-position:100% 50%} }
.chat-card {
  width: 100%; max-width: 820px; height: calc(100vh - 40px); max-height: 860px;
  background: rgba(255,255,255,.88); backdrop-filter: blur(20px);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(102,126,234,.18), inset 0 0 0 1px rgba(255,255,255,.6);
  display: flex; flex-direction: column; overflow: hidden;
}
.list { flex: 1; overflow-y: auto; padding: 24px; }
.list::-webkit-scrollbar { width: 6px; }
.list::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 3px; }
.welcome { text-align: center; margin-top: 90px; color: #6b7280; }
.welcome-icon { font-size: 46px; margin-bottom: 14px; }
.welcome h2 { font-size: 20px; color: #374151; margin: 0 0 8px; }
.welcome p { font-size: 14px; margin: 0; }
.error {
  color: #ef4444; background: #fef2f2; border: 1px solid #fecaca;
  padding: 10px 14px; border-radius: 10px; font-size: 13px; text-align: center; margin: 12px 0;
}
.footer { padding: 14px 20px; background: #fff; border-top: 1px solid #f0f1f5; }
.hidden-file { display: none; }
@media (max-width: 600px) {
  .app { padding: 0; }
  .chat-card { height: 100vh; max-height: none; border-radius: 0; }
}
</style>
