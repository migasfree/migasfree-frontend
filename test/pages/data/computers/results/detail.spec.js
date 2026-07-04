import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ComputerDetail from 'src/pages/data/computers/results/detail.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  route: { query: {}, params: { id: 1 }, fullPath: '/computers/detail/1' },
  api: { get: vi.fn() },
  elementComposables: {
    appIcon: () => 'icon-app',
    modelIcon: () => 'icon-model',
    useElement: () => ({
      elementIcon: () => 'icon-computer',
      productIcon: () => 'icon-product',
      cpuIcon: () => 'icon-cpu',
      humanMacAddress: (val) => val,
      attributeValue: () => 'val',
    }),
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
    template: '<div><slot name="actions" /><slot name="fields" /></div>',
    props: ['element', 'isValid'],
    emits: ['set-related', 'set-title'],
  },
}))

describe('data/computers/results/detail.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.query = {}
    mocks.route.params = { id: 1 }
  })

  const createWrapper = (options = {}) => {
    return mount(
      ComputerDetail,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          ComputerIdentity: true,
          ComputerHardwareResume: true,
          ComputerSoftware: true,
          ComputerDevices: true,
          ComputerTelemetry: true,
          ComputerLocations: true,
          ComputerRemoteAccess: true,
          'q-btn': true,
          'q-tabs': { template: '<div><slot /></div>' },
          'q-tab': true,
          'q-tab-panels': { template: '<div><slot /></div>' },
          'q-tab-panel': { template: '<div><slot /></div>' },
          'q-separator': true,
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

    vm.element.name = 'PC-001'
    expect(vm.isValid).toBe(true)
  })

  it('populates elementData properly', () => {
    wrapper = createWrapper()
    wrapper.vm.element.name = 'PC-001'
    wrapper.vm.element.status = 'A'
    wrapper.vm.element.comment = 'Main desktop'
    wrapper.vm.element.tags = [{ id: 1 }, { id: 2 }]

    const data = wrapper.vm.elementData()
    expect(data).toEqual({
      name: 'PC-001',
      status: 'A',
      comment: 'Main desktop',
      tags: [1, 2],
    })
  })
})
