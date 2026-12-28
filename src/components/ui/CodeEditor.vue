<template>
  <v-ace-editor
    v-if="ready"
    v-model:value="code"
    :lang="highlightLang"
    :theme="editorTheme"
    :min-lines="10"
    :max-lines="50"
  />
  <CopyToClipboard size="md" :content="code" />
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import { VAceEditor } from 'vue3-ace-editor'
import CopyToClipboard from './CopyToClipboard'

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    required: false,
    default: 'python',
  },
})

const emit = defineEmits(['update:model-value'])

const $q = useQuasar()
const ready = ref(false)

const MODE_LOADERS = new Map([
  ['python', () => import('ace-builds/src-noconflict/mode-python')],
  ['sh', () => import('ace-builds/src-noconflict/mode-sh')],
  ['perl', () => import('ace-builds/src-noconflict/mode-perl')],
  ['php', () => import('ace-builds/src-noconflict/mode-php')],
  ['ruby', () => import('ace-builds/src-noconflict/mode-ruby')],
  ['batchfile', () => import('ace-builds/src-noconflict/mode-batchfile')],
  ['powershell', () => import('ace-builds/src-noconflict/mode-powershell')],
])

const THEME_LOADERS = new Map([
  ['chrome', () => import('ace-builds/src-noconflict/theme-chrome')],
  ['cobalt', () => import('ace-builds/src-noconflict/theme-cobalt')],
])

const EDITOR_LANGUAGES = new Map([
  ['python', 'python'],
  ['bash', 'sh'],
  ['perl', 'perl'],
  ['php', 'php'],
  ['ruby', 'ruby'],
  ['cmd', 'batchfile'],
  ['powershell', 'powershell'],
])

const highlightLang = computed(() => EDITOR_LANGUAGES.get(props.language))

const editorTheme = computed(() => {
  return $q.dark.isActive ? 'cobalt' : 'chrome'
})

const loadEditorAssets = async (lang, theme) => {
  const tasks = []
  const loadMode = MODE_LOADERS.get(lang)
  const loadTheme = THEME_LOADERS.get(theme)
  if (loadMode) tasks.push(loadMode())
  if (loadTheme) tasks.push(loadTheme())
  if (tasks.length > 0) await Promise.all(tasks)
  ready.value = true
}

watch(
  [highlightLang, editorTheme],
  ([lang, theme]) => {
    loadEditorAssets(lang, theme)
  },
  { immediate: true },
)

const code = computed({
  get: () => props.modelValue,
  set: (val) => {
    emit('update:model-value', val)
  },
})
</script>
