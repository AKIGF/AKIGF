<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { captionOf } from '../captions'

/** 小标签：中文之后附大写英文，参照《明日方舟》的界面 */
const { page: address } = defineProps<{ page: string }>()
const { lang } = useData()
const text = computed(() => captionOf(address))
const game = computed(() => /(arknights|endfield)$/.exec(address)?.[1])
</script>

<template>
  <p class="caption" :data-game="game">
    <!-- 标志中 F 顶端的斜切 -->
    <svg viewBox="0 0 26 16" aria-hidden="true"><path d="M11 0H15L4 16H0ZM22 0H26L15 16H11Z" /></svg>
    <span v-if="lang === 'en'" class="decode">{{ text[1] }}</span>
    <template v-else>
      <span>{{ text[0] }}</span>
      <span class="decode" lang="en" aria-hidden="true">{{ text[1] }}</span>
    </template>
  </p>
</template>
