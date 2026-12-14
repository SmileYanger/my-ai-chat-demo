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
        <h1>AI 对话</h1>
        <span class="sub">在线 · 随时为你服务</span>
      </div>
    </div>
    <div class="actions">
      <HealthBadge />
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}
.brand-text h1 {
  font-size: 17px;
  margin: 0;
  font-weight: 600;
}
.brand-text .sub {
  font-size: 12px;
  opacity: 0.85;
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
