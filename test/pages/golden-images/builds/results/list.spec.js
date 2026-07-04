import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import BuildList from 'src/pages/golden-images/builds/results/list.vue'
import { createPageMountOptions } from '../../../../utils/pageTestHelper'

const mocks = vi.hoisted(() => ({
  router: { push: vi.fn() },
  route: { query: {}, fullPath: '/golden-images/builds' },
  api: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
  elementComposables: {
    appIcon: (key) => `icon-app-${key}`,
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
    title: 'Builds',
    breadcrumbs: [],
    columns: [],
  }),
}))

describe('golden-images/builds/results/list.vue', () => {
  let wrapper

  beforeEach(() => {
    vi.clearAllMocks()
  })

  const createWrapper = (options = {}) => {
    return mount(
      BuildList,
      createPageMountOptions({
        router: mocks.router,
        route: mocks.route,
        extraStubs: {
          TableResults: {
            template:
              '<div class="table-results-stub"><slot name="cell-status" :props="{ row: { status: \'completed\' } }" /></div>',
            methods: { loadItems: vi.fn() },
          },
          DateView: true,
          'q-chip': { template: '<div class="q-chip-stub"><slot /></div>' },
          'q-btn': true,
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

  it('identifies finished build statuses', async () => {
    wrapper = createWrapper()
    const vm = wrapper.vm

    expect(vm.isFinishedStatus('completed')).toBe(true)
    expect(vm.isFinishedStatus('failed')).toBe(true)
    expect(vm.isFinishedStatus('running')).toBe(false)
    expect(vm.isFinishedStatus(null)).toBe(false)
  })

  it('resolves correct status label and color', async () => {
    wrapper = createWrapper()
    const vm = wrapper.vm

    expect(vm.getStatusColor('completed')).toBe('green-8')
    expect(vm.getStatusColor('failed')).toBe('red-8')
    expect(vm.getStatusColor('unknown')).toBe('grey-7')

    expect(vm.getStatusLabel('completed')).toBe('Completed')
    expect(vm.getStatusLabel(null)).toBe('')
  })
})
