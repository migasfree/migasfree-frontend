export default [
  {
    path: '/computers',
    name: 'computers-dashboard',
    component: () => import('pages/data/computers/index.vue'),
  },
  {
    path: '/computers/results',
    name: 'computers-list',
    component: () => import('pages/data/computers/results/list.vue'),
  },
  {
    path: '/computers/results/:id',
    name: 'computer-detail',
    component: () => import('pages/data/computers/results/detail.vue'),
  },
  {
    path: '/computers/results/:id/events',
    name: 'computer-events',
    component: () => import('pages/data/computers/results/events.vue'),
  },
  {
    path: '/computers/results/:id/sync/simulation',
    name: 'computer-simulate',
    component: () => import('pages/data/computers/results/simulate.vue'),
  },
  {
    path: '/computers/results/:id/hardware',
    name: 'computer-hardware',
    component: () => import('pages/data/computers/results/hardware.vue'),
  },
  {
    path: '/computers/replacement',
    name: 'computers-replacement',
    component: () => import('pages/data/computers/replacement.vue'),
  },
  {
    path: '/computers/software-compare',
    name: 'computers-software-compare',
    component: () => import('pages/data/computers/softwareCompare.vue'),
  },
  {
    path: '/computers/results/:id/label',
    name: 'computer-label',
    component: () => import('pages/data/computers/results/label.vue'),
  },

  {
    path: '/packages-history',
    name: 'packages-history-dashboard',
    component: () => import('pages/data/packages-history/index.vue'),
  },
  {
    path: '/packages-history/results',
    name: 'packages-history-list',
    component: () => import('pages/data/packages-history/results/list.vue'),
  },

  {
    path: '/users',
    redirect: { name: 'users-list' },
  },
  {
    path: '/users/results',
    name: 'users-list',
    component: () => import('pages/data/users/results/list.vue'),
  },
  {
    path: '/users/results/:id',
    name: 'user-detail',
    component: () => import('pages/data/users/results/detail.vue'),
  },

  {
    path: '/features',
    name: 'attributes-dashboard',
    alias: '/attributes',
    component: () => import('pages/data/attributes/index.vue'),
  },
  {
    path: '/features/results',
    name: 'attributes-list',
    component: () => import('pages/data/attributes/results/list.vue'),
  },
  {
    path: '/features/results/:id',
    name: 'attribute-detail',
    component: () => import('pages/data/attributes/results/detail.vue'),
  },

  {
    path: '/syncs',
    name: 'syncs-dashboard',
    component: () => import('pages/data/syncs/index.vue'),
  },
  {
    path: '/syncs/results',
    name: 'syncs-list',
    component: () => import('pages/data/syncs/results/list.vue'),
  },

  {
    path: '/errors',
    name: 'errors-dashboard',
    component: () => import('pages/data/errors/index.vue'),
  },
  {
    path: '/errors/results',
    name: 'errors-list',
    component: () => import('pages/data/errors/results/list.vue'),
  },
  {
    path: '/errors/results/:id',
    name: 'error-detail',
    component: () => import('pages/data/errors/results/detail.vue'),
  },

  {
    path: '/faults',
    name: 'faults-dashboard',
    component: () => import('pages/data/faults/index.vue'),
  },
  {
    path: '/faults/results',
    name: 'faults-list',
    component: () => import('pages/data/faults/results/list.vue'),
  },
  {
    path: '/faults/results/:id',
    name: 'fault-detail',
    component: () => import('pages/data/faults/results/detail.vue'),
  },

  {
    path: '/status-logs',
    name: 'status-logs-dashboard',
    component: () => import('pages/data/status-logs/index.vue'),
  },
  {
    path: '/status-logs/results',
    name: 'status-logs-list',
    component: () => import('pages/data/status-logs/results/list.vue'),
  },

  {
    path: '/migrations',
    name: 'migrations-dashboard',
    component: () => import('pages/data/migrations/index.vue'),
  },
  {
    path: '/migrations/results',
    name: 'migrations-list',
    component: () => import('pages/data/migrations/results/list.vue'),
  },

  {
    path: '/messages',
    meta: { requiresSuperuser: true },
    redirect: { name: 'messages-list' },
  },
  {
    path: '/messages/results',
    name: 'messages-list',
    meta: { requiresSuperuser: true },
    component: () => import('pages/data/messages/results/list.vue'),
  },

  {
    path: '/notifications',
    name: 'notifications-dashboard',
    component: () => import('pages/data/notifications/index.vue'),
  },
  {
    path: '/notifications/results',
    name: 'notifications-list',
    component: () => import('pages/data/notifications/results/list.vue'),
  },
]
