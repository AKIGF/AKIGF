<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { toggleMotion } from './motion'

/** 横贯页面的滚动文字。持续移动的内容须可暂停，因此右侧设有按钮，用于暂停或播放全站的动效 */
defineProps<{ names: { text: string; lang?: string }[]; pause: string; play: string }>()

const track = ref<HTMLElement>()

/** 是否按过按钮。播放时其他内容会重新出现，横条则留在原处 */
const pressed = ref(false)

function press() {
  pressed.value = true
  toggleMotion()
}

/** 滚动页面时加速，向上滚动时反向移动 */
let speed = 1
let lastY = 0
let frame = 0

function settle() {
  speed += (1 - speed) * 0.06
  const running = track.value?.getAnimations()[0]
  running?.updatePlaybackRate(speed)
  frame = Math.abs(speed - 1) > 0.01 ? requestAnimationFrame(settle) : 0
}

function scrolled() {
  speed = Math.max(-8, Math.min(9, speed + (scrollY - lastY) / 12))
  lastY = scrollY
  frame ||= requestAnimationFrame(settle)
}

onMounted(() => {
  lastY = scrollY
  addEventListener('scroll', scrolled, { passive: true })
})

onBeforeUnmount(() => {
  removeEventListener('scroll', scrolled)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="tape dark" :class="{ pressed }" data-loop>
    <!-- 相同的内容重复八份，移动至一半时恰与开头重合 -->
    <div ref="track" class="track">
      <p v-for="copy in 8" :key="copy" :aria-hidden="copy > 1 || undefined">
        <template v-for="name in names" :key="name.text">
          <span :lang="name.lang">{{ name.text }}</span>
          <svg viewBox="0 0 143 149" aria-hidden="true"><path d="M103 0H143L40 149H0Z" /></svg>
        </template>
      </p>
    </div>
    <!-- 两种状态均写入页面，按 data-motion 显示其一，使页面打开时即为正确的状态 -->
    <button type="button" @click="press">
      <span class="pause" :title="pause">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1H7V15H3ZM9 1H13V15H9Z" /></svg>
        <span class="visually-hidden">{{ pause }}</span>
      </span>
      <span class="play">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1 14 8 3 15Z" /></svg>
        {{ play }}
      </span>
    </button>
  </div>
</template>

<style scoped>
/* 与页脚相同，始终采用深色模式的颜色 */
.tape {
  position: relative;
  overflow: hidden;
  background: var(--tape);
  color: var(--vp-c-text-1);
  --tape: var(--vp-c-bg);
}

.dark .tape {
  --tape: var(--vp-c-bg-alt);
}

.track,
p {
  display: flex;
  width: max-content;
}

p {
  align-items: center;
  gap: 28px;
  padding-right: 28px;
  font-weight: 700;
  line-height: 52px;
  white-space: nowrap;
}

span:lang(en) {
  font-size: 14px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

svg {
  height: 16px;
  fill: currentColor;
}

/* 脚本未运行时，按钮不起作用，故不显示 */
button {
  display: none;
}

:root[data-motion] button {
  position: absolute;
  inset: 0 0 0 auto;
  display: block;
  background: linear-gradient(90deg, transparent, var(--tape) 32px);
  font-size: 14px;
  font-weight: 600;
}

button > span {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 0 24px 0 48px;
}

.play:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

:root[data-motion='on'] .play,
:root[data-motion='less'] .pause {
  display: none;
}
</style>
