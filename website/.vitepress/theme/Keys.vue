<script setup lang="ts">
import { useData } from 'vitepress'
import AppIcon from './AppIcon.vue'
import Caption from './Caption.vue'
import FileBlock from './FileBlock.vue'
import Formats from './Formats.vue'

/** 公钥目录。说明见 keys.md，公钥见 website/providers.json */
const { frontmatter } = useData()
</script>

<template>
  <div class="keys wide-page">
    <Caption page="/keys" />
    <div class="vp-doc">
      <div>
        <slot />
        <p v-if="frontmatter.notice">{{ frontmatter.notice }}</p>
        <p v-else-if="!frontmatter.providers.length && frontmatter.empty">{{ frontmatter.empty }}</p>
        <section v-for="{ provider, app, formats, signing, keys } in frontmatter.providers" :id="provider" :key="provider">
          <div class="head">
            <AppIcon :app="app" />
            <div class="name">
              <h2><a :href="app.link" target="_blank" rel="noreferrer">{{ app.name }}</a></h2>
              <span>{{ provider }}</span>
            </div>
            <Formats v-if="formats?.length" :formats="formats" />
            <span v-else class="state">{{ frontmatter.signing[signing] }}</span>
          </div>
          <FileBlock v-for="{ label, key } in keys" :key="key.kid" :path="`v1/providers/${provider}/keys/${key.kid}.json`">
            <template #name>
              <b :class="label">{{ frontmatter.status[label] }}</b>
              <span class="kid">{{ key.kid }}</span>
            </template>
            <!-- 已撤销的公钥仅保留一行 -->
            <div v-if="key.status === 'active'" class="language-json">
              <button class="copy" :title="frontmatter.copy" />
              <span class="lang" />
              <pre><code>{{ JSON.stringify(key, null, 2) }}</code></pre>
            </div>
          </FileBlock>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.keys :deep(.vp-doc > div > p) {
  max-width: 760px;
}

section {
  position: relative;
  margin-top: 48px;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 28px;
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.name {
  flex: 1;
  min-width: 180px;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.state {
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.head h2 {
  margin: 0;
  border: 0;
  padding: 0;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-base);
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
}

.head h2::before {
  content: none;
}

.head h2 a {
  color: inherit;
  font-weight: inherit;
  text-decoration: none;
}

.head h2 a:hover {
  text-decoration: underline;
}

.head p {
  margin: 0;
}

b {
  display: inline-block;
  margin-right: 8px;
  border: 1px solid var(--vp-c-text-1);
  padding: 0 7px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-family: var(--vp-font-family-base);
  font-weight: 500;
  line-height: 20px;
}

.revoked,
.verifyOnly {
  border-color: var(--vp-c-border);
  background: none;
  color: var(--vp-c-text-2);
}

/* 指纹中含有连字符，折行时不在该处断开 */
.kid {
  word-break: break-all;
}

/* 公钥较长，折行显示 */
.keys .language-json code {
  width: auto;
  color: var(--vp-c-text-1);
  white-space: pre-wrap;
  word-break: break-all;
}

/* 窄屏时，状态和公钥指纹各占一行 */
@media (max-width: 639px) {
  b {
    display: table;
    margin-bottom: 4px;
  }
}
</style>
