import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useReferencesStore } from 'src/stores/references'

const mockApiGet = vi.fn()

vi.mock('boot/axios', () => ({
  api: {
    get: (...args) => mockApiGet(...args),
  },
}))

describe('References Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('caches fetched lists within TTL and returns shallow copies', async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { results: [{ id: 1, name: 'Ubuntu' }] },
    })

    const store = useReferencesStore()
    const first = await store.getProjects()
    first.push({ id: 99, name: 'Mutated' })

    const second = await store.getProjects()

    expect(mockApiGet).toHaveBeenCalledTimes(1)
    expect(mockApiGet).toHaveBeenCalledWith('/api/v1/token/projects/')
    expect(second).toEqual([{ id: 1, name: 'Ubuntu' }])
  })

  it('deduplicates concurrent in-flight requests for the same key', async () => {
    let resolveFn
    mockApiGet.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFn = resolve
      }),
    )

    const store = useReferencesStore()
    const p1 = store.getDomains()
    const p2 = store.getDomains()

    resolveFn({ data: { results: [{ id: 2, name: 'Lab' }] } })
    const [r1, r2] = await Promise.all([p1, p2])

    expect(mockApiGet).toHaveBeenCalledTimes(1)
    expect(r1).toEqual([{ id: 2, name: 'Lab' }])
    expect(r2).toEqual([{ id: 2, name: 'Lab' }])
  })

  it('refetches after TTL expiration or force refresh', async () => {
    mockApiGet
      .mockResolvedValueOnce({ data: { results: [{ id: 1, name: 'Old' }] } })
      .mockResolvedValueOnce({ data: { results: [{ id: 1, name: 'Fresh' }] } })
      .mockResolvedValueOnce({ data: { results: [{ id: 2, name: 'Forced' }] } })

    const store = useReferencesStore()
    await store.getSchedules()

    vi.advanceTimersByTime(5 * 60 * 1000 + 1)
    const refreshed = await store.getSchedules()
    expect(refreshed).toEqual([{ id: 1, name: 'Fresh' }])

    const forced = await store.getSchedules({ force: true })
    expect(forced).toEqual([{ id: 2, name: 'Forced' }])
    expect(mockApiGet).toHaveBeenCalledTimes(3)
  })

  it('invalidates single key and clears all on clear()', async () => {
    mockApiGet
      .mockResolvedValueOnce({ data: { results: [{ id: 1, name: 'P1' }] } })
      .mockResolvedValueOnce({ data: { results: [{ id: 2, name: 'D1' }] } })
      .mockResolvedValueOnce({ data: { results: [{ id: 1, name: 'P2' }] } })
      .mockResolvedValueOnce({ data: { results: [{ id: 2, name: 'D2' }] } })

    const store = useReferencesStore()
    await store.getPlatforms()
    await store.getDomains()

    store.invalidate('platforms')
    const p2 = await store.getPlatforms()
    expect(p2).toEqual([{ id: 1, name: 'P2' }])
    expect(mockApiGet).toHaveBeenCalledTimes(3)

    store.clear()
    const d2 = await store.getDomains()
    expect(d2).toEqual([{ id: 2, name: 'D2' }])
    expect(mockApiGet).toHaveBeenCalledTimes(4)
  })

  it('rejects unknown reference keys', async () => {
    const store = useReferencesStore()
    await expect(store.getList('__proto__')).rejects.toThrow(
      'Unknown reference list key',
    )
  })
})
