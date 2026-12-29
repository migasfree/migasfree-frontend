import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import ComputerList from 'src/pages/data/computers/results/list.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/computers' },
  api: { get: vi.fn() },
  references: {
    getProjects: vi.fn().mockResolvedValue([]),
  },
  elementComposables: {
    appIcon: (key) => `icon-app-${key}`,
    useElement: () => ({
      elementIcon: () => 'icon-computer',
      productIcon: () => 'icon-product',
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

vi.mock('stores/references', () => ({
  useReferencesStore: () => mocks.references,
}))

vi.mock('composables/element', () => mocks.elementComposables)

vi.mock('composables/listConfig', () => ({
  useListConfig: () => ({
    title: 'Computers',
    breadcrumbs: [],
    columns: [],
  }),
}))

vi.mock('composables/filterHelper', () => ({
  useFilterHelper: () => ({
    setFilterItems: vi.fn(),
  }),
}))

describe('data/computers/results/list.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.query = {}
    mocks.api.get.mockResolvedValue({
      data: { results: [{ id: 1, name: 'Project 1' }] },
    })
  })

  const createWrapper = (options = {}) => {
    return mount(
      ComputerList,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          TableResults: {
            template:
              '<div class="table-results-stub"><slot name="actions" :props="{ row: { id: 1 } }" /></div>',
          },
          DateView: true,
          'q-btn': {
            template: '<button @click="$emit(\'click\')"><slot /></button>',
          },
          'q-tooltip': true,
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

  it('loads project filter on mount', async () => {
    wrapper = createWrapper()
    await flushPromises()
    expect(mocks.references.getProjects).toHaveBeenCalled()
  })

  it('navigates to computer events on button click', async () => {
    wrapper = createWrapper()
    await flushPromises()

    const btn = wrapper.find('.table-results-stub button')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')

    expect(mocks.router.push).toHaveBeenCalledWith({
      name: 'computer-events',
      params: { id: 1 },
    })
  })
})
