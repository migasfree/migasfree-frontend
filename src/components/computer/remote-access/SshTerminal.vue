<template>
  <div ref="terminalRef" class="terminal-view"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

defineOptions({
  name: 'RemoteAccessSshTerminal',
})

const props = defineProps({
  wsUrl: {
    type: String,
    required: true,
  },
  service: {
    type: String,
    required: true,
  },
  cid: {
    type: [Number, String],
    required: true,
  },
  username: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['connection-change', 'request-close'])

const terminalRef = ref(null)

let isUnmounted = false
let ws = null
let term = null
let fitAddon = null
let resizeListener = null
let resizeTimer = null
let closeDialogTimer = null

const stripControlChars = (value) =>
  String(value)
    .split('')
    .filter((ch) => {
      const code = ch.charCodeAt(0)
      return code >= 0x20 && code !== 0x7f
    })
    .join('')

const cleanup = () => {
  if (resizeTimer) {
    clearTimeout(resizeTimer)
    resizeTimer = null
  }
  if (closeDialogTimer) {
    clearTimeout(closeDialogTimer)
    closeDialogTimer = null
  }
  if (ws) {
    ws.close()
    ws = null
  }
  if (term) {
    term.dispose()
    term = null
  }
  fitAddon = null
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
  emit('connection-change', false)
}

const initTerminal = async () => {
  const [{ Terminal }, { FitAddon }] = await Promise.all([
    import('@xterm/xterm'),
    import('@xterm/addon-fit'),
    import('@xterm/xterm/css/xterm.css'),
  ])

  if (isUnmounted || !terminalRef.value) return

  ws = new WebSocket(props.wsUrl)
  term = new Terminal({
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: 14,
    cursorBlink: true,
    convertEol: true,
    theme: {
      background: '#121214',
      foreground: '#e4e4e7',
      cursor: '#00cc66',
      black: '#121214',
      red: '#ff5555',
      green: '#50fa7b',
      yellow: '#f1fa8c',
      blue: '#bd93f9',
      magenta: '#ff79c6',
      cyan: '#8be9fd',
      white: '#bfbfbf',
    },
  })

  fitAddon = new FitAddon()
  term.loadAddon(fitAddon)
  term.open(terminalRef.value)
  fitAddon.fit()

  const handleResize = () => {
    if (fitAddon) {
      fitAddon.fit()
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'resize',
            cols: term.cols,
            rows: term.rows,
          }),
        )
      }
    }
  }

  resizeListener = handleResize
  window.addEventListener('resize', resizeListener)

  term.onResize((size) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'resize',
          cols: size.cols,
          rows: size.rows,
        }),
      )
    }
  })

  term.onData((data) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      const hexData = Array.from(data)
        .map((char) => char.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
      ws.send(JSON.stringify({ data: hexData }))
    }
  })

  term.clear()
  const connMsg =
    props.service === 'ssh'
      ? `→ Connecting to ${stripControlChars(props.username.trim())}@Computer ${stripControlChars(props.cid)}...`
      : `→ Connecting to execute Sync on Computer ${stripControlChars(props.cid)}...`
  term.writeln(`\x1b[1;36m${connMsg}\x1b[0m`)

  ws.onopen = () => {
    emit('connection-change', true)
    term.writeln('\x1b[1;32m✓ Connected to WebSocket Proxy!\x1b[0m')
    term.writeln('')
    term.focus()

    if (props.service === 'sync') {
      ws.send(
        JSON.stringify({
          type: 'execute_command',
          command: 'migasfree sync',
        }),
      )
    }

    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(handleResize, 200)
  }

  ws.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data)
      if (message.type === 'data' && message.data) {
        const match = message.data.match(/.{1,2}/g)
        if (match) {
          const bytes = new Uint8Array(match.map((byte) => parseInt(byte, 16)))
          const text = new TextDecoder('utf-8').decode(bytes)
          term.write(text)
        }
      } else if (message.type === 'output') {
        term.write(message.data)
      } else if (message.type === 'command_complete') {
        term.writeln(
          '\r\n\x1b[1;32m✓ Synchronization completed successfully\x1b[0m',
        )
      } else if (message.type === 'command_error') {
        term.writeln(
          `\r\n\x1b[1;31m✗ Synchronization failed: ${stripControlChars(message.error)}\x1b[0m`,
        )
      } else if (message.status === 'closed') {
        term.writeln('\r\n\x1b[1;33m✗ Connection closed by remote host\x1b[0m')
        emit('connection-change', false)
      } else if (message.error) {
        term.writeln(
          `\r\n\x1b[1;31m✗ Error: ${stripControlChars(message.error)}\x1b[0m`,
        )
      }
    } catch (err) {
      console.error(err)
    }
  }

  ws.onerror = (error) => {
    console.error(error)
    term.writeln('\r\n\x1b[1;31m✗ WebSocket connection error\x1b[0m')
    emit('connection-change', false)
  }

  ws.onclose = () => {
    term.writeln('\r\n\x1b[1;33m✗ Connection disconnected\x1b[0m')
    emit('connection-change', false)
    if (props.service === 'ssh') {
      if (closeDialogTimer) clearTimeout(closeDialogTimer)
      closeDialogTimer = setTimeout(() => {
        emit('request-close')
        closeDialogTimer = null
      }, 1500)
    }
  }
}

onMounted(() => {
  initTerminal().catch((err) => {
    console.error(err)
    emit('connection-change', false)
  })
})

onUnmounted(() => {
  isUnmounted = true
  cleanup()
})
</script>

<style scoped>
.terminal-view {
  width: 100%;
  height: 100%;
  padding: 12px;
  box-sizing: border-box;
}

.terminal-view :deep(.xterm) {
  padding: 8px;
}
</style>
