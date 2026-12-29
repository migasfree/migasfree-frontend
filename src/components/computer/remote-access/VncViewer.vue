<template>
  <div ref="vncContainerRef" class="vnc-view"></div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

defineOptions({
  name: 'RemoteAccessVncViewer',
})

const props = defineProps({
  wsUrl: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    default: '',
  },
  scaling: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['connection-change'])

const vncContainerRef = ref(null)

let isUnmounted = false
let rfb = null

const initVnc = async () => {
  const { default: RFB } = await import('@novnc/novnc')
  if (isUnmounted || !vncContainerRef.value) return

  vncContainerRef.value.innerHTML = ''
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )
  if (isUnmounted || !vncContainerRef.value) return

  rfb = new RFB(vncContainerRef.value, props.wsUrl, {
    credentials: { password: props.password },
  })

  rfb.addEventListener('connect', () => {
    emit('connection-change', true)
    rfb.focus()
    rfb.scaleViewport = props.scaling
    rfb.resizeSession = false
  })

  rfb.addEventListener('disconnect', (e) => {
    emit('connection-change', false)
    if (e.detail.clean) {
      console.log('Clean VNC disconnect')
    } else {
      console.error('VNC Disconnect Error', e)
    }
  })
}

watch(
  () => props.scaling,
  (val) => {
    if (rfb) {
      rfb.scaleViewport = val
    }
  },
)

const sendCtrlAltDel = () => {
  if (rfb) {
    rfb.sendCtrlAltDel()
  }
}

const sendSuperKey = () => {
  if (rfb) {
    rfb.sendKey(0xffeb)
  }
}

const sendClipboard = (text) => {
  if (rfb && text) {
    rfb.clipboardPasteFrom(text)
  }
}

defineExpose({
  sendCtrlAltDel,
  sendSuperKey,
  sendClipboard,
})

onMounted(() => {
  initVnc().catch((err) => {
    console.error(err)
    emit('connection-change', false)
  })
})

onUnmounted(() => {
  isUnmounted = true
  if (rfb) {
    rfb.disconnect()
    rfb = null
  }
  emit('connection-change', false)
})
</script>

<style scoped>
.vnc-view {
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: center;
}

.vnc-view :deep(canvas) {
  max-width: 100%;
  max-height: 100%;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  border-radius: 8px;
}
</style>
