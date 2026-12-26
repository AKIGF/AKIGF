<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import Arrows from './Arrows.vue'

/** 示例、JSON Schema 和公钥：上方为文件名和下载按钮，下方为文件内容，过长时在框内滚动 */
defineProps<{ path: string }>()
const { lang } = useData()
</script>

<template>
  <div class="file">
    <p>
      <span><slot name="name">{{ path.split('/').pop() }}</slot></span>
      <a :href="withBase(`/${path}`)" download>{{ lang === 'en' ? 'Download' : '下载' }}<Arrows /></a>
    </p>
    <slot />
  </div>
</template>

<style scoped>
p {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 16px -24px 0;
  padding: 8px 8px 8px 24px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-code-block-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.5;
}

/* 空间不足时文件名换行，按钮保持原状 */
span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.file a {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  padding: 0 14px 0 16px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-family: var(--vp-font-family-base);
  font-size: 14px;
  font-weight: 600;
  line-height: 32px;
  text-decoration: none;
}

.file a:hover {
  background: var(--vp-button-brand-hover-bg);
}

.arrows {
  height: 11px;
  rotate: 90deg;
}

.file :deep(div[class*='language-']) {
  margin-top: 0;
}

/* 文件名已含格式，且此标签在滚动时会遮挡文字，故不显示 */
.file :deep(.lang) {
  display: none;
}

.file :deep(pre) {
  max-height: min(560px, 70vh);
  overflow: auto;
}

@media (min-width: 640px) {
  p {
    margin-inline: 0;
  }
}

@media print {
  .file :deep(pre) {
    max-height: none;
  }
}
</style>
