import { vi } from 'vitest'
import { createTestingPinia } from '@pinia/testing'

export const createElementComposablesMock = () => ({
  appIcon: (key) => `icon-app-${key || ''}`,
  modelIcon: (key) => `icon-model-${key || ''}`,
  useElement: () => ({
    elementIcon: () => 'icon-computer',
    productIcon: () => 'icon-product',
    cpuIcon: () => 'icon-cpu',
    humanMacAddress: (val) => val,
    attributeValue: () => 'val',
  }),
})

export const createPageMountOptions = ({
  router,
  route,
  extraMocks = {},
  extraStubs = {},
  plugins = [],
  ...rest
} = {}) => ({
  global: {
    plugins: [createTestingPinia({ createSpy: vi.fn }), ...plugins],
    mocks: {
      $route: route || { query: {}, fullPath: '/' },
      $router: router || { push: vi.fn() },
      ...extraMocks,
    },
    stubs: {
      Breadcrumbs: { template: '<div class="breadcrumbs-stub"><slot /></div>' },
      TableResults: {
        template:
          '<div class="table-results-stub"><slot name="header-actions" /><slot name="actions" /></div>',
      },
      ItemDetail: {
        name: 'ItemDetail',
        template:
          '<div class="item-detail-stub"><slot name="actions" /><slot name="fields" /></div>',
        props: ['element', 'isValid'],
        emits: [
          'load-related',
          'update-related',
          'reset-element',
          'reset-related',
          'set-title',
        ],
      },
      MigasLink: true,
      'q-page': { template: '<div><slot /></div>' },
      ...extraStubs,
    },
    ...rest,
  },
})
