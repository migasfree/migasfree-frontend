import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import ProjectDetail from 'src/pages/configuration/projects/results/detail.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/projects/detail' },
  api: { get: vi.fn(), post: vi.fn() },
  references: {
    getPlatforms: vi.fn().mockResolvedValue([{ id: 1, name: 'Platform 1' }]),
  },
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

vi.mock('stores/references', () => ({
  useReferencesStore: () => mocks.references,
}))

vi.mock('composables/element', () => mocks.elementComposables)

vi.mock('components/ui/EntitySelect', () => ({
  default: { name: 'EntitySelect', template: '<div>EntitySelect</div>' },
}))

describe('ProjectDetail.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.query = {}
  })

  const createWrapper = (options = {}) => {
    return mount(
      ProjectDetail,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          'q-btn': true,
          'q-tooltip': true,
          'q-card-section': { template: '<div><slot /></div>' },
          'q-input': true,
          'q-checkbox': true,
          'q-select': true,
        },
        ...options,
      }),
    )
  }

  it('renders correctly', () => {
    wrapper = createWrapper()
    expect(wrapper.exists()).toBe(true)
  })

  it('loads related data on mount (via ItemDetail event)', async () => {
    mocks.api.get.mockResolvedValueOnce({
      data: { 1: { module: 'apt', architectures: ['amd64'] } },
    })
    mocks.api.get.mockResolvedValueOnce({ data: { count: 0 } })
    mocks.api.get.mockResolvedValueOnce({ data: { count: 0 } })

    wrapper = createWrapper()

    await wrapper.findComponent({ name: 'ItemDetail' }).vm.$emit('load-related')
    await flushPromises()

    expect(mocks.references.getPlatforms).toHaveBeenCalledTimes(1)
    expect(mocks.api.get).toHaveBeenCalledTimes(3)
    expect(wrapper.vm.platforms).toHaveLength(1)
    expect(wrapper.vm.pms).toHaveLength(1)
  })

  it('computes isValid correctly', () => {
    wrapper = createWrapper()
    const vm = wrapper.vm

    expect(vm.isValid).toBe(false)

    vm.element.name = 'TestProject'
    vm.element.platform = { id: 1 }
    vm.element.pms = { id: 1 }
    vm.element.architecture = ['amd64']

    expect(vm.isValid).toBe(true)
  })

  it('creates default stores', async () => {
    wrapper = createWrapper()
    wrapper.vm.element.id = 1

    await wrapper.vm.createDefaultStores()

    expect(mocks.api.post).toHaveBeenCalledTimes(2)
    expect(wrapper.vm.hasStores).toBe(true)
  })

  it('creates default deployments', async () => {
    wrapper = createWrapper()
    wrapper.vm.element.id = 1

    await wrapper.vm.createDefaultDeployments()

    expect(mocks.api.post).toHaveBeenCalledTimes(2)
    expect(wrapper.vm.hasDeployments).toBe(true)
  })

  it('resets element', () => {
    wrapper = createWrapper()
    wrapper.vm.element.name = 'Dirty'

    wrapper.vm.resetElement()

    expect(wrapper.vm.element.name).toBeUndefined()
    expect(wrapper.vm.element.id).toBe(0)
  })

  it('navigates to add store', async () => {
    wrapper = createWrapper()
    wrapper.vm.element.id = 123
    await wrapper.vm.$nextTick()

    const buttons = wrapper.findAllComponents({ name: 'q-btn' })
    expect(buttons.length).toBeGreaterThan(0)
  })
})
