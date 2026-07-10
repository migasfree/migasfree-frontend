import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import EventsHistory from 'src/components/dashboard/EventsHistory.vue'
import { createTestingPinia } from '@pinia/testing'

const mocks = vi.hoisted(() => ({
  smartRequest: {
    smartRequest: vi.fn(() =>
      Promise.resolve({
        data: {
          x_labels: ['12:00', '13:00'],
          data: {
            'History Event Type': [5, 10],
          },
        },
      }),
    ),
  },
}))

vi.mock('composables/smartRequest', () => ({
  useSmartRequest: () => mocks.smartRequest,
}))

vi.mock('composables/element', () => ({
  appIcon: () => 'icon-app',
}))

vi.mock('components/chart/StackedBar', () => ({
  default: {
    name: 'StackedBarChart',
    template: '<div class="stacked-bar-stub"><slot name="selector" /></div>',
    props: ['initialData'],
  },
}))

describe('EventsHistory.vue', () => {
  let wrapper

  const createWrapper = () => {
    return mount(EventsHistory, {
      global: {
        plugins: [createTestingPinia({ createSpy: vi.fn })],
        stubs: {
          'q-expansion-item': {
            template:
              '<div class="expansion-stub"><slot name="header" /><slot /></div>',
            emits: ['show'],
          },
          'q-spinner-dots': true,
        },
      },
    })
  }

  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = createWrapper()
  })

  it('renders expansion header with default hours text', () => {
    expect(wrapper.text()).toContain('History of events in the last')
  })

  it('loads history data and updates eventsHistory reactive state when expanded', async () => {
    const expansion = wrapper.findComponent('.expansion-stub')
    await expansion.vm.$emit('show')
    await flushPromises()

    expect(mocks.smartRequest.smartRequest).toHaveBeenCalled()
    const chart = wrapper.findComponent('.stacked-bar-stub')
    expect(chart.props('initialData').xData).toEqual(['12:00', '13:00'])
  })

  it('re-fetches history when Update button is clicked', async () => {
    const expansion = wrapper.findComponent('.expansion-stub')
    await expansion.vm.$emit('show')
    await flushPromises()

    mocks.smartRequest.smartRequest.mockClear()

    const updateBtn = wrapper.find('.update-btn')
    await updateBtn.trigger('click')
    await flushPromises()

    expect(mocks.smartRequest.smartRequest).toHaveBeenCalled()
  })
})
