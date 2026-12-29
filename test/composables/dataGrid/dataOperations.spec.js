import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { useDataOperations } from 'src/composables/dataGrid/dataOperations'

const mockEmit = vi.fn()
const mockRoute = { query: {} }
const mockRouter = { push: vi.fn() }
const mockOnOk = vi.fn((cb) => {
  mockOnOk.lastCallback = cb
  return {}
})
const mockDialog = vi.fn(() => ({ onOk: mockOnOk }))
const mockNotifySuccess = vi.fn()
const mockNotifyError = vi.fn()
const mockInvalidate = vi.fn()
const mockSmartRequest = vi.fn()
const mockSmartExportRequest = vi.fn()
const mockApiDelete = vi.fn()
const mockApiPatch = vi.fn()

vi.mock('vue', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    getCurrentInstance: () => ({ emit: mockEmit }),
  }
})

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute,
  useRouter: () => mockRouter,
}))

vi.mock('quasar', () => ({
  useQuasar: () => ({ dialog: mockDialog }),
}))

vi.mock('vue3-gettext', () => ({
  useGettext: () => ({ $gettext: (msg) => msg }),
}))

vi.mock('stores/ui', () => ({
  useUiStore: () => ({
    notifySuccess: mockNotifySuccess,
    notifyError: mockNotifyError,
  }),
}))

vi.mock('stores/references', () => ({
  useReferencesStore: () => ({
    invalidate: mockInvalidate,
  }),
}))

vi.mock('boot/axios', () => ({
  api: {
    delete: (...args) => mockApiDelete(...args),
    patch: (...args) => mockApiPatch(...args),
  },
}))

vi.mock('composables/element', () => ({
  appIcon: (name) => `mdi-${name}`,
}))

vi.mock('composables/smartRequest', () => ({
  useSmartRequest: () => ({
    smartRequest: mockSmartRequest,
    smartExportRequest: mockSmartExportRequest,
  }),
}))

describe('useDataOperations', () => {
  let deps
  let ops

  beforeEach(() => {
    vi.clearAllMocks()
    mockRoute.query = {}
    mockOnOk.lastCallback = null
    deps = {
      model: ref('computers'),
      detailRoute: ref('computer-detail'),
      isLoading: ref(false),
      isLoadingExport: ref(false),
      rows: ref([]),
      totalRecords: ref(0),
      selectedRows: ref([]),
      queryParams: vi.fn(() => ({ page: 1, page_size: 10 })),
    }
    ops = useDataOperations(deps)
  })

  it('loads items and populates rows and totalRecords', async () => {
    mockSmartRequest.mockResolvedValueOnce({
      data: { count: 2, results: [{ id: 1 }, { id: 2 }] },
    })

    await ops.loadItems()

    expect(mockSmartRequest).toHaveBeenCalledWith('/api/v1/token/computers/', {
      page: 1,
      page_size: 10,
    })
    expect(deps.totalRecords.value).toBe(2)
    expect(deps.rows.value).toEqual([{ id: 1 }, { id: 2 }])
    expect(deps.isLoading.value).toBe(false)
  })

  it('skips loadItems when already loading', async () => {
    deps.isLoading.value = true
    await ops.loadItems()
    expect(mockSmartRequest).not.toHaveBeenCalled()
  })

  it('navigates to detail route on edit', () => {
    ops.edit(42)
    expect(mockRouter.push).toHaveBeenCalledWith({
      name: 'computer-detail',
      params: { id: 42 },
    })
  })

  it('deletes item, emits postRemove, and reloads', async () => {
    mockApiDelete.mockResolvedValueOnce({})
    mockSmartRequest.mockResolvedValueOnce({ data: { count: 0, results: [] } })

    await ops.remove(7)

    expect(mockApiDelete).toHaveBeenCalledWith('/api/v1/token/computers/7/')
    expect(mockEmit).toHaveBeenCalledWith('postRemove', 7)
    expect(mockNotifySuccess).toHaveBeenCalledWith('Item deleted!')
    expect(mockSmartRequest).toHaveBeenCalled()
  })

  it('opens confirmation dialog for confirmRemove and deletes selected rows', async () => {
    deps.selectedRows.value = [{ id: 1 }, { id: 2 }]
    mockApiDelete.mockResolvedValue({})
    mockSmartRequest.mockResolvedValueOnce({ data: { count: 0, results: [] } })

    ops.confirmRemove()
    expect(mockDialog).toHaveBeenCalled()
    await mockOnOk.lastCallback()

    expect(mockApiDelete).toHaveBeenCalledWith('/api/v1/token/computers/1/')
    expect(mockApiDelete).toHaveBeenCalledWith('/api/v1/token/computers/2/')
  })

  it('sends is_active for user-profiles and enabled for other models', async () => {
    mockApiPatch.mockResolvedValue({})

    await ops.updateEnabled(3, false, false)
    expect(mockApiPatch).toHaveBeenCalledWith('/api/v1/token/computers/3/', {
      enabled: false,
    })

    deps.model.value = 'user-profiles'
    await ops.updateEnabled(5, true, false)
    expect(mockApiPatch).toHaveBeenCalledWith(
      '/api/v1/token/user-profiles/5/',
      { is_active: true },
    )
  })

  it('exports all mapping known fields and stripping pagination', async () => {
    const createObjectURL = vi.fn(() => 'blob:mock')
    const revokeObjectURL = vi.fn()
    global.URL.createObjectURL = createObjectURL
    global.URL.revokeObjectURL = revokeObjectURL

    const clickSpy = vi.fn()
    const origCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = origCreateElement(tag)
      if (tag === 'a') el.click = clickSpy
      return el
    })

    mockRoute.query = {
      uninstall_date: '2026-01-01',
      status: 'intended',
    }
    mockSmartExportRequest.mockResolvedValueOnce({
      data: new Blob(['id\n1']),
      headers: { 'content-disposition': 'attachment; filename=computers.csv' },
    })

    await ops.exportAll()

    expect(mockSmartExportRequest).toHaveBeenCalledWith(
      '/api/v1/token/computers/export/',
      expect.objectContaining({
        uninstall_date__isnull: '2026-01-01',
        status__in: 'intended',
      }),
    )
    const sentParams = mockSmartExportRequest.mock.calls[0][1]
    expect(sentParams).not.toHaveProperty('page')
    expect(sentParams).not.toHaveProperty('page_size')
    expect(clickSpy).toHaveBeenCalled()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock')
  })
})
