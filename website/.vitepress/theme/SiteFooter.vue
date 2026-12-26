<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import Logo from './Logo.vue'

const props = defineProps<{ wide?: boolean }>()
const { theme } = useData()

/*
 * iPhone 的 Safari 地址栏浮于网页之上，滚动至底部时，横条下方仍有一段由 Safari 着色：
 * 紧贴底边的若为 sticky 元素，则取其颜色，否则取网页的底色。
 * 该颜色会持续至该元素不再显示，因此仅在横条可见时启用。
 */
const bar = ref<HTMLElement>()
const seen = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  // 仅 iPhone 和 iPad 上的浏览器支持此属性
  if (!props.wide || !CSS.supports('-webkit-touch-callout', 'none')) return
  observer = new IntersectionObserver(
    (entries) => {
      seen.value = entries.pop()!.isIntersecting
    },
    // Safari 取距底边 4px 处的颜色，横条须先到达该处
    { rootMargin: '0px 0px -5px' },
  )
  observer.observe(bar.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<!-- 默认为文档页末尾的一行小字；wide 为首页、应用页和 404 底部的横条，始终采用深色模式的颜色 -->
<template>
  <footer ref="bar" class="site-footer" :class="wide && 'wide dark'">
    <div class="edge" :class="{ seen }">
      <div class="row">
        <Logo v-if="wide" aria-hidden="true" />
        <span v-for="text in theme.legal" :key="text" v-html="text" />
        <a href="mailto:contact@akigf.org">contact@akigf.org</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
footer {
  margin-top: 48px;
}

/* 仅供 iPhone 的 Safari 使用，其他情况下不起作用；未指定距离，因此不会移动 */
.edge {
  display: contents;
}

.seen {
  display: block;
  position: sticky;
  background: inherit;
}

.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 24px;
  padding: 24px 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 24px;
}

.row :deep(a) {
  text-decoration: underline;
  text-decoration-color: var(--vp-c-border);
  text-underline-offset: 3px;
}

.row :deep(a:hover) {
  color: var(--vp-c-text-1);
  text-decoration-color: currentColor;
}

.wide {
  margin-top: 0;
  background: var(--vp-c-bg);
}

.dark .wide {
  background: var(--vp-c-bg-alt);
}

.wide .row {
  flex-direction: column;
  max-width: var(--vp-layout-max-width);
  margin: 0 auto;
  padding: 32px 24px;
}

.wide .logo-mark {
  align-self: start;
  margin-bottom: 12px;
}

@media (min-width: 640px) {
  .wide .row {
    flex-direction: row;
    gap: 8px 32px;
    padding-block: 36px;
  }

  .wide .logo-mark {
    margin: 0 auto 0 0;
  }
}

@media (min-width: 768px) {
  .wide .row {
    padding-inline: 32px;
  }
}
</style>
