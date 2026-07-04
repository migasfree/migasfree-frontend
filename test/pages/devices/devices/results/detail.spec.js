import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import DeviceDetail from 'src/pages/devices/devices/results/detail.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/devices/detail' },
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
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

vi.mock('components/ui/ItemDetail', () => ({
  default: {
    name: 'ItemDetail',
    template: '<div><slot name="fields" /></div>',
    props: ['element', 'isValid'],
    emits: ['load-related', 'update-related', 'reset-element', 'reset-related'],
  },
}))

describe('devices/devices/results/detail.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.api.get.mockImplementation((url) => {
      if (url.includes('/capabilities/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Cap 1' }] },
        })
      }
      return Promise.resolve({ data: {} })
    })
  })

  const createWrapper = (options = {}) => {
    return mount(
      DeviceDetail,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          SelectAttributes: true,
          FilteredMultiSelect: true,
          EntitySelect: true,
          'q-card-section': { template: '<div><slot /></div>' },
          'q-input': true,
          'q-item': true,
          'q-chip': true,
          'q-list': true,
          'q-btn': true,
          'q-spinner-dots': true,
          'q-tooltip': true,
        },
        ...options,
      }),
    )
  }

  it('renders correctly', () => {
    wrapper = createWrapper()
    expect(wrapper.exists()).toBe(true)
  })

  it('computes isValid correctly', () => {
    wrapper = createWrapper()
    const vm = wrapper.vm

    expect(vm.isValid).toBe(false)

    vm.element.name = 'Printer 1'
    vm.element.model = { id: 10 }
    vm.element.connection = { id: 20 }

    expect(vm.isValid).toBe(true)
  })

  it('adds and removes inline logical devices', () => {
    wrapper = createWrapper()
    const vm = wrapper.vm

    expect(vm.logicalDevices.length).toBe(0)

    vm.addInline()
    expect(vm.logicalDevices.length).toBe(1)

    vm.logicalDevices[0].id = 5
    vm.removeInline(0)
    expect(vm.logicalDevices.length).toBe(0)
    expect(vm.removedLogicalDevices).toContain(5)
  })
})
