<script setup lang="ts">

import { fetchHealth, type HealthInfo } from '../api/health';

type Status = 'checking' | 'online' | 'offline';

const status = ref<Status>('checking');
const info = ref<HealthInfo | null>(null);
const lastChecked = ref<Date | null>(null);
const showDetail = ref(false);

let timer: number | null = null;

/** 把秒数格式化成可读的运行时长 */
function formatUptime(sec: number): string {
  if (sec < 60) return `${sec} 秒`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return `${m} 分 ${s} 秒`;
  const h = Math.floor(m / 60);
  return `${h} 时 ${m % 60} 分`;
}

const statusText = computed(() => {
  if (status.value === 'online') return '服务在线';
  if (status.value === 'offline') return '服务离线';
  return '检测中…';
});

async function check() {
  const data = await fetchHealth();
  info.value = data;
  lastChecked.value = new Date();
  status.value = data ? 'online' : 'offline';
}

function refresh() {
  status.value = 'checking';
  check();
}

onMounted(() => {
  check();
  timer = window.setInterval(check, 15000); // 每 15 秒探活一次
});

onBeforeUnmount(() => {
  if (timer !== null) clearInterval(timer);
});
</script>

<template>
  <div class="health-wrap" @mouseenter="showDetail = true" @mouseleave="showDetail = false">
    <button class="badge" :class="status" @click="refresh" :title="'点击立即刷新'">
      <span class="dot"></span>
      <span class="label">{{ statusText }}</span>
    </button>

    <transition name="fade">
      <div v-if="showDetail" class="detail-card">
        <div class="detail-row">
          <span class="k">服务</span>
          <span class="v">{{ info?.service || '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="k">状态</span>
          <span class="v"><span class="mini-dot" :class="status"></span>{{ statusText }}</span>
        </div>
        <div class="detail-row">
          <span class="k">运行时长</span>
          <span class="v">{{ info ? formatUptime(info.uptime) : '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="k">模型</span>
          <span class="v mono">{{ info?.config.model || '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="k">密钥</span>
          <span class="v" :class="info?.config.hasKey ? 'ok' : 'warn'">
            {{ info?.config.hasKey ? '已配置' : '未配置（会 401）' }}
          </span>
        </div>
        <div class="detail-row">
          <span class="k">最后检测</span>
          <span class="v">{{ lastChecked ? lastChecked.toLocaleTimeString('zh-CN') : '-' }}</span>
        </div>
        <div class="detail-hint">每 15 秒自动刷新，点击徽章立即刷新</div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.health-wrap {
  position: relative;
}
/* 透明“悬停桥”：填满徽章与详情卡之间的 8px 间隙，
   鼠标从徽章移向详情卡经过间隙时，仍算悬停在组件上，卡片不会提前消失 */
.health-wrap::after {
  content: '';
  position: absolute;
  top: 100%;
  right: 0;
  width: 100%;
  height: 10px;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  color: #fff;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);
  transition: all 0.2s ease;
  font-family: inherit;
  z-index: 999;
}
.badge:hover {
  background: rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
  box-shadow:
    0 5px 14px rgba(0, 0, 0, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fbbf24;
  box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.18);
}
.badge.online .dot {
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2);
  animation: pulse 2.4s ease-in-out infinite;
}
.badge.offline .dot {
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.18);
}
.badge.checking .dot {
  animation: blink 1s infinite;
}
@keyframes pulse {
  0%,
  100% {
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.08);
  }
}
@keyframes blink {
  0%,
  100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}

.detail-card {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 50000;
  min-width: 220px;
  padding: 12px 14px;
  background: #fff;
  border-radius: 12px;
  color: #374151;
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.15),
    0 0 0 1px rgba(0, 0, 0, 0.04);
}
.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  padding: 5px 0;
  border-bottom: 1px solid #f3f4f6;
}
.detail-row:last-of-type {
  border-bottom: none;
}
.detail-row .k {
  color: #9ca3af;
}
.detail-row .v {
  color: #1f2937;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.v.mono {
  font-family: ui-monospace, monospace;
  font-size: 11.5px;
}
.v.ok {
  color: #16a34a;
}
.v.warn {
  color: #dc2626;
}
.mini-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}
.mini-dot.online {
  background: #22c55e;
}
.mini-dot.offline {
  background: #ef4444;
}
.mini-dot.checking {
  background: #fbbf24;
}
.detail-hint {
  margin-top: 8px;
  font-size: 11px;
  color: #9ca3af;
  text-align: center;
}

.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.15s,
    transform 0.15s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
