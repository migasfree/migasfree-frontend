import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import RdpInstructions from 'src/components/computer/remote-access/RdpInstructions.vue'

const mockNotify = vi.fn()

vi.mock('quasar', () => ({
  useQuasar: () => ({ notify: mockNotify }),
}))

vi.mock('vue3-gettext', () => ({
  useGettext: () => ({ $gettext: (msg) => msg }),
}))

describe('RdpInstructions.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('builds shell-quoted RDP command and emits connected true', async () => {
    const wrapper = mount(RdpInstructions, {
      props: { cid: 42, username: 'DOMAIN\\admin' },
      global: {
        stubs: {
          'q-card': { template: '<div><slot /></div>' },
          'q-card-section': { template: '<div><slot /></div>' },
          'q-icon': true,
          'q-tooltip': true,
          'q-btn': {
            emits: ['click'],
            template:
              '<button class="copy-btn" @click="$emit(\'click\')"><slot /></button>',
          },
        },
      },
    })

    await flushPromises()
    expect(wrapper.find('code').text()).toBe(
      `migasfree-connect -t rdp -a 42 -m '${window.location.origin}' 'DOMAIN\\admin'`,
    )
    expect(wrapper.emitted('connection-change')).toEqual([[true]])
  })

  it('rejects non-numeric cid and emits connected false', async () => {
    const wrapper = mount(RdpInstructions, {
      props: { cid: '42; rm -rf /', username: 'admin' },
    })

    await flushPromises()
    expect(wrapper.find('code').text()).toBe('')
    expect(mockNotify).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Invalid computer identifier',
    })
    expect(wrapper.emitted('connection-change')).toEqual([[false]])
  })

  it('rejects unsafe username characters and emits connected false', async () => {
    const wrapper = mount(RdpInstructions, {
      props: { cid: 42, username: 'admin;id' },
    })

    await flushPromises()
    expect(wrapper.find('code').text()).toBe('')
    expect(mockNotify).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Invalid username characters',
    })
    expect(wrapper.emitted('connection-change')).toEqual([[false]])
  })

  it('copies command to clipboard on copy button click', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    const wrapper = mount(RdpInstructions, {
      props: { cid: 42, username: 'root' },
      global: {
        stubs: {
          'q-card': { template: '<div><slot /></div>' },
          'q-card-section': { template: '<div><slot /></div>' },
          'q-icon': true,
          'q-tooltip': true,
          'q-btn': {
            emits: ['click'],
            template:
              '<button class="copy-btn" @click="$emit(\'click\')"><slot /></button>',
          },
        },
      },
    })

    await flushPromises()
    await wrapper.find('.copy-btn').trigger('click')
    await flushPromises()

    expect(writeText).toHaveBeenCalledWith(
      `migasfree-connect -t rdp -a 42 -m '${window.location.origin}' 'root'`,
    )
    expect(mockNotify).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'positive',
        message: 'Command copied to clipboard',
      }),
    )
  })
})
