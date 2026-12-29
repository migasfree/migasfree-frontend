import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockAuthState = {
  loggedIn: false,
  user: {},
}

vi.mock('quasar/wrappers', () => ({
  route: (fn) => fn,
  boot: (fn) => fn,
}))

vi.mock('stores/auth', () => ({
  useAuthStore: () => mockAuthState,
}))

// Keep real route paths, names, redirects, and meta while stubbing lazy page imports
vi.mock('src/router/routes.js', async (importOriginal) => {
  const actual = await importOriginal()
  const stub = { template: '<div />' }
  const stubRoutes = (list) =>
    list.map((r) => ({
      ...r,
      ...(r.component ? { component: stub } : {}),
      ...(r.children ? { children: stubRoutes(r.children) } : {}),
    }))
  return { default: stubRoutes(actual.default) }
})

import createRouterFactory from 'src/router/index'

describe('Router guards and redirects', () => {
  let router

  beforeEach(() => {
    process.env.SERVER = 'true'
    mockAuthState.loggedIn = false
    mockAuthState.user = {}
    router = createRouterFactory()
  })

  it('redirects unauthenticated users to login with nextUrl', async () => {
    await router.push('/computers/results')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.nextUrl).toBe('/computers/results')
  })

  it('blocks non-superuser users from golden-images and messages routes', async () => {
    mockAuthState.loggedIn = true
    mockAuthState.user = { is_staff: true, is_superuser: false }

    await router.push('/builds/results')
    expect(router.currentRoute.value.name).toBe('home')

    await router.push('/messages/results')
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('allows superusers to access golden-images and messages routes', async () => {
    mockAuthState.loggedIn = true
    mockAuthState.user = { is_staff: true, is_superuser: true }

    await router.push('/builds/results')
    expect(router.currentRoute.value.name).toBe('builds-list')

    await router.push('/messages/results')
    expect(router.currentRoute.value.name).toBe('messages-list')
  })

  it('redirects legacy /driver/add path to /drivers/add', async () => {
    mockAuthState.loggedIn = true
    mockAuthState.user = { is_staff: true, is_superuser: true }

    await router.push('/driver/add')
    expect(router.currentRoute.value.name).toBe('driver-add')
    expect(router.currentRoute.value.path).toBe('/drivers/add')
  })
})
