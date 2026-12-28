<template>
  <q-page padding>
    <Breadcrumbs :items="breadcrumbs" />

    <Header
      :title="$gettext('Build')"
      :icon="modelIcon(model)"
      :has-export-button="false"
    >
      <template #append>
        <MigasLink
          v-if="build.id"
          model="mgi/build"
          :pk="build.id"
          :value="breadcrumbDetailValue"
          hide-icon
        />
      </template>
      <template #actions>
        <q-btn
          v-if="build.status === 'completed' && !build.published"
          color="positive"
          :icon="appIcon('publish')"
          class="q-mr-sm"
          @click="togglePublish"
        >
          <q-tooltip>{{ $gettext('Publish') }}</q-tooltip>
        </q-btn>
        <q-btn
          v-if="build.status === 'completed' && build.published"
          color="negative"
          :icon="appIcon('unpublish')"
          class="q-mr-sm"
          @click="togglePublish"
        >
          <q-tooltip>{{ $gettext('Unpublish') }}</q-tooltip>
        </q-btn>
        <q-btn
          v-if="build.uri"
          color="primary"
          :icon="appIcon('download')"
          type="a"
          :href="safeHref(build.uri)"
          target="_blank"
          rel="noopener noreferrer"
          class="q-mr-sm"
        >
          <q-tooltip>{{ $gettext('Download Image') }}</q-tooltip>
        </q-btn>
        <q-btn color="primary" :icon="appIcon('doc')" @click="downloadLogs">
          <q-tooltip>{{ $gettext('Download Logs') }}</q-tooltip>
        </q-btn>
      </template>
    </Header>

    <div class="row q-col-gutter-lg q-mt-md">
      <!-- Left Column: Metrics & Meta -->
      <div class="col-12 col-md-4">
        <q-card class="metrics-card shadow-2 rounded-borders">
          <q-card-section>
            <div class="text-h6 text-weight-medium q-mb-md row items-center">
              <q-icon
                name="mdi-chart-timeline-variant"
                size="sm"
                class="q-mr-sm color-primary"
              />
              {{ $gettext('Metrics') }}
            </div>

            <!-- Status Indicator -->
            <div class="row items-center justify-between q-py-sm border-bottom">
              <span class="text-grey-8">{{ $gettext('Status') }}</span>
              <q-chip
                :color="getStatusColor(build.status)"
                text-color="white"
                :icon="getStatusIcon(build.status)"
                class="text-weight-bold text-uppercase q-px-sm"
              >
                {{ getStatusLabel(build.status) }}
              </q-chip>
            </div>

            <!-- Progress & Build Message -->
            <div
              v-if="
                build.status === 'building' ||
                (buildProgress !== null && buildProgress !== 0)
              "
              class="q-py-md border-bottom"
            >
              <div class="row items-center justify-between q-mb-sm">
                <span class="text-grey-8">{{ $gettext('Progress') }}</span>
                <span class="text-weight-bold text-primary font-monospace"
                  >{{ buildProgress }}%</span
                >
              </div>
              <q-linear-progress
                :value="buildProgress / 100"
                color="primary"
                track-color="grey-3"
                stripe
                animated
                class="q-mb-sm rounded-borders"
                style="height: 8px"
              />
              <div
                v-if="buildMessage"
                class="text-caption text-grey-7 italic text-center q-mt-xs"
              >
                {{ buildMessage }}
              </div>
            </div>

            <!-- Release Version -->
            <div class="row items-center justify-between q-py-sm border-bottom">
              <span class="text-grey-8">{{ $gettext('Release') }}</span>
              <MigasLink
                v-if="build.release && releaseName"
                model="mgi/release"
                :pk="build.release"
                :value="releaseName"
              />
              <q-spinner-dots
                v-else-if="build.release"
                color="primary"
                size="1em"
              />
              <span v-else class="text-weight-medium text-grey-6">--</span>
            </div>

            <!-- Flavour Profile -->
            <div class="row items-center justify-between q-py-sm border-bottom">
              <span class="text-grey-8">{{ $gettext('Flavour') }}</span>
              <MigasLink
                v-if="build.flavour && flavourName"
                model="mgi/flavour"
                :pk="build.flavour"
                :value="flavourName"
              />
              <q-spinner-dots
                v-else-if="build.flavour"
                color="primary"
                size="1em"
              />
              <span v-else class="text-weight-medium text-grey-6">--</span>
            </div>

            <!-- Task ID -->
            <div class="row items-center justify-between q-py-sm border-bottom">
              <span class="text-grey-8">{{ $gettext('Task ID') }}</span>
              <span class="font-monospace text-caption select-all text-grey-9">
                {{ build.task_id || '--' }}
              </span>
            </div>

            <!-- Started At -->
            <div class="row items-center justify-between q-py-sm border-bottom">
              <span class="text-grey-8">{{ $gettext('Started At') }}</span>
              <DateView v-if="build.started_at" :value="build.started_at" />
              <span v-else class="text-weight-medium text-grey-6">--</span>
            </div>

            <!-- Finished At -->
            <div class="row items-center justify-between q-py-sm border-bottom">
              <span class="text-grey-8">{{ $gettext('Finished At') }}</span>
              <DateView v-if="build.finished_at" :value="build.finished_at" />
              <span v-else class="text-weight-medium text-grey-6">--</span>
            </div>

            <!-- File Size -->
            <div class="row items-center justify-between q-py-sm">
              <span class="text-grey-8">{{ $gettext('Image Size') }}</span>
              <span class="text-weight-bold text-teal-8">
                {{ build.size ? formatBytes(build.size) : '--' }}
              </span>
            </div>
          </q-card-section>
        </q-card>

        <div
          v-if="isFinishedStatus(build.status)"
          class="row justify-end q-mt-md"
        >
          <q-btn
            flat
            round
            :icon="appIcon('delete')"
            :color="$q.dark.isActive ? 'white' : 'negative'"
            :class="{ 'reversed-delete': $q.dark.isActive }"
            @click="confirmRemove = true"
          >
            <q-tooltip>{{ $gettext('Delete') }}</q-tooltip>
          </q-btn>
        </div>
      </div>

      <!-- Right Column: Interactive Log Terminal -->
      <div class="col-12 col-md-8">
        <q-card class="terminal-card shadow-2 rounded-borders">
          <!-- Terminal Header Tools -->
          <q-card-section
            class="terminal-header row items-center justify-between q-py-sm q-px-md no-wrap"
          >
            <div class="row items-center q-gutter-x-sm">
              <span class="terminal-dot red"></span>
              <span class="terminal-dot yellow"></span>
              <span class="terminal-dot green"></span>
              <span class="q-ml-sm text-subtitle2 font-monospace text-white">{{
                $gettext('mgi_builder.log')
              }}</span>
            </div>

            <div class="row items-center q-gutter-x-md no-wrap">
              <!-- Search bar -->
              <q-input
                v-model="logSearchQuery"
                dense
                standout
                dark
                :placeholder="$gettext('Filter logs...')"
                class="terminal-search"
                clearable
              >
                <template #prepend>
                  <q-icon name="mdi-magnify" size="xs" />
                </template>
              </q-input>

              <!-- Autoscroll checkbox -->
              <q-checkbox
                v-model="autoscroll"
                dark
                dense
                color="green-5"
                :label="$gettext('Auto-scroll')"
                class="text-caption text-white font-monospace"
              />
            </div>
          </q-card-section>

          <!-- Console Terminal Output -->
          <div ref="logTerminal" class="terminal-body font-monospace q-pa-md">
            <template v-if="filteredLogLines.length > 0">
              <div
                v-for="(line, idx) in filteredLogLines"
                :key="idx"
                class="terminal-line"
                :class="getLineClass(line)"
              >
                <span class="line-number text-grey-7 select-none">{{
                  idx + 1
                }}</span>
                <span class="line-text">{{ line }}</span>
              </div>
            </template>
            <div
              v-else-if="logLines.length > 0"
              class="text-grey-6 text-center q-pa-xl"
            >
              {{ $gettext('No matching log entries found.') }}
            </div>
            <div
              v-else
              class="text-grey-6 text-center q-pa-xl row flex-center column q-gutter-md"
            >
              <q-spinner-cube color="green-5" size="2em" />
              <span>{{
                $gettext('Waiting for build engine log pipeline...')
              }}</span>
            </div>
          </div>
        </q-card>
      </div>
    </div>

    <RemoveDialog
      v-model="confirmRemove"
      @confirmed="removeBuild"
      @canceled="confirmRemove = false"
    />
  </q-page>
</template>

<script setup>
import {
  ref,
  reactive,
  computed,
  onMounted,
  onUnmounted,
  nextTick,
  watch,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGettext } from 'vue3-gettext'
import { useMeta, useQuasar } from 'quasar'

import { api } from 'boot/axios'
import { useUiStore } from 'stores/ui'

import Breadcrumbs from 'components/ui/Breadcrumbs'
import Header from 'components/ui/Header'
import MigasLink from 'components/MigasLink'
import DateView from 'components/ui/DateView'
import RemoveDialog from 'components/ui/RemoveDialog'

import { appIcon, modelIcon } from 'composables/element'
import { safeHref } from 'utils/format'

const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()
const { $gettext } = useGettext()
const $q = useQuasar()

const model = 'mgi/build'
const releaseName = ref('')
const flavourName = ref('')

const breadcrumbDetailValue = computed(() => {
  return build.__str__ || `#${route.params.id}`
})

const windowTitle = ref($gettext('Compilation Detail'))
useMeta(() => ({ title: windowTitle.value }))

const build = reactive({
  id: 0,
  release: undefined,
  flavour: undefined,
  task_id: '',
  status: 'queued',
  started_at: null,
  finished_at: null,
  uri: '',
  size: null,
  log: '',
})

const buildProgress = ref(0)
const buildMessage = ref('')
const logLines = ref([])
let nextStart = 0

const logSearchQuery = ref('')
const autoscroll = ref(true)
const logTerminal = ref(null)

const confirmRemove = ref(false)

const removeBuild = async () => {
  try {
    await api.delete(`/api/v1/token/mgi/build/${route.params.id}/`)
    uiStore.notifySuccess($gettext('Build deleted successfully.'))
    router.push({ name: 'builds-list' })
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const togglePublish = () => {
  const isPublishing = !build.published
  const message = isPublishing
    ? $gettext('Are you sure you want to publish this build image?')
    : $gettext('Are you sure you want to unpublish this build image?')

  $q.dialog({
    message,
    ok: {
      color: isPublishing ? 'positive' : 'negative',
      label: isPublishing ? $gettext('Publish') : $gettext('Unpublish'),
    },
    cancel: {
      flat: true,
      label: $gettext('Cancel'),
    },
    persistent: true,
  }).onOk(async () => {
    try {
      const url = `/api/v1/token/mgi/build/${route.params.id}/${isPublishing ? 'publish' : 'unpublish'}/`
      await api.post(url)
      uiStore.notifySuccess(
        isPublishing
          ? $gettext('Build published successfully!')
          : $gettext('Build unpublished successfully!'),
      )
      await loadBuild()
    } catch (error) {
      uiStore.notifyError(error)
    }
  })
}

const breadcrumbs = ref([
  {
    text: $gettext('Dashboard'),
    icon: appIcon('home'),
    to: 'home',
  },
  {
    text: $gettext('Golden Images'),
    icon: appIcon('golden-images'),
  },
  {
    text: $gettext('Builds'),
    icon: modelIcon(model),
    to: 'builds-dashboard',
  },
  {
    text: $gettext('Results'),
    icon: appIcon('results'),
    to: 'builds-list',
  },
  {
    text: breadcrumbDetailValue,
    icon: modelIcon(model),
  },
])

const filteredLogLines = computed(() => {
  if (logLines.value.length === 0) return []
  const lines = logLines.value
  if (!logSearchQuery.value) return lines
  const q = logSearchQuery.value.toLowerCase()
  return lines.filter((line) => line.toLowerCase().includes(q))
})

let pollingInterval = null

const updateWindowTitle = () => {
  if (build.__str__) {
    windowTitle.value = `${$gettext('Build')}: ${build.__str__} [${build.status.toUpperCase()}]`
  } else {
    windowTitle.value = `${$gettext('Build')} #${build.id} [${build.status.toUpperCase()}]`
  }
}

const loadBuild = async () => {
  try {
    const { data } = await api.get(
      `/api/v1/token/mgi/build/${route.params.id}/`,
    )
    Object.assign(build, data)

    if (build.release && !releaseName.value) {
      const relRes = await api.get(
        `/api/v1/token/mgi/release/${build.release}/`,
      )
      releaseName.value = relRes.data.__str__
    }

    if (build.flavour && !flavourName.value) {
      const flaRes = await api.get(
        `/api/v1/token/mgi/flavour/${build.flavour}/`,
      )
      flavourName.value = flaRes.data.__str__
    }

    updateWindowTitle()
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const fetchStatus = async () => {
  try {
    const { data } = await api.get(
      `/api/v1/token/mgi/build/${route.params.id}/status/`,
    )
    build.status = data.status
    build.task_id = data.task_id
    buildProgress.value = data.progress
    buildMessage.value = data.message
    updateWindowTitle()
  } catch (error) {
    console.error('Error fetching build status:', error)
    updateWindowTitle()
  }
}

const fetchLogs = async () => {
  try {
    const { data } = await api.get(
      `/api/v1/token/mgi/build/${route.params.id}/logs/`,
      { params: { start: nextStart } },
    )
    if (data.logs && data.logs.length > 0) {
      logLines.value.push(...data.logs)
    }
    nextStart = data.next_start
  } catch (error) {
    console.error('Error fetching build logs:', error)
  }
}

let isUnmounted = false
const MAX_LOG_PAGES = 500

const fetchAllLogs = async () => {
  let hasMore = true
  let iterations = 0
  nextStart = 0
  logLines.value = []
  try {
    while (hasMore && !isUnmounted && iterations < MAX_LOG_PAGES) {
      iterations += 1
      const { data } = await api.get(
        `/api/v1/token/mgi/build/${route.params.id}/logs/`,
        { params: { start: nextStart } },
      )
      if (isUnmounted) return
      if (data.logs && data.logs.length > 0) {
        logLines.value.push(...data.logs)
        const previousStart = nextStart
        nextStart = data.next_start
        if (nextStart <= previousStart) {
          hasMore = false
        }
      } else {
        hasMore = false
      }
    }
  } catch (error) {
    console.error('Error fetching all logs from manager:', error)
  }

  // Fallback to build.log from database if manager has no logs or is unavailable
  if (logLines.value.length === 0 && build.log) {
    logLines.value = build.log.split('\n')
  }
}

const isFinishedStatus = (status) => {
  if (!status) return false
  const s = status.toLowerCase()
  return ['completed', 'failed', 'cancelled', 'error'].includes(s)
}

const startPolling = () => {
  if (pollingInterval) return
  pollingInterval = setInterval(async () => {
    await fetchStatus()
    if (isFinishedStatus(build.status)) {
      stopPolling()
      await fetchAllLogs()
      await loadBuild()
    } else {
      await fetchLogs()
    }
  }, 3000)
}

const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
  }
}

onMounted(async () => {
  await loadBuild()
  await fetchStatus()
  if (!isFinishedStatus(build.status)) {
    nextStart = 0
    logLines.value = []
    await fetchLogs()
    if (!isFinishedStatus(build.status)) {
      startPolling()
    } else {
      await fetchAllLogs()
    }
  } else {
    await fetchAllLogs()
  }
})

onUnmounted(() => {
  isUnmounted = true
  stopPolling()
})

watch(
  filteredLogLines,
  () => {
    if (autoscroll.value && logTerminal.value) {
      nextTick(() => {
        const el = logTerminal.value
        if (el) {
          el.scrollTop = el.scrollHeight
        }
      })
    }
  },
  { deep: true },
)

const downloadLogs = () => {
  const blob = new Blob([logLines.value.join('\n')], {
    type: 'text/plain;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `build_${build.id}_log.txt`
  link.click()
  URL.revokeObjectURL(url)
}

const getLineClass = (line) => {
  const lower = line.toLowerCase()
  if (
    lower.includes('error') ||
    lower.includes('failed') ||
    lower.includes('crit')
  )
    return 'line-error'
  if (lower.includes('warning') || lower.includes('warn')) return 'line-warn'
  if (
    lower.includes('success') ||
    lower.includes('completed') ||
    lower.includes('done')
  )
    return 'line-success'
  return ''
}

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  // eslint-disable-next-line security/detect-object-injection
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getStatusColor = (status) => {
  if (!status) return 'grey-7'
  const s = status.toLowerCase()
  if (s === 'completed') return 'green-8'
  if (s === 'failed' || s === 'error') return 'red-8'
  if (s === 'cancelled') return 'grey-8'
  if (s === 'queued') return 'orange-7'
  return 'blue-8'
}

const getStatusIcon = (status) => {
  if (!status) return 'mdi-help-circle'
  const s = status.toLowerCase()
  if (s === 'completed') return 'mdi-check-circle-outline'
  if (s === 'failed' || s === 'error') return 'mdi-alert-circle-outline'
  if (s === 'cancelled') return 'mdi-close-circle-outline'
  if (s === 'queued') return 'mdi-clock-outline'
  return 'mdi-sync'
}

const getStatusLabel = (status) => {
  if (!status) return ''
  const s = status.toLowerCase()
  if (s === 'queued') return $gettext('Queued')
  if (s === 'running') return $gettext('Running')
  if (s === 'building') return $gettext('Building')
  if (s === 'completed') return $gettext('Completed')
  if (s === 'failed' || s === 'error') return $gettext('Failed')
  if (s === 'cancelled') return $gettext('Cancelled')
  if (s === 'fetching') return $gettext('Fetching')
  return status
}
</script>

<style scoped>
.color-primary {
  color: var(--brand-primary);
}

.metrics-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 20px;
}
[data-theme='dark'] .metrics-card {
  background: rgba(var(--bg-card-rgb), 0.4);
  backdrop-filter: blur(10px);
}
[data-theme='dark'] .metrics-card .text-grey-8 {
  color: #b0bec5 !important;
}
[data-theme='dark'] .metrics-card .text-grey-9 {
  color: #cfd8dc !important;
}

.border-bottom {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}
[data-theme='dark'] .border-bottom {
  border-bottom-color: rgba(255, 255, 255, 0.05);
}

/* Retro dark terminal styling */
.terminal-card {
  display: flex;
  flex-direction: column;
  flex-wrap: nowrap;
  background: #0d0e15;
  border: 1px solid #1e2030;
  border-radius: 20px;
  min-height: 520px;
  max-height: 640px;
  overflow: hidden;
}

.terminal-header {
  background: #141522;
  border-bottom: 1px solid #1e2030;
}

.terminal-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}
.terminal-dot.red {
  background: #ef4444;
}
.terminal-dot.yellow {
  background: #f59e0b;
}
.terminal-dot.green {
  background: #10b981;
}

.terminal-search {
  max-width: 200px;
}
.terminal-search :deep(.q-field__control) {
  background: #1d1e2e !important;
  border-radius: 8px;
  border: 1px solid #2e3047 !important;
}

.terminal-body {
  flex-grow: 1;
  overflow-y: auto;
  color: #a6accd;
  background: #0d0e15;
  line-height: 1.5;
  font-size: 0.85rem;
}

.terminal-line {
  white-space: pre-wrap;
  display: flex;
  align-items: flex-start;
  padding: 2px 0;
}

.line-number {
  min-width: 32px;
  display: inline-block;
  text-align: right;
  margin-right: 12px;
}

.line-text {
  flex: 1;
}

.line-error .line-text {
  color: #f87171;
}
.line-warn .line-text {
  color: #fbbf24;
}
.line-success .line-text {
  color: #34d399;
}
</style>
