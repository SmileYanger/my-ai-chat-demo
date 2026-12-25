<script setup lang="ts">
import HealthBadge from './HealthBadge.vue';

defineProps<{ loading: boolean }>();
defineEmits<{ clear: [] }>();
</script>

<template>
  <header class="header">
    <div class="brand">
      <div class="logo">✨</div>
      <div class="brand-text">
        <h1>AI 对话 随时在线</h1>
        <span class="sub"><i class="live-dot"></i>在线 · 随时为你服务</span>
      </div>
    </div>
    <div class="actions">
      <!-- <HealthBadge /> -->
      <button class="btn-clear" :disabled="loading" @click="$emit('clear')">
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round">
          <path d="M3 6h18" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
        <span>清空</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: relative;
  /* 不设 overflow:hidden：否则会裁掉 HealthBadge 向下弹出的详情卡；
     顶部圆角由父级 .chat-card 的 border-radius + overflow:hidden 负责 */
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
}
/* 顶部柔光：渐变限制在 header 自身盒内，不再伸出盒外，因此无需父级 overflow:hidden 裁剪 */
.header::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(circle at 88% -30%, rgba(255, 255, 255, 0.35), transparent 60%);
  pointer-events: none;
}
.brand,
.actions {
  position: relative;
  z-index: 1;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}
.brand-text h1 {
  font-size: 16px;
  margin: 0;
  font-weight: 600;
}
.brand-text .sub {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  opacity: 0.9;
}
.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.25);
  animation: livePulse 2s ease-in-out infinite;
}
@keyframes livePulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.55;
    transform: scale(0.85);
  }
}
.actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.btn-clear {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 15px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);
  transition: all 0.2s ease;
  font-family: inherit;
}
.btn-clear:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
  box-shadow:
    0 5px 14px rgba(0, 0, 0, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.btn-clear:active:not(:disabled) {
  transform: translateY(0);
}
.btn-clear:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
