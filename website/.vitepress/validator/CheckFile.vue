<script lang="ts">
import { createValidator, type Problem } from '@akigf/validator/core'
import schema from '../../../schema/akigf-v1.0.schema.json'

const checkArchive = createValidator(schema)
</script>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import example from '../../../examples/akigf-v1.0-example.json?raw'

const { lang } = useData()
const ui = computed(() => lang.value === 'en' ? {
  choose: 'Choose file',
  single: 'Select one file at a time.',
  read: 'Read file',
  unreadable: 'Unable to read the file. Check that the file is accessible and encoded in UTF-8.',
  loading: 'Reading file…',
  drop: 'or drop a JSON file here',
  load: 'Load example',
  sample: 'Example file',
  placeholder: 'Paste JSON here',
  label: 'JSON input',
  check: 'Validate',
  clear: 'Clear',
  failed: 'Validation failed',
  passed: 'No format errors found',
  locations: (count: number) => ` (${count} fields)`,
} : {
  choose: '选择文件',
  single: '请每次选择一份档案。',
  read: '读取文件',
  unreadable: '无法读取档案，请确认文件可用且编码为 UTF-8。',
  loading: '正在读取文件…',
  drop: '或将 JSON 文件拖至此处',
  load: '载入示例',
  sample: '示例档案',
  placeholder: '在此粘贴 JSON 内容',
  label: 'JSON 内容',
  check: '开始校验',
  clear: '清空',
  failed: '校验未通过',
  passed: '未发现格式问题',
  locations: (count: number) => `（共 ${count} 处）`,
})

const picker = ref<HTMLInputElement>()
const source = ref('')
const name = ref('')
const reading = ref(false)
const dragging = ref(false)
const result = ref<Problem | null | undefined>()
const hints = ref<Problem[]>([])
let revision = 0

function reset(text = '', label = '') {
  revision++
  result.value = undefined
  hints.value = []
  reading.value = false
  source.value = text
  name.value = label
}

function check() {
  const notices: Problem[] = []
  result.value = checkArchive(source.value, notices, lang.value) ?? null
  hints.value = notices
}

async function openFile(files: FileList | null) {
  dragging.value = false
  if (!files?.length) return
  const { 0: file, length } = files
  if (picker.value) picker.value.value = ''
  if (length !== 1) {
    reset()
    result.value = { path: ui.value.choose, message: ui.value.single }
    return
  }
  reset('', file.name)
  const current = revision
  reading.value = true
  try {
    const data = await file.arrayBuffer()
    if (revision !== current) return
    // 保留 BOM，由格式检查报告文件开头的问题。
    source.value = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data)
  } catch {
    if (revision === current) result.value = { path: ui.value.read, message: ui.value.unreadable }
    return
  } finally {
    if (revision === current) reading.value = false
  }
  check()
}
</script>

<template>
  <div
    class="checker"
    :class="{ dragging }"
    @dragover.prevent="dragging = true"
    @dragleave.self="dragging = false"
    @drop.prevent="openFile($event.dataTransfer?.files ?? null)"
  >
    <input ref="picker" type="file" accept=".json,application/json" hidden @change="openFile(picker!.files)" />
    <div class="top">
      <button type="button" class="pick" @click="picker?.click()">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
          <path d="M1.5 12V3H6l1.5 1.5h7v2M1.5 13l1.8-6h11.5L13 13z" />
        </svg>
        {{ ui.choose }}
      </button>
      <span class="filename" :title="name">{{ reading ? ui.loading : name || ui.drop }}</span>
      <button type="button" class="sample" @click="reset(example, ui.sample)">{{ ui.load }}</button>
    </div>
    <textarea
      :value="source"
      spellcheck="false"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      translate="no"
      :placeholder="ui.placeholder"
      :aria-label="ui.label"
      rows="10"
      @input="reset(($event.target as HTMLTextAreaElement).value)"
      @keydown.ctrl.enter.prevent="check"
      @keydown.meta.enter.prevent="check"
    ></textarea>
    <div class="actions">
      <button type="button" class="start" :disabled="reading || !source" @click="check">{{ ui.check }}</button>
      <button type="button" class="clear" :disabled="!source && !name && !result" @click="reset()">{{ ui.clear }}</button>
    </div>
    <div role="status" aria-live="polite" aria-atomic="true">
      <div v-if="result !== undefined" class="report">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path v-if="result || hints.length" d="M10 2l9 16H1zM10 7v5m0 1.8v1.7" />
          <path v-else d="M2 10l5.5 5.5L18 5" />
        </svg>
        <div>
          <strong>{{ result ? ui.failed : ui.passed }}</strong>
          <template v-if="result">
            <code>{{ result.path }}</code>
            <div>{{ result.message }}</div>
          </template>
          <template v-else-if="hints.length">
            <code class="paths">{{ hints.map(hint => hint.path).join('\n') }}</code>
            <div>{{ hints[0].message }}<span v-if="hints.length > 1">{{ ui.locations(hints.length) }}</span></div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.checker {
  margin: 24px 0;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
}

.dragging {
  outline: 2px dashed var(--vp-c-text-1);
  outline-offset: 3px;
}

.dragging > * {
  pointer-events: none;
}

.top,
.actions,
button,
.report {
  display: flex;
  align-items: center;
  gap: 12px;
}

.top,
.actions {
  flex-wrap: wrap;
  padding: 12px 16px;
}

button {
  flex: none;
  gap: 8px;
  min-height: 36px;
  font-weight: 600;
}

button:not(:disabled):hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

button:disabled {
  opacity: 0.5;
  cursor: default;
}

button:focus-visible,
textarea:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.pick {
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
}

.filename {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}

textarea {
  display: block;
  width: 100%;
  min-height: 160px;
  resize: vertical;
  padding: 16px;
  border-block: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: inherit;
  font: 13px/1.6 var(--vp-font-family-mono);
  tab-size: 2;
}

textarea:focus-visible {
  outline-offset: -2px;
}

.start {
  padding: 0 22px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.start:focus-visible {
  outline-color: var(--vp-c-text-1);
}

.start:not(:disabled):hover {
  background: var(--vp-button-brand-hover-bg);
  text-decoration: none;
}

.clear {
  padding: 0 8px;
}

.report {
  align-items: flex-start;
  border-top: 1px solid var(--vp-c-divider);
  padding: 16px;
  background: var(--vp-c-bg);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.report svg {
  flex: none;
  margin-top: 2px;
}

.report code {
  display: block;
  width: fit-content;
  max-width: 100%;
  margin: 6px 0;
  white-space: pre-wrap;
}

.report .paths {
  max-height: 12em;
  overflow: auto;
}

@media (max-width: 520px) {
  .top {
    gap: 4px 12px;
    justify-content: space-between;
  }

  .filename {
    order: 1;
    flex-basis: 100%;
  }

  textarea {
    font-size: 16px;
  }
}
</style>
