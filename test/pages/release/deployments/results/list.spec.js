import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DeploymentList from 'src/pages/release/deployments/results/list.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/deployments' },
  api: { get: vi.fn(), post: vi.fn() },
  references: {
    getProjects: vi.fn().mockResolvedValue([]),
    getDomains: vi.fn().mockResolvedValue([]),
    getSchedules: vi.fn().mockResolvedValue([]),
  },
  elementComposables: {
    appIcon: (key) => `icon-app-${key || ''}`,
    modelIcon: (key) => `icon-model-${key || ''}`,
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

vi.mock('composables/listConfig', () => ({
  useListConfig: () => ({
    title: 'Deployments',
    breadcrumbs: [],
    columns: [],
  }),
}))

vi.mock('composables/filterHelper', () => ({
  useFilterHelper: () => ({
    setFilterItems: vi.fn(),
  }),
}))

vi.mock('composables/copyDeployments', () => ({
  useCopyDeployments: () => ({
    showCopyModal: false,
    openCopyModal: vi.fn(),
    getDeploymentsToCopy: vi.fn(),
    copyDeployment: vi.fn(),
  }),
}))

describe('release/deployments/results/list.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.query = {}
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
  })

  const createWrapper = (options = {}) => {
    return mount(
      DeploymentList,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          TableResults: {
            template: `
              <div class="table-results-stub">
                <slot name="header-actions" />
                <slot name="actions" :props="{ row: { id: 1, source: 'I' } }" />
              </div>
            `,
            methods: { loadItems: vi.fn() },
          },
          CopyProjectDialog: true,
          DateView: true,
          ScheduleProgress: true,
          'q-tooltip': true,
          'q-icon': true,
        },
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
    expect(mocks.references.getProjects).toHaveBeenCalled()
    expect(mocks.references.getDomains).toHaveBeenCalled()
    expect(mocks.references.getSchedules).toHaveBeenCalled()
  })

  it('parses deployment copy result correctly', async () => {
    wrapper = createWrapper()
    await flushPromises()
    const vm = wrapper.vm

    expect(
      vm.parseDeploymentResult({ created: false, skipped_name: 'Dep1' }),
    ).toEqual({
      success: false,
      skipped: true,
      skippedName: 'Dep1',
    })

    expect(vm.parseDeploymentResult({ created: true })).toEqual({
      success: true,
      skipped: false,
      skippedName: null,
    })
  })

  it('calls regenerate metadata API on action click', async () => {
    mocks.api.get.mockResolvedValueOnce({
      data: { detail: 'Metadata regenerated' },
    })
    wrapper = createWrapper()
    await flushPromises()

    await wrapper.vm.regenerateMetadata(10)
    expect(mocks.api.get).toHaveBeenCalledWith(
      '/api/v1/token/deployments/internal-sources/10/metadata/',
    )
  })
})
