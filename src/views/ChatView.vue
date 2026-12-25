<script setup lang="ts">
import ChatHeader from '../components/ChatHeader.vue';
import ChatMessage from '../components/ChatMessage.vue';
import Composer from '../components/ChatFooter.vue';
import ImagePreview from '../components/ImagePreview.vue';
import {AI_AVATAR,Mode,chatDesc,imgDesc } from '../constants';
import {useChat}  from '../composables/useChat';
const {
  sessions,
  input,
  loading,
  errorMsg,
  previewUrl,
  modeType,
  canSend,
  placeholder,
  showTyping,
  listRef,
  handleListScroll,
  send,
  stop,
  clearAll,
  triggerUpload,
  handleFileChange,
  previewImage,
  closePreview,
} = useChat();
</script>

<template>
  <div class="chat-page">
    <div class="chat-card">
      <ChatHeader :loading="loading" @clear="clearAll" />

      <main ref="listRef" class="list" @scroll="handleListScroll">
        <div v-if="sessions[modeType].length === 0" class="welcome">
          <div class="welcome-icon">{{ modeType === Mode.CHAT ? '💌' : '🎨' }}</div>
          <h2>{{ modeType === Mode.CHAT ? chatDesc.title : imgDesc.title }}</h2>
          <p>{{ modeType === Mode.CHAT ? chatDesc.subtitle : imgDesc.subtitle }}</p>
        </div>

        <ChatMessage
          v-for="(msg, i) in sessions[modeType]"
          :key="msg.id"
          :msg="msg"
          :loading="loading"
          :is-last="i === sessions[modeType].length - 1"
          @preview="previewImage"
        />

        <!-- 等待 AI 首条消息时的纯 UI 指示器：只由 loading 驱动，不写入 sessions -->
        <div v-if="showTyping" class="typing-row">
          <div class="typing-avatar">
            <img :src="AI_AVATAR" alt="AI" />
          </div>
          <div class="typing-bubble">
            <span class="dots"><i></i><i></i><i></i></span>
          </div>
        </div>

        <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
      </main>

      <footer class="footer">
        <Composer
          v-model:input="input"
          :loading="loading"
          :can-send="canSend"
          :placeholder="placeholder"
          :modeType="modeType"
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
.chat-page {
  height: 100%;
  box-sizing: border-box;
  display: flex;
  padding: 8px;
}
.chat-card {
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(20px);
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(102, 126, 234, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.6);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.list {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px;
}
.list::-webkit-scrollbar {
  width: 6px;
}
.list::-webkit-scrollbar-thumb {
  background: #c7d2fe;
  border-radius: 3px;
}
.welcome {
  text-align: center;
  margin-top: 90px;
  color: #6b7280;
}
.welcome-icon {
  width: 76px;
  height: 76px;
  margin: 0 auto 18px;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.14), rgba(118, 75, 162, 0.14));
  box-shadow:
    0 10px 26px rgba(102, 126, 234, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.welcome h2 {
  font-size: 20px;
  color: #374151;
  margin: 0 0 8px;
}
.welcome p {
  font-size: 14px;
  margin: 0;
}
.error {
  color: #ef4444;
  background: #fef2f2;
  border: 1px solid #fecaca;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 13px;
  text-align: center;
  margin: 12px 0;
}
.footer {
  padding: 8px 14px 10px;
  background: #fff;
  border-top: 1px solid #f0f1f5;
}
.hidden-file {
  display: none;
}
.typing-row {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
  animation: typingFadeUp 0.3s ease;
}
.typing-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  padding: 2.5px;
  flex-shrink: 0;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  box-shadow: 0 3px 8px rgba(102, 126, 234, 0.35);
}
.typing-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  background: #fff;
  display: block;
}
.typing-bubble {
  padding: 12px 16px;
  border-radius: 16px;
  border-bottom-left-radius: 5px;
  background: #fff;
  border: 1px solid #eef0f5;
  box-shadow: 0 4px 14px rgba(17, 24, 39, 0.06);
}
.typing-bubble .dots {
  display: inline-flex;
  gap: 4px;
  padding: 4px 0;
}
.typing-bubble .dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #c7d2fe;
  animation: typingBlink 1.2s infinite;
}
.typing-bubble .dots i:nth-child(2) {
  animation-delay: 0.2s;
}
.typing-bubble .dots i:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes typingBlink {
  0%,
  60%,
  100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-3px);
  }
}
@keyframes typingFadeUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (max-width: 600px) {
  .chat-page {
    padding: 0;
  }
  .chat-card {
    max-height: none;
    border-radius: 0;
  }
}
</style>
