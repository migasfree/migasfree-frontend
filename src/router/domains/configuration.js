export default [
  {
    path: '/platforms',
    redirect: { name: 'platforms-list' },
  },
  {
    path: '/platforms/results',
    name: 'platforms-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/platforms/results/list.vue'
      ),
  },
  {
    path: '/platforms/add',
    name: 'platform-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/platforms/results/detail.vue'
      ),
  },
  {
    path: '/platforms/results/:id',
    name: 'platform-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/platforms/results/detail.vue'
      ),
  },

  {
    path: '/projects',
    redirect: { name: 'projects-list' },
  },
  {
    path: '/projects/results',
    name: 'projects-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/projects/results/list.vue'
      ),
  },
  {
    path: '/projects/add',
    name: 'project-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/projects/results/detail.vue'
      ),
  },
  {
    path: '/projects/results/:id',
    name: 'project-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/projects/results/detail.vue'
      ),
  },

  {
    path: '/formulas',
    redirect: { name: 'formulas-list' },
  },
  {
    path: '/formulas/results',
    name: 'formulas-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/formulas/results/list.vue'
      ),
  },
  {
    path: '/formulas/add',
    name: 'formula-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/formulas/results/detail.vue'
      ),
  },
  {
    path: '/formulas/results/:id',
    name: 'formula-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/formulas/results/detail.vue'
      ),
  },

  {
    path: '/singularities',
    redirect: { name: 'singularities-list' },
  },
  {
    path: '/singularities/results',
    name: 'singularities-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/singularities/results/list.vue'
      ),
  },
  {
    path: '/singularities/add',
    name: 'singularity-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/singularities/results/detail.vue'
      ),
  },
  {
    path: '/singularities/results/:id',
    name: 'singularity-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/singularities/results/detail.vue'
      ),
  },

  {
    path: '/stamps',
    redirect: { name: 'stamps-list' },
  },
  {
    path: '/stamps/results',
    name: 'stamps-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/stamps/results/list.vue'
      ),
  },
  {
    path: '/stamps/add',
    name: 'stamp-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/stamps/results/detail.vue'
      ),
  },
  {
    path: '/stamps/results/:id',
    name: 'stamp-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/stamps/results/detail.vue'
      ),
  },

  {
    path: '/attribute-sets',
    redirect: { name: 'attribute-sets-list' },
  },
  {
    path: '/attribute-sets/results',
    name: 'attribute-sets-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/attribute-sets/results/list.vue'
      ),
  },
  {
    path: '/attribute-sets/add',
    name: 'attribute-set-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/attribute-sets/results/detail.vue'
      ),
  },
  {
    path: '/attribute-sets/results/:id',
    name: 'attribute-set-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/attribute-sets/results/detail.vue'
      ),
  },

  {
    path: '/fault-definitions',
    redirect: { name: 'fault-definitions-list' },
  },
  {
    path: '/fault-definitions/results',
    name: 'fault-definitions-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/fault-definitions/results/list.vue'
      ),
  },
  {
    path: '/fault-definitions/add',
    name: 'fault-definition-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/fault-definitions/results/detail.vue'
      ),
  },
  {
    path: '/fault-definitions/results/:id',
    name: 'fault-definition-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/fault-definitions/results/detail.vue'
      ),
  },

  {
    path: '/user-profiles',
    redirect: { name: 'user-profiles-list' },
  },
  {
    path: '/user-profiles/results',
    name: 'user-profiles-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/user-profiles/results/list.vue'
      ),
  },
  {
    path: '/user-profiles/add',
    name: 'user-profile-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/user-profiles/results/detail.vue'
      ),
  },
  {
    path: '/user-profiles/results/:id',
    name: 'user-profile-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/user-profiles/results/detail.vue'
      ),
  },
  {
    path: '/user-profiles/results/:id/change-password',
    name: 'user-profile-change-password',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/user-profiles/results/changePassword.vue'
      ),
  },

  {
    path: '/groups',
    redirect: { name: 'groups-list' },
  },
  {
    path: '/groups/results',
    name: 'groups-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/groups/results/list.vue'
      ),
  },
  {
    path: '/groups/add',
    name: 'group-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/groups/results/detail.vue'
      ),
  },
  {
    path: '/groups/results/:id',
    name: 'group-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/groups/results/detail.vue'
      ),
  },

  {
    path: '/domains',
    redirect: { name: 'domains-list' },
  },
  {
    path: '/domains/results',
    name: 'domains-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/domains/results/list.vue'
      ),
  },
  {
    path: '/domains/add',
    name: 'domain-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/domains/results/detail.vue'
      ),
  },
  {
    path: '/domains/results/:id',
    name: 'domain-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/domains/results/detail.vue'
      ),
  },

  {
    path: '/scopes',
    redirect: { name: 'scopes-list' },
  },
  {
    path: '/scopes/results',
    name: 'scopes-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/scopes/results/list.vue'
      ),
  },
  {
    path: '/scopes/add',
    name: 'scope-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/scopes/results/detail.vue'
      ),
  },
  {
    path: '/scopes/results/:id',
    name: 'scope-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/scopes/results/detail.vue'
      ),
  },

  {
    path: '/schedules',
    redirect: { name: 'schedules-list' },
  },
  {
    path: '/schedules/results',
    name: 'schedules-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/schedules/results/list.vue'
      ),
  },
  {
    path: '/schedules/add',
    name: 'schedule-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/schedules/results/detail.vue'
      ),
  },
  {
    path: '/schedules/results/:id',
    name: 'schedule-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/schedules/results/detail.vue'
      ),
  },

  {
    path: '/policies',
    redirect: { name: 'policies-list' },
  },
  {
    path: '/policies/results',
    name: 'policies-list',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/policies/results/list.vue'
      ),
  },
  {
    path: '/policies/add',
    name: 'policy-add',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/policies/results/detail.vue'
      ),
  },
  {
    path: '/policies/results/:id',
    name: 'policy-detail',
    component: () =>
      import(
        /* webpackChunkName: "configuration" */ 'pages/configuration/policies/results/detail.vue'
      ),
  },
]
