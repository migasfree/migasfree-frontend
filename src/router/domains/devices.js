export default [
  {
    path: '/manufacturers',
    redirect: { name: 'manufacturers-list' },
  },
  {
    path: '/manufacturers/results',
    name: 'manufacturers-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/manufacturers/results/list.vue'
      ),
  },
  {
    path: '/manufacturers/add',
    name: 'manufacturer-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/manufacturers/results/detail.vue'
      ),
  },
  {
    path: '/manufacturers/results/:id',
    name: 'manufacturer-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/manufacturers/results/detail.vue'
      ),
  },

  {
    path: '/models',
    name: 'models-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/models/index.vue'
      ),
  },
  {
    path: '/models/results',
    name: 'models-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/models/results/list.vue'
      ),
  },
  {
    path: '/models/add',
    name: 'model-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/models/results/detail.vue'
      ),
  },
  {
    path: '/models/results/:id',
    name: 'model-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/models/results/detail.vue'
      ),
  },

  {
    path: '/capabilities',
    redirect: { name: 'capabilities-list' },
  },
  {
    path: '/capabilities/results',
    name: 'capabilities-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/capabilities/results/list.vue'
      ),
  },
  {
    path: '/capabilities/add',
    name: 'capability-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/capabilities/results/detail.vue'
      ),
  },
  {
    path: '/capabilities/results/:id',
    name: 'capability-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/capabilities/results/detail.vue'
      ),
  },

  {
    path: '/devices',
    name: 'devices-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/devices/index.vue'
      ),
  },
  {
    path: '/devices/results',
    name: 'devices-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/devices/results/list.vue'
      ),
  },
  {
    path: '/devices/add',
    name: 'device-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/devices/results/detail.vue'
      ),
  },
  {
    path: '/devices/results/:id',
    name: 'device-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/devices/results/detail.vue'
      ),
  },
  {
    path: '/devices/replacement',
    name: 'devices-replacement',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/devices/replacement.vue'
      ),
  },

  {
    path: '/connections',
    redirect: { name: 'connections-list' },
  },
  {
    path: '/connections/results',
    name: 'connections-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/connections/results/list.vue'
      ),
  },
  {
    path: '/connections/add',
    name: 'connection-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/connections/results/detail.vue'
      ),
  },
  {
    path: '/connections/results/:id',
    name: 'connection-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/connections/results/detail.vue'
      ),
  },

  {
    path: '/device-types',
    redirect: { name: 'device-types-list' },
  },
  {
    path: '/device-types/results',
    name: 'device-types-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/device-types/results/list.vue'
      ),
  },
  {
    path: '/device-types/add',
    name: 'device-type-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/device-types/results/detail.vue'
      ),
  },
  {
    path: '/device-types/results/:id',
    name: 'device-type-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/device-types/results/detail.vue'
      ),
  },

  {
    path: '/logical-devices',
    redirect: { name: 'logical-devices-list' },
  },
  {
    path: '/logical-devices/results',
    name: 'logical-devices-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/logical-devices/results/list.vue'
      ),
  },
  {
    path: '/logical-devices/add',
    name: 'logical-device-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/logical-devices/results/detail.vue'
      ),
  },
  {
    path: '/logical-devices/results/:id',
    name: 'logical-device-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/logical-devices/results/detail.vue'
      ),
  },

  {
    path: '/drivers',
    redirect: { name: 'drivers-list' },
  },
  {
    path: '/drivers/results',
    name: 'drivers-list',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/drivers/results/list.vue'
      ),
  },
  {
    path: '/driver/add',
    name: 'driver-add',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/drivers/results/detail.vue'
      ),
  },
  {
    path: '/drivers/results/:id',
    name: 'driver-detail',
    component: () =>
      import(
        /* webpackChunkName: "devices" */ 'pages/devices/drivers/results/detail.vue'
      ),
  },
]
