import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import RemoteAccess from 'src/components/computer/RemoteAccess.vue'

const mockApiGet = vi.fn()
const mockApiPost = vi.fn()
const mockNotify = vi.fn()

vi.mock('boot/axios', () => ({
  api: {
    defaults: { baseURL: 'https://migas.example.com' },
    get: (...args) => mockApiGet(...args),
    post: (...args) => mockApiPost(...args),
  },
}))

vi.mock('quasar', () => ({
  useQuasar: () => ({ notify: mockNotify }),
}))

vi.mock('vue3-gettext', () => ({
  useGettext: () => ({ $gettext: (msg) => msg }),
}))

describe('RemoteAccess.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: false,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const mountComponent = (props = { cid: 12 }) =>
    mount(RemoteAccess, {
      props,
      global: {
        stubs: {
          'q-spinner-dots': true,
          'q-tooltip': true,
          'q-menu': true,
          'q-list': true,
          'q-item': true,
          'q-item-section': true,
          'q-card': { template: '<div><slot /></div>' },
          'q-card-section': { template: '<div><slot /></div>' },
          'q-card-actions': { template: '<div><slot /></div>' },
          'q-toolbar': { template: '<div><slot /></div>' },
          'q-toolbar-title': { template: '<div><slot /></div>' },
          'q-space': true,
          'q-icon': true,
          'q-input': true,
          'q-dialog': { template: '<div class="q-dialog"><slot /></div>' },
          'q-btn': {
            props: ['label'],
            emits: ['click'],
            template:
              '<button class="q-btn" @click="$emit(\'click\')">{{ label }}<slot /></button>',
          },
          SshTerminal: true,
          VncViewer: true,
          RdpInstructions: true,
        },
      },
    })

  it('fetches status on mount and renders online badge and service buttons', async () => {
    mockApiGet.mockResolvedValueOnce({
      data: {
        status: 'online',
        services: ['ssh', 'vnc', 'rdp'],
        name: 'PC-12',
      },
    })

    const wrapper = mountComponent()
    await flushPromises()

    expect(mockApiGet).toHaveBeenCalledWith(
      '/api/v1/token/computers/12/remote-access/',
      { silent: true },
    )
    expect(wrapper.find('.status-badge--online').exists()).toBe(true)
    const text = wrapper.text()
    expect(text).toContain('SSH')
    expect(text).toContain('VNC')
    expect(text).toContain('RDP')
    expect(text).toContain('SYNC')
  })

  it('hides widget and stops polling on 403 Forbidden', async () => {
    mockApiGet.mockRejectedValueOnce({ response: { status: 403 } })

    const wrapper = mountComponent()
    await flushPromises()

    expect(wrapper.find('.remote-access-compact').exists()).toBe(false)

    vi.advanceTimersByTime(60000)
    await flushPromises()
    expect(mockApiGet).toHaveBeenCalledTimes(1)
  })

  it('skips status polling while document is hidden', async () => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    })

    mountComponent()
    await flushPromises()

    expect(mockApiGet).not.toHaveBeenCalled()
  })

  it('encodes cid in status request URL', async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { status: 'offline', services: [] },
    })

    mountComponent({ cid: '12/extra' })
    await flushPromises()

    expect(mockApiGet).toHaveBeenCalledWith(
      '/api/v1/token/computers/12%2Fextra/remote-access/',
      { silent: true },
    )
  })
})
