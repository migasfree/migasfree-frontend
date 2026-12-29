import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DeploymentDetail from 'src/pages/release/deployments/results/detail.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/deployments/detail' },
  api: { get: vi.fn(), post: vi.fn() },
  references: {
    getProjects: vi.fn().mockResolvedValue([{ id: 1, name: 'Project 1' }]),
    getDomains: vi.fn().mockResolvedValue([{ id: 1, name: 'Domain 1' }]),
    getSchedules: vi.fn().mockResolvedValue([{ id: 1, name: 'Schedule 1' }]),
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

vi.mock('components/ui/ItemDetail', () => ({
  default: {
    name: 'ItemDetail',
    template: '<div><slot name="actions" /><slot name="fields" /></div>',
    props: ['element', 'isValid'],
    emits: ['load-related', 'reset-element', 'set-title'],
  },
}))

describe('release/deployments/results/detail.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.query = {}
  })

  const createWrapper = (options = {}) => {
    return mount(
      DeploymentDetail,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          DeploymentInfo: true,
          DeploymentAttributes: true,
          DeploymentPackages: true,
          DeploymentActions: true,
          DeploymentSchedule: true,
          'q-btn': true,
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

    vm.element.name = 'Test Deployment'
    vm.element.project = { id: 1 }
    vm.element.start_date = '2026-07-04'

    expect(vm.isValid).toBe(true)
  })

  it('loads related data when requested', async () => {
    mocks.api.get.mockImplementation((url) => {
      if (url.includes('/projects/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Project 1' }] },
        })
      }
      if (url.includes('/domains/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Domain 1' }] },
        })
      }
      if (url.includes('/schedules/')) {
        return Promise.resolve({
          data: { results: [{ id: 1, name: 'Schedule 1' }] },
        })
      }
      return Promise.resolve({ data: {} })
    })

    wrapper = createWrapper()
    await wrapper.findComponent({ name: 'ItemDetail' }).vm.$emit('load-related')
    await flushPromises()

    expect(mocks.references.getProjects).toHaveBeenCalled()
    expect(mocks.references.getDomains).toHaveBeenCalled()
    expect(mocks.references.getSchedules).toHaveBeenCalled()
  })

  it('resets element back to defaults', () => {
    wrapper = createWrapper()
    wrapper.vm.element.name = 'Dirty Name'
    wrapper.vm.resetElement()

    expect(wrapper.vm.element.name).toBeUndefined()
    expect(wrapper.vm.element.id).toBe(0)
  })
})
