<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import { captionOf } from '../captions'
import Caption from './Caption.vue'
import Logo from './Logo.vue'
import { useMotion } from './motion'
import NotFound from './NotFound.vue'
import SiteFooter from './SiteFooter.vue'

const { Layout } = DefaultTheme
const { frontmatter, lang, page, theme } = useData()
const { waiting } = useMotion()

/** 当前页面的地址，写法与目录中的链接相同 */
const address = computed(() => `/${page.value.relativePath.replace(/(index)?\.md$/, '')}`)
</script>

<template>
  <Layout>
    <template #layout-top>
      <!-- 阅读进度 -->
      <div class="progress" aria-hidden="true" />
      <p v-if="waiting" class="waiting" role="status">{{ theme.waiting }}</p>
    </template>

    <template #nav-bar-title-before><Logo /></template>
    <template #doc-before><Caption v-if="captionOf(address)" :page="address" /></template>
    <template #doc-footer-before>
      <p v-if="frontmatter.contributors?.length" class="contributors">
        <strong>{{ lang === 'en' ? 'Contributors' : '贡献者' }}</strong>
        <span>{{ frontmatter.contributors.join(lang === 'en' ? ', ' : '、') }}</span>
      </p>
    </template>
    <template #not-found><NotFound /></template>

    <!-- VitePress 自带的页脚不在有侧栏的页面上显示，故另行编写。文档页：位于正文栏的末尾，与文字对齐 -->
    <template #doc-after><SiteFooter /></template>
    <!-- 首页、应用页和 404 -->
    <template #layout-bottom><SiteFooter v-if="page.isNotFound || frontmatter.layout === 'page'" wide /></template>
  </Layout>
</template>

<style scoped>
.contributors {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.contributors strong {
  flex: none;
  font-weight: 600;
}
</style>
