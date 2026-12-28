import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, reactive } from 'vue'
import { useQueryParams } from 'src/composables/dataGrid/queryParams'

const mockRoute = reactive({ query: {} })
const mockSetCurrentPageTable = vi.fn()

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute,
}))

vi.mock('stores/ui', () => ({
  useUiStore: () => ({
    setCurrentPageTable: mockSetCurrentPageTable,
  }),
}))

describe('useQueryParams', () => {
  let serverParams, paginationOptions, tableFilters, columns, model, composable

  beforeEach(() => {
    vi.clearAllMocks()
    mockRoute.query = {}
    model = ref('computers')
    columns = []
    tableFilters = reactive({
      machine: { items: [{ id: 1, label: 'Physical' }], selected: null },
      uninstallDate: {
        items: [
          { id: 0, name: 'No' },
          { id: 1, name: 'Yes' },
        ],
        selected: null,
      },
      serial: { selected: null },
    })
    serverParams = reactive({
      page: 1,
      perPage: 20,
      sort: { field: '', type: '' },
      columnFilters: {},
    })
    paginationOptions = reactive({
      setCurrentPage: 1,
    })

    composable = useQueryParams({
      columns,
      model,
      tableFilters,
      serverParams,
      paginationOptions,
    })
  })

  it('updateParams deep-merges into reactive serverParams without creating .value', () => {
    composable.updateParams({
      columnFilters: { serial: 'ABC' },
    })

    expect(serverParams.columnFilters.serial).toBe('ABC')
    expect(serverParams.page).toBe(1)
    expect(serverParams.value).toBeUndefined()
    expect(mockSetCurrentPageTable).toHaveBeenCalledWith(1)
  })

  it('blocks prototype pollution keys in updateParams', () => {
    const payload = JSON.parse('{"__proto__":{"polluted":"yes"}}')
    composable.updateParams(payload)

    expect({}.polluted).toBeUndefined()
  })

  it('blocks prototype pollution keys in loadQueryParams', () => {
    mockRoute.query = JSON.parse('{"__proto__":"evil","toString":"evil"}')
    composable.loadQueryParams()

    expect({}.selected).toBeUndefined()
    expect(typeof Object.prototype.toString).toBe('function')
  })

  it('maps uninstall_date using item.name instead of undefined filter.name', () => {
    mockRoute.query = { uninstall_date: 'true' }
    composable.loadQueryParams()

    expect(tableFilters.uninstallDate.selected).toBe('Yes')
  })

  it('does not invoke Object.prototype methods for unknown filter keys in queryParams', () => {
    serverParams.columnFilters = {
      constructor: 'x',
      toString: 'y',
      serial: '123',
    }

    const params = composable.queryParams()

    expect(params.serial).toBe('123')
    expect(params.constructor__icontains).toBe('x')
    expect(params.toString__icontains).toBe('y')
    expect(params['0']).toBeUndefined()
  })
})
