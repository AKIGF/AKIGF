<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import AppIcon from './AppIcon.vue'
import Arrows from './Arrows.vue'
import Caption from './Caption.vue'
import Formats from './Formats.vue'
import Join from './Join.vue'

const { frontmatter, lang } = useData()
const apps = computed(() => frontmatter.value.apps)
const requirements = computed(() => lang.value === 'en'
  ? '/en/standards/akigf-v1.0/overview#13-declaring-support'
  : '/standards/akigf-v1.0/overview#13-支持声明')
</script>

<template>
  <div class="apps wide-page">
    <Caption page="/apps" />
    <h1>{{ frontmatter.title }}</h1>
    <Join :link="apps.join.link">{{ apps.join.text }}</Join>
    <div class="important custom-block">
      <p class="custom-block-title">
        <a class="text-link" :href="withBase(requirements)">{{ apps.requirements }}</a>
      </p>
      <p>{{ apps.statement }}</p>
    </div>
    <p v-if="apps.notice" class="lead">{{ apps.notice }}</p>
    <p v-if="!apps.list.length" class="empty">{{ apps.empty }}</p>
    <ul v-else>
      <li v-for="app in apps.list" :key="app.name">
        <!-- 填有网站地址的，整张卡片均为链接 -->
        <component
          :is="app.link ? 'a' : 'div'"
          class="app"
          v-bind="app.link ? { href: app.link, target: '_blank', rel: 'noreferrer' } : {}"
        >
          <div class="head">
            <AppIcon :app="app" />
            <div>
              <h2>{{ app.name }}</h2>
              <p>{{ app.about }}</p>
            </div>
          </div>
          <div class="foot">
            <div>
              <p class="games">
                <span v-for="game in app.games" :key="game" :data-game="game">{{ apps.games[game] }}</span>
              </p>
              <Formats :formats="app.formats" />
            </div>
            <Arrows v-if="app.link" />
          </div>
        </component>
      </li>
    </ul>
    <a class="more" :href="withBase(apps.keys.link)">
      {{ apps.keys.text }}
      <Arrows />
    </a>
  </div>
</template>

<style scoped>
.lead {
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.8;
}

.custom-block + .lead {
  margin-top: 16px;
}

.empty {
  margin: 24px 0;
  padding: 20px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
}

ul {
  display: grid;
  gap: 16px;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

.app {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--vp-c-divider);
  padding: 20px 24px 18px;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.6;
}

.head {
  display: flex;
  gap: 16px;
}

h2 {
  margin: 0 0 4px;
  color: var(--vp-c-text-1);
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
}

/* 鼠标移至可打开网站的卡片时，边框加深，上方的线换为标志的两种颜色 */
a.app::before {
  content: '';
  position: absolute;
  inset: -1px -1px auto;
  height: 4px;
  transform-origin: 0 0;
  background: linear-gradient(-55.4deg, #ffe500 50%, #00aef0 50%);
  scale: 0 1;
}

a.app:is(:hover, :focus-visible) {
  border-color: var(--vp-c-text-1);
}

a.app:is(:hover, :focus-visible)::before {
  scale: 1;
}

.games {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.games span {
  padding: 0 8px;
  background: var(--tag);
  color: var(--tag-text);
  font-size: 13px;
  line-height: 22px;
}

/* 同一排的卡片高度一致，游戏和版本均位于底部 */
.foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: auto;
  padding-top: 18px;
}

.foot .arrows {
  flex: none;
  margin-bottom: 4px;
  color: var(--vp-c-text-1);
}

/* 公钥目录 */
.more {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-top: 40px;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 20px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.6;
}

.more .arrows {
  flex: none;
}

@media (min-width: 640px) {
  ul {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 960px) {
  ul {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
