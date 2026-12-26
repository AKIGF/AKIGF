<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import Arrows from './Arrows.vue'
import Caption from './Caption.vue'
import Tape from './Tape.vue'

const { frontmatter } = useData()
const home = computed(() => frontmatter.value.home)

/** 拆分为前段文字和最后一个词；中文没有空格，取最后四个字。箭头紧随最后一个词，不致单独换行 */
const split = (text: string) => {
  const last = text.lastIndexOf(' ') + 1 || Math.max(0, text.length - 4)
  return [text.slice(0, last), text.slice(last)]
}
</script>

<template>
  <div class="home">
    <section class="hero wide-page">
      <div>
        <Caption page="/" />
        <h1>
          <span v-for="line in home.title" :key="line" class="line"><span>{{ line }}</span></span>
        </h1>
        <p class="lead">{{ home.text }}</p>
        <p class="version" data-loop>
          <span>{{ home.version[0] }}<strong>{{ home.version[1] }}</strong></span>
          <!-- 标志中 F 顶端的斜切。两道缝以页面底色绘制，可以移动 -->
          <svg viewBox="0 0 230 149" aria-hidden="true">
            <path d="M0 0H230V149H0Z" />
            <path class="cuts" d="M103 0H143L40 149H0ZM190 0H230L127 149H87Z" />
          </svg>
        </p>
        <p class="actions">
          <template v-for="action in home.actions" :key="action.link">
            <a v-if="action.note" class="button" :href="withBase(action.link)">
              <b>{{ action.text }}</b>
              <small>{{ action.note }}</small>
              <Arrows />
            </a>
            <a v-else class="text-link" :href="withBase(action.link)">{{ action.text }}</a>
          </template>
        </p>
      </div>

      <div class="games">
        <a
          v-for="game in home.games"
          :key="game.key"
          class="game"
          :data-game="game.key"
          :href="withBase(game.link)"
          data-loop
        >
          <Caption :page="game.link" />
          <h2>{{ game.name }}</h2>
          <p>{{ game.text }}</p>
          <p class="call">
            {{ split(game.call)[0] }}<span
              >{{ split(game.call)[1] }}
              <Arrows />
            </span>
          </p>
          <!-- 标志中的 A，以及依照标志中 F 的笔画绘制的 E。底部的 12% 位于卡片之外，E 的底边仅露出少许 -->
          <svg v-if="game.key === 'arknights'" class="letter" viewBox="6 0 737 732" aria-hidden="true">
            <g transform="matrix(1 0 0 -1 0 732)">
              <path class="ink" d="M446 732 743 0H563L507 148H230L283 291H453L366 519Z" />
              <path class="tint stroke" d="M6 0 295 732H446L366 519 283 291 230 148 176 0Z" />
            </g>
          </svg>
          <svg v-else class="letter" viewBox="72 0 490 732" aria-hidden="true">
            <path class="ink" d="M72 149H243V297H529V445H243V596H562V732H72Z" />
            <!-- 内层的 svg 仅显示自身范围内的部分，斜切移出后即不可见 -->
            <svg x="72" width="490" height="149" viewBox="72 0 490 149">
              <path class="tint" d="M72 0H562V149H72Z" />
              <path class="cuts" d="M435 0H475L372 149H332ZM522 0H562L459 149H419Z" />
            </svg>
          </svg>
        </a>
      </div>
    </section>

    <Tape v-bind="home.tape" />

    <div class="wide-page">
      <section class="entries">
        <a v-for="entry in home.entries" :key="entry.link" class="entry" :href="withBase(entry.link)">
          <Caption :page="entry.link" />
          <h2>{{ entry.title }}</h2>
          <p>{{ entry.text }}</p>
        </a>
      </section>

      <section class="notice">
        <h2>{{ home.notice.title }}</h2>
        <div>
          <p v-for="line in home.notice.text" :key="line">{{ line }}</p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* 斜向划过的色条会超出文字，不得使页面变宽 */
.home {
  overflow-x: clip;
}

/* 开头 */

.hero {
  display: grid;
  gap: 48px;
}

.hero > * {
  min-width: 0;
}

h1 {
  margin-top: 12px;
  font-size: clamp(2.25rem, 1.25rem + 3.4vw, 4rem);
  font-weight: 700;
  line-height: 1.2;
  text-wrap: balance;
}

.line {
  position: relative;
  display: block;
  width: fit-content;
}

.lead {
  max-width: 34em;
  margin-top: 24px;
  font-size: 17px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
}

.version {
  --height: 36px;
  display: flex;
  margin-top: 24px;
  color: var(--vp-button-brand-text);
  font-size: 15px;
  line-height: var(--height);
  white-space: nowrap;
}

.version span {
  padding: 0 6px 0 16px;
  background: var(--vp-button-brand-bg);
}

.version strong {
  font-weight: 700;
}

.version svg {
  height: var(--height);
  /* 与左侧的色块略有重叠，以免中间露出细缝 */
  margin-left: -1px;
  fill: var(--vp-button-brand-bg);
}

.version .cuts {
  fill: var(--vp-c-bg);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin-top: 32px;
}

/* 上方为大字，下方为小字，参照游戏中开始作战的按钮。鼠标移入时，一块罗德岛蓝斜向推入 */
.button {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  column-gap: 40px;
  padding: 9px 20px 11px 22px;
  overflow: hidden;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.button::before {
  content: '';
  position: absolute;
  inset: 0 -48px;
  z-index: -1;
  background: #00aef0;
  transform: skewX(-34.6deg);
  translate: -120% 0;
}

.button:is(:hover, :focus-visible) {
  color: #0c0f12;
}

.button:is(:hover, :focus-visible)::before {
  translate: 0 0;
}

.button b {
  font-size: 20px;
  font-weight: 700;
  line-height: 28px;
}

.button small {
  grid-row: 2;
  font-size: 13px;
  line-height: 18px;
}

.button .arrows {
  grid-row: 1 / 3;
  grid-column: 2;
}

/* 两款游戏 */

.games {
  display: grid;
  gap: 16px;
}

.game {
  container-type: inline-size;
  position: relative;
  display: grid;
  grid-template: auto auto auto 1fr / 1fr auto;
  min-height: 216px;
  padding: 24px 28px 0;
  overflow: hidden;
  background: var(--card);
  color: var(--card-text);
}

.game > :not(.call, .letter) {
  grid-column: 1 / -1;
}

.game h2 {
  margin-top: 6px;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.3;
}

.game p:not(.caption) {
  max-width: 24em;
  margin-top: 6px;
}

.game .caption {
  --caption: var(--card-text);
}

.game .call {
  grid-row: 4;
  align-self: end;
  padding: 12px 0 22px;
  font-weight: 700;
}

.game .call span {
  white-space: nowrap;
}

.game .arrows {
  display: inline;
  margin-left: 6px;
  vertical-align: -1.5px;
}

.game .letter {
  grid-area: 4 / 2;
  align-self: end;
  --letter: 104px;
  height: var(--letter);
  margin: 16px 0 calc(var(--letter) * -0.12);
}

/* 屏幕很窄的手机：缩小字母，以免左侧的文字换行 */
@container (max-width: 240px) {
  .game .letter {
    --letter: 80px;
  }
}

@container (min-width: 500px) {
  .game > :not(.letter) {
    grid-column: 1;
  }

  .game .letter {
    grid-area: 1 / 2 / -1;
    --letter: 200px;
  }
}

.game .tint {
  fill: var(--letter-tint);
}

.game .ink {
  fill: var(--letter-ink);
}

.game .cuts {
  fill: var(--card);
}

/* 入口 */

.entries {
  display: grid;
  gap: 32px;
}

.entry {
  position: relative;
  padding-top: 18px;
}

/* 上方的线。鼠标移入时换为标志的两种颜色 */
.entry::before,
.entry::after {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  transform-origin: 0 0;
  background: var(--vp-c-text-1);
}

.entry::after {
  height: 6px;
  background: linear-gradient(-55.4deg, #ffe500 50%, #00aef0 50%);
  scale: 0 1;
}

.entry:is(:hover, :focus-visible)::after {
  scale: 1;
}

.entry h2 {
  margin-top: 8px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
}

.entry p {
  margin-top: 4px;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.6;
}

/* 声明 */

.notice {
  display: grid;
  gap: 4px 32px;
  margin-top: 64px;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 16px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.8;
}

.notice h2 {
  color: var(--vp-c-text-1);
  font-weight: 600;
}

@media (min-width: 640px) {
  .entries {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 768px) {
  .games {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 960px) {
  .hero {
    grid-template-columns: 1fr 1fr;
    gap: 64px;
    align-items: center;
  }

  .games {
    grid-template-columns: 1fr;
  }

  .entries {
    grid-template-columns: repeat(4, 1fr);
  }

  .notice {
    grid-template-columns: auto 1fr;
  }

  .notice div {
    text-align: right;
  }

  /* 「。」的右半为空白，须向外伸出半个字，方能与页脚的右端对齐 */
  .notice p:lang(zh) {
    margin-right: -0.5em;
  }
}
</style>
