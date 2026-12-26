<script setup lang="ts">
import { withBase } from 'vitepress'
import Arrows from './Arrows.vue'

/** 鸣谢页的卡片。第一段为名称和网站的链接，点击卡片任意位置均可打开；第二段为介绍 */
defineProps<{ logo: string; alt?: string }>()
</script>

<template>
  <div class="credit">
    <div class="logo">
      <!-- 底纹取自标志中 F 顶端的斜切 -->
      <svg viewBox="0 0 26 16" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M11 0H15L4 16H0ZM22 0H26L15 16H11Z" />
      </svg>
      <img :src="withBase(logo)" :alt="alt ?? ''" loading="lazy" />
    </div>
    <div class="text">
      <Arrows />
      <slot />
    </div>
  </div>
</template>

<style>
.credits {
  display: grid;
  gap: 16px;
  margin: 28px 0 24px;
}

.credits .credit {
  position: relative;
  background: var(--vp-c-bg-alt);
}

/* 标志置于黑底之上，深浅两种模式均如此 */
.credits .logo {
  position: relative;
  display: grid;
  place-items: center;
  height: 176px;
  overflow: hidden;
  background: #0c0f12;
}

.dark .credits .logo {
  background: #1b2025;
}

.credits .logo svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: #191e23;
}

.dark .credits .logo svg {
  fill: #252b31;
}

.credits .logo img {
  position: relative;
  width: 184px;
  height: 112px;
  object-fit: contain;
}

.credits .text {
  padding: 20px 24px 22px;
}

/* 仅在标点和空格处换行，且各行长度相近，词语不致拆在两行 */
.credits .text p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.7;
  text-wrap: balance;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.credits .text p:first-of-type a {
  display: block;
  margin-bottom: 12px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
  text-decoration: none;
}

.credits .text p:first-of-type strong {
  display: block;
  color: var(--vp-c-text-1);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.4;
}

/* 名称的链接覆盖整张卡片，以键盘选中时，外框同样围住整张卡片；介绍中的链接位于其上，仍可单独点击 */
.credits .text p:first-of-type a::before {
  content: '';
  position: absolute;
  inset: 0;
}

.credits .text p:first-of-type a:focus-visible {
  outline: none;
}

.credits .text p:first-of-type a:focus-visible::before {
  outline: auto;
  outline: auto -webkit-focus-ring-color;
}

.credits .text p + p a {
  position: relative;
}

.credits .arrows {
  float: right;
  margin: 10px 0 0 16px;
  color: var(--vp-c-text-1);
}

/* 鼠标移至卡片时，上方出现标志的两种颜色 */
.credits .credit::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  z-index: 1;
  height: 4px;
  transform-origin: 0 0;
  background: linear-gradient(-55.4deg, #ffe500 50%, #00aef0 50%);
  scale: 0 1;
}

.credits .credit:has(p:first-of-type a:is(:hover, :focus-visible))::before {
  scale: 1;
}

@media (min-width: 640px) {
  .credits {
    grid-template-columns: 1fr 1fr;
  }

  .credits .logo {
    height: 200px;
  }

  /* 最后一张单独成行时横向排列，黑底和文字分别与上一行的两张对齐 */
  .credits .credit:last-child:nth-child(odd) {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: calc(50% - 8px) 1fr;
  }

  .credits .credit:last-child:nth-child(odd) .logo {
    height: auto;
    min-height: 136px;
  }

  .credits .credit:last-child:nth-child(odd) .text {
    align-self: center;
    padding-left: 40px;
  }
}
</style>
