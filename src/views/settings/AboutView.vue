<script setup lang="ts">
const stack = [
  { name: 'Vue 3', desc: '组合式 API + TypeScript' },
  { name: 'Vite', desc: '开发服务器与构建' },
  { name: 'Vue Router', desc: '布局层 + 嵌套子路由' },
  { name: 'Pinia', desc: '聊天状态管理' },
  { name: 'Element Plus', desc: '按需引入 + 主题覆盖' },
  { name: 'Express', desc: 'SSE 流式 + 工具调用' },
];
</script>

<template>
  <el-card class="card" shadow="never">
    <template #header>
      <div class="card-header">
        <span>关于本项目</span>
        <el-tag size="small">v1.0.0</el-tag>
      </div>
    </template>

    <p class="intro">
      这是一个 AI 对话 + 绘图演示项目，用于练习企业级前端工程化：
      分层目录、路由嵌套、状态管理、统一请求层与组件库集成。
    </p>

    <ul class="stack">
      <li v-for="s in stack" :key="s.name">
        <strong>{{ s.name }}</strong>
        <span>{{ s.desc }}</span>
      </li>
    </ul>
  </el-card>
</template>

<style scoped>
.card {
  max-width: 720px;
  border-radius: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.intro {
  margin: 0 0 16px;
  font-size: 13.5px;
  line-height: 1.7;
  color: #6b7280;
}
.stack {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
}
.stack li {
  padding: 10px 14px;
  border-radius: 10px;
  background: #f8f9fc;
  font-size: 13px;
  color: #6b7280;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.stack strong {
  color: #374151;
  font-size: 13.5px;
}
</style>
