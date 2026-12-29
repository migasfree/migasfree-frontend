export default [
  {
    path: '/configs',
    name: 'configs-dashboard',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/configs/index.vue'),
  },
  {
    path: '/configs/results',
    name: 'configs-list',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/configs/results/list.vue'),
  },
  {
    path: '/configs/add',
    name: 'config-add',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/configs/results/detail.vue'),
  },
  {
    path: '/configs/results/:id',
    name: 'config-detail',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/configs/results/detail.vue'),
  },

  {
    path: '/flavours',
    name: 'flavours-dashboard',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/flavours/index.vue'),
  },
  {
    path: '/flavours/results',
    name: 'flavours-list',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/flavours/results/list.vue'),
  },
  {
    path: '/flavours/add',
    name: 'flavour-add',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/flavours/results/detail.vue'),
  },
  {
    path: '/flavours/results/:id',
    name: 'flavour-detail',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/flavours/results/detail.vue'),
  },

  {
    path: '/releases',
    meta: { requiresSuperuser: true },
    redirect: { name: 'releases-list' },
  },
  {
    path: '/releases/results',
    name: 'releases-list',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/releases/results/list.vue'),
  },
  {
    path: '/releases/add',
    name: 'release-add',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/releases/results/detail.vue'),
  },
  {
    path: '/releases/results/:id',
    name: 'release-detail',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/releases/results/detail.vue'),
  },

  {
    path: '/builds',
    name: 'builds-dashboard',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/builds/index.vue'),
  },
  {
    path: '/builds/results',
    name: 'builds-list',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/builds/results/list.vue'),
  },
  {
    path: '/builds/results/:id',
    name: 'build-detail',
    meta: { requiresSuperuser: true },
    component: () => import('pages/golden-images/builds/results/detail.vue'),
  },
]
