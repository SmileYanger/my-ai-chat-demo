<script setup lang="ts">
import { AI_AVATAR, USER_AVATAR } from '../composables/useChat';
import type { ChatItem } from '../types/index.ts';

defineProps<{ msg: ChatItem; loading: boolean; isLast: boolean }>();
defineEmits<{ preview: [url: string] }>();
</script>

<template>
  <div class="msg" :class="msg.role">
    <div class="avatar-wrap" :class="msg.role">
      <div class="avatar">
        <img :src="msg.role === 'user' ? USER_AVATAR : AI_AVATAR" :alt="msg.role" />
      </div>
      <span v-if="msg.role === 'assistant'" class="online-dot"></span>
    </div>
    <div class="bubble">
      <!-- 图片消息 -->
      <template v-if="msg.images && msg.images.length">
        <img
          v-for="(img, k) in msg.images"
          :key="k"
          :src="img.url"
          class="gen-img"
          alt="图片"
          @click="$emit('preview', img.url)" />
      </template>
      <!-- 加载中 -->
      <template v-else-if="loading && isLast && !msg.content">
        <span class="dots"><i></i><i></i><i></i></span>
      </template>
      <!-- 普通文本 -->
      <template v-else>{{ msg.content }}</template>
    </div>
  </div>
</template>

<style scoped>
.msg {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
  animation: fadeUp 0.3s ease;
}
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.msg.user {
  flex-direction: row-reverse;
}
.avatar-wrap {
  position: relative;
  flex-shrink: 0;
  transition: transform 0.25s;
}
.msg:hover .avatar-wrap {
  transform: scale(1.12);
}
.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  padding: 2.5px;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  box-shadow: 0 3px 8px rgba(102, 126, 234, 0.35);
}
.avatar-wrap.user .avatar {
  background: linear-gradient(135deg, var(--user), var(--user-2));
  box-shadow: 0 3px 8px rgba(245, 158, 11, 0.35);
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  background: #fff;
  display: block;
}
.online-dot {
  position: absolute;
  right: -1px;
  top: -1px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #22c55e;
  border: 2px solid #fff;
  box-shadow: 0 0 6px rgba(34, 197, 94, 0.7);
}
.online-dot::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: 50%;
  border: 2px solid #22c55e;
  animation: onlinePulse 2s ease-out infinite;
}
@keyframes onlinePulse {
  0% {
    transform: scale(1);
    opacity: 0.7;
  }
  100% {
    transform: scale(2.4);
    opacity: 0;
  }
}
.bubble {
  max-width: 72%;
  padding: 12px 16px;
  border-radius: 16px;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.65;
  font-size: 14.5px;
  transition: box-shadow 0.2s ease;
}
.msg.user .bubble {
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  color: #fff;
  border-bottom-right-radius: 5px;
  box-shadow: 0 6px 18px rgba(102, 126, 234, 0.28);
}
.msg.assistant .bubble {
  background: #fff;
  color: #1f2937;
  border: 1px solid #eef0f5;
  border-bottom-left-radius: 5px;
  box-shadow: 0 4px 14px rgba(17, 24, 39, 0.06);
}
.msg.assistant .bubble:hover {
  box-shadow: 0 6px 20px rgba(17, 24, 39, 0.09);
}
.gen-img {
  display: block;
  max-width: 340px;
  width: 100%;
  border-radius: 10px;
  margin: 2px 0;
  cursor: zoom-in;
  transition: transform 0.2s;
}
.gen-img:hover {
  transform: scale(1.02);
}
.dots {
  display: inline-flex;
  gap: 4px;
  padding: 4px 0;
}
.dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #c7d2fe;
  animation: blink 1.2s infinite;
}
.dots i:nth-child(2) {
  animation-delay: 0.2s;
}
.dots i:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes blink {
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
</style>
