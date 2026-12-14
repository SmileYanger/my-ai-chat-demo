<script setup lang="ts">
defineProps<{ url: string }>();
defineEmits<{ close: [] }>();
</script>

<template>
  <div class="preview-mask" @click="$emit('close')">
    <img :src="url" class="preview-img" alt="预览" @click.stop />
    <button class="preview-close" aria-label="关闭" @click="$emit('close')">×</button>
  </div>
</template>

<style scoped>
.preview-mask {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(0, 0, 0, 0.82);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease;
}
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.preview-img {
  max-width: 90vw;
  max-height: 88vh;
  object-fit: contain;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: zoomIn 0.25s ease;
}
@keyframes zoomIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
.preview-close {
  position: absolute;
  top: 20px;
  right: 24px;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 26px;
  line-height: 1;
  cursor: pointer;
  transition: all 0.2s;
}
.preview-close:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: rotate(90deg);
}
</style>
