import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DeviceList from 'src/pages/devices/devices/results/list.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/devices' },
  api: { get: vi.fn() },
  elementComposables: {
    appIcon: () => 'icon-app',
  },
}))

vi.mock('vue-router', () => ({
  useRouter: () => mocks.router,
  useRoute: () => mocks.route,
}))

vi.mock('boot/axios', () => ({
  api: mocks.api,
}))

vi.mock('composables/element', () => mocks.elementComposables)

vi.mock('composables/listConfig', () => ({
  useListConfig: () => ({
    title: 'Devices',
    breadcrumbs: { value: [{ to: '' }, { to: '' }] },
    columns: [],
  }),
}))

vi.mock('composables/filterHelper', () => ({
  useFilterHelper: () => ({
    setFilterItems: vi.fn(),
  }),
}))

describe('devices/devices/results/list.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.api.get.mockImplementation((url) => {
      if (url.includes('/models/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Model 1' }] },
        })
      }
      if (url.includes('/manufacturers/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Manufacturer 1' }] },
        })
      }
      if (url.includes('/connections/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Connection 1' }] },
        })
      }
      return Promise.resolve({ data: {} })
    })
  })

  const createWrapper = (options = {}) => {
    return mount(
      DeviceList,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        ...options,
      }),
    )
  }

  it('renders TableResults and Breadcrumbs', async () => {
    wrapper = createWrapper()
    await flushPromises()
    expect(wrapper.find('.table-results-stub').exists()).toBe(true)
    expect(wrapper.find('.breadcrumbs-stub').exists()).toBe(true)
  })

  it('loads filter options on mount', async () => {
    wrapper = createWrapper()
    await flushPromises()

    expect(mocks.api.get).toHaveBeenCalledWith('/api/v1/token/devices/models/')
    expect(mocks.api.get).toHaveBeenCalledWith(
      '/api/v1/token/devices/manufacturers/',
    )
    expect(mocks.api.get).toHaveBeenCalledWith(
      '/api/v1/token/devices/connections/',
    )
  })
})
