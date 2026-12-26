<script setup lang="ts">
/** 支持的格式，每种格式各占一框，签名版的 Signed 以反色显示 */
defineProps<{ formats: string[] }>()
</script>

<template>
  <p>
    <span v-for="format in formats" :key="format">
      {{ format.replace(/ Signed$/, '') }}
      <b v-if="format.endsWith(' Signed')">Signed</b>
    </span>
  </p>
</template>

<style scoped>
p {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

span {
  border: 1px solid var(--vp-c-border);
  padding: 0 8px;
  color: var(--vp-c-text-1);
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}

b {
  display: inline-block;
  margin-right: -8px;
  padding: 0 7px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-weight: 500;
}
</style>
