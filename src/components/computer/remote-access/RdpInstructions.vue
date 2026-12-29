<template>
  <div class="rdp-view flex flex-center text-white q-pa-xl">
    <q-card class="rdp-info-card text-center q-pa-lg">
      <q-card-section>
        <q-icon
          name="mdi-microsoft-windows"
          size="64px"
          class="text-primary q-mb-md"
        />
        <div class="text-h5 text-weight-bold q-mb-md">
          {{ $gettext('Remote RDP Connection') }}
        </div>
        <div class="text-body2 opacity-80 max-width-text q-mx-auto">
          {{
            $gettext(
              'To connect via RDP, copy and run the following command in your local system terminal:',
            )
          }}
        </div>
      </q-card-section>

      <q-card-section class="command-block-section q-mt-md">
        <code class="command-code">{{ rdpCommand }}</code>
        <q-btn
          flat
          round
          dense
          icon="mdi-content-copy"
          color="primary"
          class="copy-command-btn"
          :aria-label="$gettext('Copy command')"
          @click="copyRdpCommand"
        >
          <q-tooltip>{{ $gettext('Copy command') }}</q-tooltip>
        </q-btn>
      </q-card-section>

      <q-card-section class="q-mt-md">
        <div class="text-caption opacity-60">
          {{
            $gettext(
              'Make sure you have "migasfree-connect" utility installed on your local machine.',
            )
          }}
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useGettext } from 'vue3-gettext'
import { useQuasar } from 'quasar'

defineOptions({
  name: 'RemoteAccessRdpInstructions',
})

const props = defineProps({
  cid: {
    type: [Number, String],
    required: true,
  },
  username: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['connection-change'])

const { $gettext } = useGettext()
const $q = useQuasar()

const rdpCommand = ref('')

const SAFE_RDP_USER_RE = /^[a-zA-Z0-9._\\@-]+$/
const shellQuote = (value) => `'${String(value).replace(/'/g, `'\\''`)}'`

const buildRdpCommand = () => {
  rdpCommand.value = ''
  const cid = String(props.cid)
  if (!/^\d+$/.test(cid)) {
    $q.notify({
      type: 'negative',
      message: $gettext('Invalid computer identifier'),
    })
    emit('connection-change', false)
    return
  }

  const rawUser = props.username.trim()
  if (rawUser && !SAFE_RDP_USER_RE.test(rawUser)) {
    $q.notify({
      type: 'negative',
      message: $gettext('Invalid username characters'),
    })
    emit('connection-change', false)
    return
  }

  const managerUrl = window.location.origin
  const userPart = rawUser ? ` ${shellQuote(rawUser)}` : ''
  rdpCommand.value = `migasfree-connect -t rdp -a ${cid} -m ${shellQuote(managerUrl)}${userPart}`
  emit('connection-change', true)
}

const copyRdpCommand = () => {
  if (!rdpCommand.value) return
  navigator.clipboard
    .writeText(rdpCommand.value)
    .then(() => {
      $q.notify({
        type: 'positive',
        message: $gettext('Command copied to clipboard'),
        timeout: 2000,
      })
    })
    .catch((err) => {
      console.error('Failed to copy: ', err)
    })
}

onMounted(buildRdpCommand)
watch(() => [props.cid, props.username], buildRdpCommand)
</script>

<style scoped>
.rdp-view {
  width: 100%;
  height: 100%;
}

.rdp-info-card {
  background: #1e1e24;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  max-width: 550px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
}

.max-width-text {
  max-width: 400px;
}

.command-block-section {
  background: #121214;
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
}

.command-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.9rem;
  color: #a78bfa;
  word-break: break-all;
  text-align: left;
}

.copy-command-btn {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.copy-command-btn:hover {
  background: rgba(var(--brand-primary-rgb), 0.1);
}
</style>
