<script setup lang="ts">
import { withBase } from 'vitepress'

/** 应用的图标。没有图标时，在同样大小的方块中显示名称的首字 */
defineProps<{ app: { name: string; icon?: string } }>()
</script>

<template>
  <img v-if="app.icon" class="icon" :src="withBase(app.icon)" alt="" loading="lazy" />
  <span v-else class="icon" aria-hidden="true">{{ [...app.name][0] }}</span>
</template>

<style scoped>
.icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  object-fit: contain;
}

span {
  background: var(--vp-c-gray-soft);
  color: var(--vp-c-text-1);
  font-size: 24px;
  font-weight: 600;
}
</style>
