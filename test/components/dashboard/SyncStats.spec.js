import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import SyncStats from 'src/components/dashboard/SyncStats.vue'
import { createTestingPinia } from '@pinia/testing'

const mocks = vi.hoisted(() => ({
  references: {
    getProjects: vi.fn().mockResolvedValue([{ id: 1, name: 'Project Alpha' }]),
  },
  smartRequest: {
    smartRequest: vi.fn((url) => {
      if (url.includes('/projects')) {
        return Promise.resolve({
          data: {
            results: [{ id: 1, name: 'Project Alpha' }],
          },
        })
      }
      return Promise.resolve({
        data: {
          x_labels: ['Jan', 'Feb'],
          data: {
            Total: [10, 20],
          },
        },
      })
    }),
  },
}))

vi.mock('composables/smartRequest', () => ({
  useSmartRequest: () => mocks.smartRequest,
}))

vi.mock('stores/references', () => ({
  useReferencesStore: () => mocks.references,
}))

vi.mock('composables/element', () => ({
  appIcon: () => 'icon-app',
}))

vi.mock('components/chart/StackedBar', () => ({
  default: {
    name: 'StackedBarChart',
    template: '<div class="stacked-bar-stub"><slot name="selector" /></div>',
    props: ['initialData', 'endPoint'],
  },
}))

vi.mock('components/ui/MonthInput', () => ({
  default: {
    name: 'MonthInput',
    template: '<div class="month-input-stub" />',
    props: ['modelValue'],
  },
}))

describe('SyncStats.vue', () => {
  let wrapper

  const createWrapper = () => {
    return mount(SyncStats, {
      global: {
        plugins: [createTestingPinia({ createSpy: vi.fn })],
        stubs: {
          'q-spinner-dots': true,
        },
      },
    })
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads projects and monthly syncs on mounted', async () => {
    wrapper = createWrapper()
    await flushPromises()

    expect(mocks.references.getProjects).toHaveBeenCalled()
    expect(mocks.smartRequest.smartRequest).toHaveBeenCalledWith(
      '/api/v1/token/stats/syncs/monthly/',
      expect.anything(),
    )

    const charts = wrapper.findAll('.stacked-bar-stub')
    expect(charts.length).toBe(2)
  })

  it('triggers a re-fetch of monthly syncs when Update button is clicked', async () => {
    wrapper = createWrapper()
    await flushPromises()

    mocks.smartRequest.smartRequest.mockClear()

    const updateBtn = wrapper.find('.update-btn')
    await updateBtn.trigger('click')
    await flushPromises()

    expect(mocks.smartRequest.smartRequest).toHaveBeenCalledWith(
      '/api/v1/token/stats/syncs/monthly/',
      expect.anything(),
    )
  })
})
