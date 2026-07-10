import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Dashboard from 'src/pages/Dashboard.vue'
import { createPageMountOptions } from '../utils/pageTestHelper'

const mockPush = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

vi.mock('components/dashboard/ComputerStats.vue', () => ({
  default: {
    name: 'ComputerStats',
    template:
      '<div class="computer-stats-stub" @get-link="$emit(\'get-link\', $event)"></div>',
    emits: ['get-link'],
  },
}))

vi.mock('components/dashboard/EventsHistory.vue', () => ({
  default: {
    name: 'EventsHistory',
    template:
      '<div class="events-history-stub" @get-link="$emit(\'get-link\', $event)"></div>',
    emits: ['get-link'],
  },
}))

vi.mock('components/dashboard/SyncStats.vue', () => ({
  default: {
    name: 'SyncStats',
    template:
      '<div class="sync-stats-stub" @get-link="$emit(\'get-link\', $event)"></div>',
    emits: ['get-link'],
  },
}))

describe('Dashboard.vue', () => {
  let wrapper

  const createWrapper = () => {
    const options = createPageMountOptions({
      router: {
        push: mockPush,
      },
      extraStubs: {
        Header: {
          template: '<div class="header-stub" />',
          props: ['title', 'icon'],
        },
      },
    })
    return mount(Dashboard, options)
  }

  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = createWrapper()
  })

  it('renders breadcrumbs and Header', () => {
    expect(wrapper.find('.breadcrumbs-stub').exists()).toBe(true)
    expect(wrapper.find('.header-stub').exists()).toBe(true)
  })

  it('renders the three decomposed dashboard widgets', () => {
    expect(wrapper.find('.computer-stats-stub').exists()).toBe(true)
    expect(wrapper.find('.events-history-stub').exists()).toBe(true)
    expect(wrapper.find('.sync-stats-stub').exists()).toBe(true)
  })

  it('navigates to the appropriate route when a widget emits get-link with project query', async () => {
    const computerStats = wrapper.find('.computer-stats-stub')
    await computerStats.trigger('get-link', {
      url: { name: 'computers-list', query: { status_in: 'assigned' } },
      data: { project_id: 12 },
    })

    expect(mockPush).toHaveBeenCalledWith({
      name: 'computers-list',
      query: {
        status_in: 'assigned',
        project_id: 12,
      },
    })
  })

  it('navigates based on model name when url is not present in parameters', async () => {
    const syncStats = wrapper.find('.sync-stats-stub')
    await syncStats.trigger('get-link', {
      data: { model: 'computer', project_id: 5 },
    })

    expect(mockPush).toHaveBeenCalledWith({
      name: 'computers-list',
      query: {
        project_id: 5,
      },
    })
  })
})
