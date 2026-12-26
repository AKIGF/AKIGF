<script setup lang="ts">
import { onMounted } from 'vue'
import VPLocalSearchBox from 'vitepress/dist/client/theme-default/components/VPLocalSearchBox.vue'
import { rewind } from './motion'

/** VitePress 的搜索框，关闭时同样有动画。由 config.mts 替换原有的组件 */
const emit = defineEmits<{ close: [] }>()

let box: HTMLElement
let opening: Animation[]

onMounted(() => {
  box = document.querySelector<HTMLElement>('.VPLocalSearchBox')!
  opening = box.getAnimations({ subtree: true })
})

async function close() {
  if (box.inert) return
  box.inert = true // 收起期间不再接受点击和输入
  await rewind(opening)
  emit('close')
}
</script>

<template>
  <VPLocalSearchBox @close="close" />
</template>
