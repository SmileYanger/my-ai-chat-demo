<script setup lang="ts">
const route = useRoute();
const activeMenu = computed(() => '/' + (route.path.split('/')[1] ?? ''));
</script>

<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">
        <div class="logo">AI</div>
        <span class="brand-name">AI Chat</span>
      </div>

      <el-menu :default-active="activeMenu" :default-openeds="['/settings']" router class="menu">
        <el-menu-item index="/chat">
          <span class="emoji">💌</span>
          <span class="mi-text">对话</span>
        </el-menu-item>
        <el-menu-item index="/image">
          <span class="emoji">🎨</span>
          <span class="mi-text">画图</span>
        </el-menu-item>
        <el-sub-menu index="/settings">
          <template #title>
            <span class="emoji">🧰</span>
            <span class="mi-text">设置</span>
          </template>
          <el-menu-item index="/settings/general">
            <span class="mi-text">通用设置</span>
          </el-menu-item>
          <el-menu-item index="/settings/about">
            <span class="mi-text">关于</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>

      <div class="sidebar-footer">v1.0.0</div>
    </aside>

    <section class="main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </section>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #eef2ff, #fdf2f8 50%, #ecfeff);
  background-size: 200% 200%;
  animation: bgShift 18s ease infinite;
}
@keyframes bgShift {
  0%, 100% { background-position: 0 50%; }
  50% { background-position: 100% 50%; }
}

.sidebar {
  width: 208px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  color: #fff;
  background: linear-gradient(160deg, var(--primary), var(--primary-2));
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 16px;
}
.logo {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  color: #fff;
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}
.brand-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: #fff;
}
.menu {
  flex: 1;
  border-right: none;
  background: transparent;
  padding: 0 10px;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: rgba(255, 255, 255, 0.82);
  --el-menu-active-color: #fff;
  --el-menu-hover-bg-color: rgba(255, 255, 255, 0.12);
}
/* 菜单里的 emoji 图标：强制彩色 emoji 字体渲染 */
.emoji {
  margin-right: 8px;
  font-size: 15px;
  line-height: 1;
  font-family: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
}
.menu :deep(.el-menu-item) {
  height: 46px;
  line-height: 46px;
  border-radius: 12px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.82);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
}
.menu :deep(.el-menu-item.is-active) {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  font-weight: 600;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}
.menu :deep(.el-menu-item:not(.is-active):hover) {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}
/* 二级菜单：父级标题与内嵌子项 */
.menu :deep(.el-sub-menu__title) {
  height: 46px;
  line-height: 46px;
  border-radius: 12px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.82);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
}
.menu :deep(.el-sub-menu__title:hover) {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}
.menu :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: #fff;
}
.menu :deep(.el-menu--inline) {
  background: transparent;
}
.menu :deep(.el-menu--inline .el-menu-item) {
  height: 40px;
  line-height: 40px;
  margin-bottom: 4px;
  padding-left: 42px !important;
  font-size: 13.5px;
}
.sidebar-footer {
  padding: 12px 16px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin: 0 8px;
}

.main {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 720px) {
  .sidebar {
    width: 64px;
  }
  .brand-name,
  .mi-text {
    display: none;
  }
  .brand {
    justify-content: center;
    padding: 18px 0;
  }
}
</style>
