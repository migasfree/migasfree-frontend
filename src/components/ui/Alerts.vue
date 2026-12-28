<template>
  <q-btn-dropdown
    v-if="isAlertsVisible"
    flat
    no-caps
    dense
    class="alerts-dropdown"
    content-class="alerts-menu"
    dropdown-icon="mdi-chevron-down"
  >
    <template #label>
      <div class="alerts-pill">
        <div class="alerts-pill-main">
          <q-icon :name="appIcon('alert')" size="18px" aria-hidden="true" />
          <span class="alerts-count">{{ totalAlerts }}</span>
        </div>
      </div>
      <q-tooltip>{{ $gettext('Alerts') }}</q-tooltip>
    </template>

    <q-list v-if="alerts.length" class="alerts-list">
      <q-item
        v-for="(item, index) in alerts"
        :key="index"
        v-close-popup
        clickable
        class="alert-item"
        :to="resolveAlertLink(item.api)"
      >
        <q-item-section avatar>
          <div
            :class="[
              'alert-icon-flat',
              `text-${LEVEL_COLORS[item.level] || 'grey'}`,
            ]"
          >
            <q-icon
              :name="TARGET_ICONS[item.target] || 'mdi-cloud'"
              size="22px"
              aria-hidden="true"
            />
          </div>
        </q-item-section>

        <q-item-section>
          <q-item-label class="alert-msg">
            {{ resolveAlertText(item) }}
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <q-badge
            :color="LEVEL_COLORS[item.level] || 'grey'"
            class="alert-value-badge"
          >
            {{ item.result }}
          </q-badge>
        </q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useGettext } from 'vue3-gettext'

import { api } from 'boot/axios'
import { useUiStore } from 'stores/ui'
import { useAuthStore } from 'stores/auth'
import { appIcon } from 'composables/element'

const { $gettext } = useGettext()
const router = useRouter()
const authStore = useAuthStore()
const uiStore = useUiStore()

const alerts = ref([])
const totalAlerts = ref(0)
const socket = ref(null)

const { loggedIn } = storeToRefs(authStore)

// --- Static maps ---

const LEVEL_COLORS = {
  critical: 'negative',
  error: 'negative',
  warning: 'warning',
  info: 'info',
  success: 'positive',
}

const TARGET_ICONS = {
  computer: 'mdi-laptop',
  server: 'mdi-cloud',
}

const ROUTE_MAP = {
  errors: 'errors-list',
  faults: 'faults-list',
  notifications: 'notifications-list',
  package_sets: 'package-sets-list',
  packages: 'packages-list',
  deployments: 'deployments-list',
  messages: 'messages-list',
}

// --- Computed ---

const isAlertsVisible = computed(
  () => loggedIn.value && (alerts.value.length > 0 || totalAlerts.value > 0),
)

// --- Data ---

const updateData = (newData) => {
  if (!Array.isArray(newData)) {
    console.warn('Alerts.vue: newData is not an array', newData)
    return
  }
  alerts.value = newData.filter((item) => parseInt(item.result) > 0)
  totalAlerts.value = alerts.value.reduce(
    (acc, item) => acc + parseInt(item.result),
    0,
  )
}

const loadAlerts = async () => {
  try {
    const { data } = await api.get('/api/v1/token/stats/alerts/')
    updateData(data)
  } catch (error) {
    if (error?.response?.status === 403) {
      authStore.reset?.()
      router.push({ name: 'login' })
    }
    uiStore.notifyError(error)
  }
}

// --- Route & text resolution ---

const resolveAlertLink = (value) => {
  if (!value?.model) return value

  const query = value.query
    ? Object.fromEntries(
        Object.entries(value.query).map(([k, v]) => [
          k,
          typeof v === 'boolean' ? v.toString() : v,
        ]),
      )
    : {}

  const name = ROUTE_MAP[value.model]
  return name ? { name, query } : value
}

const resolveAlertText = (item) => {
  const { api: alertApi } = item
  if (!alertApi?.model) return item.msg

  const staticMessages = {
    packages: $gettext('Orphan Packages'),
    notifications: $gettext('Unchecked Notifications'),
    faults: $gettext('Unchecked Faults'),
    errors: $gettext('Unchecked Errors'),
  }
  if (alertApi.model in staticMessages) return staticMessages[alertApi.model]

  const query = alertApi.query ?? {}

  if (alertApi.model === 'deployments') {
    if ('id_in' in query) return $gettext('Generating Repositories')
    if ('percent__lt' in query) return $gettext('Active schedule Deployments')
    if ('percent__gte' in query)
      return $gettext('Finished schedule Deployments')
  }

  if (alertApi.model === 'messages') {
    if ('created_at__gte' in query)
      return $gettext('Synchronizing Computers Now')
    if ('created_at__lt' in query) return $gettext('Delayed Computers')
  }

  return item.msg
}

const WS_RECONNECT_BASE = 1000
const WS_RECONNECT_MAX = 30000
const WS_MAX_RETRIES = 10
const wsReconnectDelay = ref(WS_RECONNECT_BASE)
let wsReconnectAttempts = 0
let wsReconnectTimer = null

const clearReconnectTimer = () => {
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
}

const buildAlertsWsUrl = (serverUrl) => {
  try {
    const parsed = new URL(serverUrl)
    const wsScheme = parsed.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${wsScheme}//${parsed.host}/alerts/`
  } catch {
    return null
  }
}

const connectWS = () => {
  if (!authStore.token) return
  const wsUrl = buildAlertsWsUrl(uiStore.server)
  if (!wsUrl) return
  clearReconnectTimer()

  socket.value = new WebSocket(wsUrl)

  socket.value.onopen = () => {
    wsReconnectDelay.value = WS_RECONNECT_BASE
    wsReconnectAttempts = 0
    socket.value?.send(JSON.stringify({ type: 'auth', token: authStore.token }))
  }
  socket.value.onmessage = (event) => {
    let payload
    try {
      payload = JSON.parse(event.data)
    } catch {
      return
    }
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      if (payload.type === 'auth_ok') return
      if (payload.type === 'auth_error') {
        socket.value?.close(4401)
        authStore.reset?.()
        return
      }
    }
    updateData(payload)
  }
  socket.value.onclose = (event) => {
    if (
      !loggedIn.value ||
      event?.code === 4401 ||
      wsReconnectAttempts >= WS_MAX_RETRIES
    ) {
      return
    }
    clearReconnectTimer()
    const jitter = Math.floor(Math.random() * 500)
    wsReconnectAttempts += 1
    wsReconnectTimer = setTimeout(() => {
      wsReconnectTimer = null
      connectWS()
    }, wsReconnectDelay.value + jitter)
    wsReconnectDelay.value = Math.min(
      wsReconnectDelay.value * 2,
      WS_RECONNECT_MAX,
    )
  }
  socket.value.onerror = () => {
    socket.value?.close()
  }
}

// --- Lifecycle ---

onMounted(async () => {
  if (loggedIn.value) {
    await loadAlerts()
    connectWS()
  }
})

onUnmounted(() => {
  clearReconnectTimer()
  socket.value?.close()
})

watch(loggedIn, (val) => {
  if (val) {
    loadAlerts()
    connectWS()
  } else {
    clearReconnectTimer()
    socket.value?.close()
    socket.value = null
  }
})

defineExpose({
  resolveAlertLink,
  resolveAlertText,
})
</script>

<style scoped>
.alerts-dropdown {
  margin: 0 8px;
  border-radius: 24px;
}

/* Pill trigger */
.alerts-pill {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 4px 4px 12px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  height: 32px;
  transition: all 0.3s ease;
}

.alerts-dropdown:hover .alerts-pill {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.alerts-pill-main {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
}

.alerts-count {
  font-weight: 700;
  font-size: 0.9rem;
  min-width: 20px;
  text-align: center;
}

/* Icon circle */
.alert-icon-flat {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--brand-primary-rgb), 0.05);
  transition: all 0.2s ease;
}

.alert-item:hover .alert-icon-flat {
  transform: scale(1.05);
  background: rgba(var(--brand-primary-rgb), 0.1);
}

/* List items */
.alerts-list {
  background: transparent !important;
  padding: 8px 0;
}

.alert-item {
  padding: 12px 16px;
}

.alert-item:hover {
  background: rgba(var(--brand-primary-rgb), 0.05) !important;
}

.alert-msg {
  font-weight: 700;
}

.alert-value-badge {
  font-weight: 700;
  border-radius: 6px;
  padding: 4px 8px;
  color: #ffffff;
}

:deep(.q-btn-dropdown__arrow) {
  margin-left: 4px;
  opacity: 0.7;
  font-size: 18px;
  color: white;
}

/* Dark mode */
[data-theme='dark'] .alert-value-badge {
  color: #0d0807 !important;
}
[data-theme='dark'] .alert-icon-flat {
  background: rgba(255, 255, 255, 0.05);
}

[data-theme='dark'] .alert-item:hover .alert-icon-flat {
  background: rgba(255, 255, 255, 0.1);
}

[data-theme='dark'] .alert-item:hover {
  background: rgba(255, 255, 255, 0.05);
}
</style>
