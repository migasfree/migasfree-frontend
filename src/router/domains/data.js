export default [
  {
    path: '/computers',
    name: 'computers-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/computers/index.vue'),
  },
  {
    path: '/computers/results',
    name: 'computers-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/results/list.vue'
      ),
  },
  {
    path: '/computers/results/:id',
    name: 'computer-detail',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/results/detail.vue'
      ),
  },
  {
    path: '/computers/results/:id/events',
    name: 'computer-events',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/results/events.vue'
      ),
  },
  {
    path: '/computers/results/:id/sync/simulation',
    name: 'computer-simulate',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/results/simulate.vue'
      ),
  },
  {
    path: '/computers/results/:id/hardware',
    name: 'computer-hardware',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/results/hardware.vue'
      ),
  },
  {
    path: '/computers/replacement',
    name: 'computers-replacement',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/replacement.vue'
      ),
  },
  {
    path: '/computers/software-compare',
    name: 'computers-software-compare',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/softwareCompare.vue'
      ),
  },
  {
    path: '/computers/results/:id/label',
    name: 'computer-label',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/computers/results/label.vue'
      ),
  },

  {
    path: '/packages-history',
    name: 'packages-history-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/packages-history/index.vue'
      ),
  },
  {
    path: '/packages-history/results',
    name: 'packages-history-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/packages-history/results/list.vue'
      ),
  },

  {
    path: '/users',
    redirect: { name: 'users-list' },
  },
  {
    path: '/users/results',
    name: 'users-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/users/results/list.vue'
      ),
  },
  {
    path: '/users/results/:id',
    name: 'user-detail',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/users/results/detail.vue'
      ),
  },

  {
    path: '/features',
    name: 'attributes-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/attributes/index.vue'),
  },
  {
    path: '/features',
    name: 'features-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/attributes/index.vue'),
  },
  {
    path: '/features/results',
    name: 'attributes-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/attributes/results/list.vue'
      ),
  },
  {
    path: '/features/results',
    name: 'features-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/attributes/results/list.vue'
      ),
  },
  {
    path: '/features/results/:id',
    name: 'attribute-detail',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/attributes/results/detail.vue'
      ),
  },
  {
    path: '/features/results/:id',
    name: 'feature-detail',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/attributes/results/detail.vue'
      ),
  },

  {
    path: '/syncs',
    name: 'syncs-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/syncs/index.vue'),
  },
  {
    path: '/syncs',
    redirect: { name: 'syncs-list' },
  },
  {
    path: '/syncs/results',
    name: 'syncs-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/syncs/results/list.vue'
      ),
  },

  {
    path: '/errors',
    name: 'errors-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/errors/index.vue'),
  },
  {
    path: '/errors',
    redirect: { name: 'errors-list' },
  },
  {
    path: '/errors/results',
    name: 'errors-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/errors/results/list.vue'
      ),
  },
  {
    path: '/errors/results/:id',
    name: 'error-detail',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/errors/results/detail.vue'
      ),
  },

  {
    path: '/faults',
    name: 'faults-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/faults/index.vue'),
  },
  {
    path: '/faults',
    redirect: { name: 'faults-list' },
  },
  {
    path: '/faults/results',
    name: 'faults-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/faults/results/list.vue'
      ),
  },
  {
    path: '/faults/results/:id',
    name: 'fault-detail',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/faults/results/detail.vue'
      ),
  },

  {
    path: '/status-logs',
    name: 'status-logs-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/status-logs/index.vue'),
  },
  {
    path: '/status-logs',
    redirect: { name: 'status-logs-list' },
  },
  {
    path: '/status-logs/results',
    name: 'status-logs-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/status-logs/results/list.vue'
      ),
  },

  {
    path: '/migrations',
    name: 'migrations-dashboard',
    component: () =>
      import(/* webpackChunkName: "data" */ 'pages/data/migrations/index.vue'),
  },
  {
    path: '/migrations',
    redirect: { name: 'migrations-list' },
  },
  {
    path: '/migrations/results',
    name: 'migrations-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/migrations/results/list.vue'
      ),
  },

  {
    path: '/messages',
    redirect: { name: 'messages-list' },
  },
  {
    path: '/messages/results',
    name: 'messages-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/messages/results/list.vue'
      ),
  },

  {
    path: '/notifications',
    name: 'notifications-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/notifications/index.vue'
      ),
  },
  {
    path: '/notifications',
    redirect: { name: 'notifications-list' },
  },
  {
    path: '/notifications/results',
    name: 'notifications-list',
    component: () =>
      import(
        /* webpackChunkName: "data" */ 'pages/data/notifications/results/list.vue'
      ),
  },
]
