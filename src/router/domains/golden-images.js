export default [
  {
    path: '/configs',
    name: 'configs-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/configs/index.vue'
      ),
  },
  {
    path: '/configs/results',
    name: 'configs-list',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/configs/results/list.vue'
      ),
  },
  {
    path: '/configs/add',
    name: 'config-add',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/configs/results/detail.vue'
      ),
  },
  {
    path: '/configs/results/:id',
    name: 'config-detail',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/configs/results/detail.vue'
      ),
  },

  {
    path: '/flavours',
    name: 'flavours-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/flavours/index.vue'
      ),
  },
  {
    path: '/flavours/results',
    name: 'flavours-list',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/flavours/results/list.vue'
      ),
  },
  {
    path: '/flavours/add',
    name: 'flavour-add',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/flavours/results/detail.vue'
      ),
  },
  {
    path: '/flavours/results/:id',
    name: 'flavour-detail',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/flavours/results/detail.vue'
      ),
  },

  {
    path: '/releases',
    redirect: { name: 'releases-list' },
  },
  {
    path: '/releases/results',
    name: 'releases-list',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/releases/results/list.vue'
      ),
  },
  {
    path: '/releases/add',
    name: 'release-add',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/releases/results/detail.vue'
      ),
  },
  {
    path: '/releases/results/:id',
    name: 'release-detail',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/releases/results/detail.vue'
      ),
  },

  {
    path: '/builds',
    name: 'builds-dashboard',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/builds/index.vue'
      ),
  },
  {
    path: '/builds/results',
    name: 'builds-list',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/builds/results/list.vue'
      ),
  },
  {
    path: '/builds/results/:id',
    name: 'build-detail',
    component: () =>
      import(
        /* webpackChunkName: "golden-images" */ 'pages/golden-images/builds/results/detail.vue'
      ),
  },
]
