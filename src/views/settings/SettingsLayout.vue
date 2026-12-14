<script setup lang="ts">
const tabs = [
  { path: '/settings/general', label: '通用设置' },
  { path: '/settings/about', label: '关于' },
];
</script>

<template>
  <div class="settings-layout">
    <header class="head">
      <div class="head-left">
        <div class="head-icon">⚙️</div>
        <div>
          <h2>设置</h2>
          <p class="desc">配置模型参数与查看项目信息</p>
        </div>
      </div>
    </header>

    <!-- 二级导航：切换子路由 -->
    <nav class="tabs">
      <router-link v-for="t in tabs" :key="t.path" :to="t.path" class="tab">
        {{ t.label }}
      </router-link>
    </nav>

    <!-- 子路由出口：通用设置 / 关于 -->
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<style scoped>
.settings-layout {
  height: 100%;
  overflow-y: auto;
  padding: 24px;
  box-sizing: border-box;
}
.head {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
.head-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.head-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.32);
}
.head h2 {
  margin: 0 0 3px;
  font-size: 19px;
  font-weight: 600;
  color: #1f2937;
}
.head .desc {
  margin: 0;
  font-size: 12.5px;
  color: #9ca3af;
}
.tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  margin-bottom: 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.7);
  box-shadow: inset 0 0 0 1px rgba(148, 163, 184, 0.2);
}
.tab {
  padding: 7px 20px;
  border-radius: 999px;
  font-size: 13.5px;
  color: #6b7280;
  text-decoration: none;
  transition: all 0.2s ease;
}
.tab:hover {
  color: var(--primary);
}
.tab.router-link-active {
  color: #fff;
  font-weight: 500;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.32);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
