<script setup lang="ts">
import { reactive } from 'vue';

const form = reactive({
  model: 'glm-4.7-flash',
  temperature: 0.7,
  systemPrompt: '',
  stream: true,
});

function onSave() {
  ElMessage.success('设置已保存（示例页面，暂未持久化）');
}

function onReset() {
  form.model = 'glm-4.7-flash';
  form.temperature = 0.7;
  form.systemPrompt = '';
  form.stream = true;
  ElMessage.info('已重置');
}
</script>

<template>
  <div class="settings-page">
    <el-card class="card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>模型设置</span>
          <el-tag type="success" size="small">Element Plus 示例</el-tag>
        </div>
      </template>

      <el-form label-width="110px" label-position="left">
        <el-form-item label="模型">
          <el-select v-model="form.model" placeholder="请选择模型" style="width: 240px">
            <el-option label="glm-4.7-flash" value="glm-4.7-flash" />
            <el-option label="glm-4-flash" value="glm-4-flash" />
            <el-option label="glm-4-plus" value="glm-4-plus" />
          </el-select>
        </el-form-item>

        <el-form-item label="随机性">
          <el-slider v-model="form.temperature" :min="0" :max="1" :step="0.1" style="max-width: 320px" />
        </el-form-item>

        <el-form-item label="系统提示词">
          <el-input
            v-model="form.systemPrompt"
            type="textarea"
            :rows="4"
            placeholder="例如：你是一个简洁专业的中文助手"
          />
        </el-form-item>

        <el-form-item label="流式输出">
          <el-switch v-model="form.stream" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSave">保存设置</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.settings-page {
  height: 100%;
  overflow-y: auto;
  padding: 24px;
}
.card {
  max-width: 720px;
  margin: 0 auto;
  border-radius: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
