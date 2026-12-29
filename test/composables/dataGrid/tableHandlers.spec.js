import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { useTableHandlers } from 'src/composables/dataGrid/tableHandlers'

const mockRoute = { query: {} }
const mockSetCurrentPageTable = vi.fn()

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute,
}))

vi.mock('vue3-gettext', () => ({
  useGettext: () => ({ $gettext: (msg) => msg }),
}))

vi.mock('stores/ui', () => ({
  useUiStore: () => ({ setCurrentPageTable: mockSetCurrentPageTable }),
}))

vi.mock('composables/element', () => ({
  useElement: () => ({ elementIcon: (val) => `icon-${val}` }),
}))

describe('useTableHandlers', () => {
  let deps
  let handlers

  beforeEach(() => {
    vi.clearAllMocks()
    mockRoute.query = {}
    deps = {
      tableFilters: {
        search: '',
        statusIn: { items: [], choices: {}, selected: null },
      },
      serverParams: { columnFilters: {} },
      selectedRows: ref([]),
      model: ref('computers'),
      updateParams: vi.fn(),
      loadItems: vi.fn(),
      findById: vi.fn((items, id) => {
        for (const item of items) {
          if (item.id === id) return item
          if (item.children) {
            for (const child of item.children) {
              if (child.id === id) return child
              if (child.children) {
                const match = child.children.find((g) => g.id === id)
                if (match) return match
              }
            }
          }
        }
        return null
      }),
    }
    handlers = useTableHandlers(deps)
  })

  it('updates page and UI store on onPageChange', () => {
    handlers.onPageChange({ currentPage: 3 })
    expect(deps.updateParams).toHaveBeenCalledWith({ page: 3 })
    expect(mockSetCurrentPageTable).toHaveBeenCalledWith(3)
    expect(deps.loadItems).toHaveBeenCalled()
  })

  it('maps desc sort to minus prefix on onSortChange', () => {
    handlers.onSortChange([{ type: 'desc', field: 'project.name' }])
    expect(deps.updateParams).toHaveBeenCalledWith({
      sort: { type: '-', field: 'project' },
    })
    expect(deps.loadItems).toHaveBeenCalled()
  })

  it('maps onProjectFilter differently for catalog/apps vs devices/models', () => {
    deps.model.value = 'catalog/apps'
    handlers.onProjectFilter({ id: 5 })
    expect(deps.updateParams).toHaveBeenCalledWith({
      columnFilters: expect.objectContaining({
        packages_by_project_project_id: 5,
      }),
    })

    deps.model.value = 'devices/models'
    handlers.onProjectFilter({ id: 9 })
    expect(deps.updateParams).toHaveBeenCalledWith({
      columnFilters: expect.objectContaining({
        drivers_project_id: 9,
      }),
    })
  })

  it('builds statusIn tree and selects productive statuses by default for computers', () => {
    handlers.updateStatusInFilter({
      choices: { intended: 'Intended', reserved: 'Reserved' },
      subscribed: ['intended', 'reserved'],
      productive: ['intended'],
      unproductive: ['reserved'],
      unsubscribed: ['unsubscribed'],
    })

    expect(deps.tableFilters.statusIn.items).toHaveLength(3)
    expect(deps.tableFilters.statusIn.selected).toBe('intended')
  })

  it('updates status_in filter on onStatusInFilter', () => {
    handlers.onStatusInFilter({ id: 'intended,reserved' })
    expect(deps.updateParams).toHaveBeenCalledWith({
      columnFilters: expect.objectContaining({
        status_in: 'intended,reserved',
      }),
    })
    expect(deps.loadItems).toHaveBeenCalled()
  })
})
