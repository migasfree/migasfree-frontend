<template>
  <div
    id="events-history"
    ref="eventsHistoryContainer"
    class="panel glass-panel overflow-hidden"
  >
    <q-expansion-item header-class="q-py-md q-px-lg" @show="loadEventsHistory">
      <template #header>
        <q-item-section>
          <span class="panel-title ellipsis">
            {{
              $gettext('History of events in the last %{ number } hours', {
                number: lastHours,
              })
            }}
          </span>
        </q-item-section>
      </template>

      <div v-if="loading" class="text-center q-py-md">
        <q-spinner-dots color="primary" size="3em" />
      </div>

      <StackedBarChart
        v-show="!loading"
        borderless
        :initial-data="eventsHistory"
        @get-link="(params) => $emit('get-link', params)"
      >
        <template #selector>
          <q-card-section
            class="row justify-center items-center q-py-sm q-gutter-sm"
          >
            <q-input
              v-model.number="lastHours"
              type="number"
              outlined
              dense
              hide-bottom-space
              class="hours-input"
              :label="$gettext('Last Hours')"
              min="1"
              max="720"
              :rules="[
                (val) => val > 0 || $gettext('Must be positive'),
                (val) => val <= 720 || $gettext('Max 720 hours (30 days)'),
              ]"
              @keydown.enter="updateEventsHistory"
            >
              <template #prepend>
                <q-icon :name="appIcon('clock')" aria-hidden="true" />
              </template>
            </q-input>

            <q-btn
              color="primary"
              class="update-btn"
              :icon="appIcon('update')"
              :disabled="loading"
              :loading="loading"
              :label="$gettext('Update')"
              @click="updateEventsHistory"
            />
          </q-card-section>
        </template>
      </StackedBarChart>
    </q-expansion-item>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue'
import { useGettext } from 'vue3-gettext'
import { useUiStore } from 'stores/ui'
import { EVENTS_HISTORY_HOURS } from 'config/app.conf'
import { useSmartRequest } from 'composables/smartRequest'
import StackedBarChart from 'components/chart/StackedBar'
import { appIcon } from 'composables/element'

defineEmits(['get-link'])

const { $gettext } = useGettext()
const uiStore = useUiStore()
const { smartRequest } = useSmartRequest()

const loading = ref(false)
const eventsHistory = reactive({})
const lastHours = ref(EVENTS_HISTORY_HOURS)
const eventsHistoryContainer = ref(null)

const calculateBeginDate = () => {
  if (lastHours.value <= 0) return ''

  const date = new Date()
  date.setHours(date.getHours() - lastHours.value)

  return `${date.getFullYear()}-${
    date.getMonth() + 1
  }-${date.getDate()}T${date.getHours()}`
}

const loadEventsHistory = async () => {
  const beginDate = calculateBeginDate()
  loading.value = true

  const endpoints = [
    { url: '/api/v1/token/stats/syncs/history/', key: 'syncs' },
    { url: '/api/v1/token/stats/errors/history/', key: 'errors' },
    { url: '/api/v1/token/stats/faults/history/', key: 'faults' },
    { url: '/api/v1/token/stats/migrations/history/', key: 'migrations' },
    { url: '/api/v1/token/stats/status-logs/history/', key: 'statusLogs' },
  ]

  const results = await Promise.all(
    endpoints.map(async ({ url, key }) => {
      try {
        const resp = await smartRequest(url, { begin: beginDate })
        return { key, data: resp.data }
      } catch (error) {
        uiStore.notifyError(error)
        return { key, data: null }
      }
    }),
  )

  const firstSuccess = results.find((r) => r.data?.x_labels)
  eventsHistory.xData = firstSuccess?.data?.x_labels ?? []

  eventsHistory.series = results.map((r) => ({
    type: 'line',
    smooth: true,
    name: r.data ? Object.keys(r.data.data)[0] : '',
    data: r.data ? Object.values(r.data.data)[0] : [],
  }))

  loading.value = false
  await nextTick()
  if (eventsHistoryContainer.value) {
    uiStore.scrollToElement(eventsHistoryContainer.value)
  }
}

const updateEventsHistory = () => {
  if (!lastHours.value || lastHours.value < 1) lastHours.value = 1
  if (lastHours.value > 720) lastHours.value = 720

  Object.assign(eventsHistory, { series: [], xData: [] })
  loadEventsHistory()
}
</script>

<style scoped>
.hours-input {
  width: 180px;
}

#events-history :deep(.chart-container) {
  margin-bottom: 0;
}
</style>
