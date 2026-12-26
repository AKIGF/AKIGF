<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { theme, localeIndex } = useData()
const text = computed(() => theme.value.notFound)
</script>

<template>
  <div class="not-found">
    <!-- 三层相同的数字，其中两层彩色略微错开，形同信号不良 -->
    <p class="code">404<span v-for="layer in 2" :key="layer" aria-hidden="true">404</span></p>
    <h1>{{ text.title }}</h1>
    <p>{{ text.quote }}</p>
    <p>
      <a class="text-link" :href="withBase(localeIndex === 'root' ? '/' : `/${localeIndex}/`)">{{ text.linkText }}</a>
    </p>
  </div>
</template>

<style scoped>
.not-found {
  display: grid;
  gap: 12px;
  justify-items: center;
  padding: 88px 24px 120px;
  text-align: center;
  color: var(--vp-c-text-2);
}

.code {
  position: relative;
  isolation: isolate;
  color: var(--vp-c-text-1);
  font-size: clamp(6rem, 22vw, 11rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
}

.code span {
  position: absolute;
  inset: 0;
  z-index: -1;
  color: #00aef0;
  translate: -0.03em 0;
}

.code span:last-child {
  color: #ffe500;
  translate: 0.03em 0;
}

h1 {
  margin-top: 12px;
  color: var(--vp-c-text-1);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.5;
}

a {
  color: var(--vp-c-text-1);
}
</style>
