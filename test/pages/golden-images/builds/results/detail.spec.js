import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import BuildDetail from 'src/pages/golden-images/builds/results/detail.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: {
    query: {},
    params: { id: 1 },
    fullPath: '/golden-images/builds/detail/1',
  },
  api: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
  elementComposables: {
    appIcon: () => 'icon-app',
    modelIcon: () => 'icon-model',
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

describe('golden-images/builds/results/detail.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.params = { id: 1 }
    mocks.api.get.mockImplementation((url) => {
      if (url.includes('/status/')) {
        return Promise.resolve({
          data: { status: 'completed', progress: 100, message: 'Done' },
        })
      }
      if (url.includes('/logs/')) {
        return Promise.resolve({
          data: { logs: ['Build finished successfully'], next_start: 1 },
        })
      }
      return Promise.resolve({
        data: {
          id: 1,
          status: 'completed',
          __str__: 'Build #1',
          log: 'Build finished successfully',
        },
      })
    })
  })

  const createWrapper = (options = {}) => {
    return mount(
      BuildDetail,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          Header: {
            template:
              '<div><slot name="append" /><slot name="actions" /></div>',
          },
          DateView: true,
          RemoveDialog: true,
          'q-card': { template: '<div><slot /></div>' },
          'q-card-section': { template: '<div><slot /></div>' },
          'q-chip': { template: '<div><slot /></div>' },
          'q-linear-progress': true,
          'q-spinner-dots': true,
          'q-btn': true,
          'q-tooltip': true,
          'q-input': true,
          'q-checkbox': true,
          'q-icon': true,
        },
        ...options,
      }),
    )
  }

  it('renders correctly and loads build details', async () => {
    wrapper = createWrapper()
    await flushPromises()
    expect(wrapper.exists()).toBe(true)
  })

  it('formats bytes correctly', async () => {
    wrapper = createWrapper()
    await flushPromises()
    const vm = wrapper.vm

    expect(vm.formatBytes(0)).toBe('0 Bytes')
    expect(vm.formatBytes(1024)).toBe('1 KB')
    expect(vm.formatBytes(1048576)).toBe('1 MB')
  })

  it('classifies log line types correctly', async () => {
    wrapper = createWrapper()
    await flushPromises()
    const vm = wrapper.vm

    expect(vm.getLineClass('ERROR: Process failed')).toBe('line-error')
    expect(vm.getLineClass('WARNING: Check memory')).toBe('line-warn')
    expect(vm.getLineClass('SUCCESS: Done')).toBe('line-success')
    expect(vm.getLineClass('Normal log info')).toBe('')
  })
})
