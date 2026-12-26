<script setup lang="ts">
import Arrows from './Arrows.vue'

/** 应用页和公钥目录上方的邀请，link 为须在 GitHub 上修改的文件 */
defineProps<{ link: string }>()
</script>

<template>
  <a class="join" :href="link" target="_blank" rel="noreferrer">
    <slot />
    <Arrows />
  </a>
</template>

<style scoped>
.join {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin: 28px 0 40px;
  padding: 24px 24px 20px;
  background: var(--vp-c-bg-alt);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.6;
  text-decoration: none;
}

.join,
.join:hover {
  color: var(--vp-c-text-1);
}

.join::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 4px;
  background: linear-gradient(-55.4deg, #ffe500 50%, #00aef0 50%);
}

.arrows {
  flex: none;
}
</style>
