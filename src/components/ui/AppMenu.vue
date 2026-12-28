<template>
  <q-list class="menu-list" tag="ul">
    <template v-for="(item, index) in items" :key="index">
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
      <li
        class="menu-group-li"
        role="group"
        @mouseenter="onGroupHover(index)"
        @mouseleave="onGroupLeave(index)"
        @focusin="onGroupHover(index)"
        @focusout="onGroupLeave(index)"
      >
        <!-- Group Item (First Level) — no group attr = no auto-collapse -->
        <q-expansion-item
          :ref="(el) => setGroupRef(index, el)"
          :model-value="expandedGroups.has(index)"
          :icon="item.icon"
          :label="item.title"
          class="menu-group"
          header-class="text-weight-medium menu-group-header"
          @update:model-value="(val) => onHeaderClick(index, val)"
        >
          <template v-if="mini" #header>
            <q-item-section avatar>
              <q-icon :name="item.icon" aria-hidden="true" />
            </q-item-section>
            <q-tooltip
              anchor="center right"
              self="center left"
              :offset="[10, 10]"
            >
              {{ item.title }}
            </q-tooltip>
          </template>

          <q-list class="menu-sublist" tag="ul">
            <template v-for="option in item.options" :key="option.to">
              <q-separator v-if="option.separatorBefore" class="q-my-xs" />
              <li class="menu-subitem-li">
                <q-item
                  v-ripple
                  clickable
                  :to="{ name: option.to }"
                  :active="isActiveRoute(option.to)"
                  active-class="menu-item-active"
                  class="q-pl-lg menu-subitem"
                  :data-test="`menu-item-${option.to}`"
                >
                  <q-item-section v-if="option.icon" avatar>
                    <q-icon
                      :name="option.icon"
                      size="sm"
                      color="inherit"
                      aria-hidden="true"
                    />
                  </q-item-section>
                  <q-item-section>{{ option.title }}</q-item-section>

                  <q-tooltip
                    v-if="mini"
                    anchor="center right"
                    self="center left"
                    :offset="[10, 10]"
                  >
                    {{ option.title }}
                  </q-tooltip>
                </q-item>
              </li>
              <q-separator v-if="option.separatorAfter" class="q-my-xs" />
            </template>
          </q-list>
        </q-expansion-item>
      </li>
    </template>
  </q-list>
</template>

<script setup>
import {
  computed,
  ref,
  reactive,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from 'vue'
import { useRoute } from 'vue-router'
import { useGettext } from 'vue3-gettext'
import { useAuthStore } from 'stores/auth'
import { appIcon, modelIcon } from 'composables/element'

const props = defineProps({
  mini: {
    type: Boolean,
    default: false,
  },
})

const route = useRoute()
const { $gettext } = useGettext()
const authStore = useAuthStore()

// --- Expansion state machine ---
// expandedGroups: which groups are currently open (reactive Set)
// userCollapsed: groups the user explicitly collapsed (click) — hover won't re-open them
const expandedGroups = reactive(new Set())
const userCollapsed = reactive(new Set())

const groupRefs = {}
const hoveredGroupIndex = ref(-1)
let hoverTimer = null
let recentlyWasMini = false
let recentlyWasMiniTimer = null

const setGroupRef = (index, el) => {
  if (el) {
    /* eslint-disable-next-line security/detect-object-injection */
    groupRefs[index] = el
  }
}

/**
 * Called when the user clicks the expansion header.
 * User intent always prevails.
 * In mini mode: "go to this section" — only this group opens.
 * In expanded mode: additive toggle.
 */
const onHeaderClick = (index, expanded) => {
  if (expanded) {
    if (props.mini || recentlyWasMini) {
      // Click from mini mode = focused reset: only this section
      expandedGroups.clear()
      userCollapsed.clear()
      recentlyWasMini = false
    }
    expandedGroups.add(index)
    userCollapsed.delete(index)
  } else {
    expandedGroups.delete(index)
    userCollapsed.add(index)
  }
}

/**
 * Hover enters a group: expand it additively (don't collapse others).
 * If the user explicitly collapsed this group, respect that decision.
 */
const onGroupHover = (index) => {
  hoveredGroupIndex.value = index

  if (!props.mini) {
    clearTimeout(hoverTimer)
    hoverTimer = setTimeout(() => {
      if (!userCollapsed.has(index)) {
        expandedGroups.add(index)
      }
    }, 200)
  }
}

const onGroupLeave = (index) => {
  hoveredGroupIndex.value = -1
  clearTimeout(hoverTimer)
  userCollapsed.delete(index)
}

onBeforeUnmount(() => {
  clearTimeout(hoverTimer)
  clearTimeout(recentlyWasMiniTimer)
})

const findActiveGroupIndex = () => {
  if (!route.name) return -1
  const menuItems = items.value
  for (let i = 0; i < menuItems.length; i++) {
    const group = menuItems[i] // eslint-disable-line security/detect-object-injection
    if (group.options.some((opt) => isActiveRoute(opt.to))) {
      return i
    }
  }
  return -1
}

/**
 * Reset to "clean" state: only the active route's group is expanded.
 * Clears all user-collapsed flags so the slate is clean.
 */
const resetToActiveGroup = () => {
  expandedGroups.clear()
  userCollapsed.clear()
  const activeIdx = findActiveGroupIndex()
  if (activeIdx >= 0) {
    expandedGroups.add(activeIdx)
  }
}

// When sidebar goes mini → clear all (content is hidden in mini CSS anyway)
// When sidebar expands from mini → show only the relevant group
watch(
  () => props.mini,
  (isMini, wasMini) => {
    if (!wasMini && isMini) {
      // Expanded → Mini: clear everything
      expandedGroups.clear()
      userCollapsed.clear()
      recentlyWasMini = false
    } else if (wasMini && !isMini) {
      // Mini → Expanded: mark transition for click handler
      recentlyWasMini = true
      clearTimeout(recentlyWasMiniTimer)
      recentlyWasMiniTimer = setTimeout(() => {
        recentlyWasMini = false
      }, 500)

      // Show only the hovered group, or fall back to active route's group
      const target =
        hoveredGroupIndex.value >= 0
          ? hoveredGroupIndex.value
          : findActiveGroupIndex()
      if (target >= 0) {
        expandedGroups.add(target)
      }
    }
  },
)

// On initial mount, expand only the active route's group
onMounted(() => {
  nextTick(() => resetToActiveGroup())
})

// When route changes, ensure the new active group is expanded
watch(
  () => route.name,
  () => {
    const activeIdx = findActiveGroupIndex()
    if (activeIdx >= 0) {
      expandedGroups.add(activeIdx)
      userCollapsed.delete(activeIdx)
    }
  },
)

const isActiveRoute = (optionTo) => {
  if (!route.name) return false

  // Exact match
  if (route.name === optionTo) return true

  // Only the primary menu items (dashboard/list) should catch related resource routes
  const isPrimary =
    optionTo.endsWith('-list') || optionTo.endsWith('-dashboard')
  if (!isPrimary) return false

  // Only highlight for generic resource actions.
  // Special tools (like -replacement) should have their own menu entries or exact match.
  const genericActions = [
    '-list',
    '-dashboard',
    '-detail',
    '-add',
    '-edit',
    '-events',
    '-hardware',
    '-simulate',
    '-information',
    '-change-password',
    '-label',
  ]

  const actionMatch = genericActions.find((action) =>
    route.name.endsWith(action),
  )
  if (!actionMatch) return false

  // Resource base name matching
  // Remove the action part from both to compare the resource base path
  const routeBaseName = route.name.slice(0, -actionMatch.length)
  const baseName = optionTo.replace(/-list$|-dashboard$/, '')

  const isMatch = (a, b) => {
    if (a === b) return true
    if (a + 's' === b || a === b + 's') return true
    if (a.replace(/y$/, 'ies') === b || a === b.replace(/y$/, 'ies'))
      return true
    return false
  }

  return isMatch(routeBaseName, baseName)
}

const items = computed(() => {
  let extraDevices = []

  if (authStore.user?.is_superuser) {
    extraDevices = [
      {
        title: $gettext('Connections'),
        to: 'connections-list',
        icon: modelIcon('devices/connections'),
        separatorBefore: true,
      },
      {
        title: $gettext('Device Types'),
        to: 'device-types-list',
        icon: modelIcon('devices/types'),
      },
      {
        title: $gettext('Logical Devices'),
        to: 'logical-devices-list',
        icon: modelIcon('devices/logical'),
      },
      {
        title: $gettext('Drivers'),
        to: 'drivers-list',
        icon: modelIcon('devices/drivers'),
      },
    ]
  }

  return [
    {
      icon: appIcon('configuration'),
      title: $gettext('Configuration'),
      options: [
        {
          title: $gettext('Platforms'),
          to: 'platforms-list',
          icon: modelIcon('platforms'),
        },
        {
          title: $gettext('Projects'),
          to: 'projects-list',
          icon: modelIcon('projects'),
          separatorAfter: true,
        },
        {
          title: $gettext('Formulas'),
          to: 'formulas-list',
          icon: modelIcon('formulas'),
        },
        {
          title: $gettext('Singularities'),
          to: 'singularities-list',
          icon: modelIcon('singularities'),
        },
        {
          title: $gettext('Stamps'),
          to: 'stamps-list',
          icon: modelIcon('stamps'),
        },
        {
          title: $gettext('Attribute Sets'),
          to: 'attribute-sets-list',
          icon: modelIcon('attribute-sets'),
        },
        {
          title: $gettext('Fault Definitions'),
          to: 'fault-definitions-list',
          icon: modelIcon('fault-definitions'),
          separatorAfter: true,
        },
        {
          title: $gettext('User Profiles'),
          to: 'user-profiles-list',
          icon: modelIcon('user-profiles'),
        },
        {
          title: $gettext('Groups'),
          to: 'groups-list',
          icon: modelIcon('accounts/groups'),
        },
        {
          title: $gettext('Domains'),
          to: 'domains-list',
          icon: modelIcon('domains'),
        },
        {
          title: $gettext('Scopes'),
          to: 'scopes-list',
          icon: modelIcon('scopes'),
        },
      ],
    },
    {
      icon: appIcon('devices'),
      title: $gettext('Devices'),
      options: [
        {
          title: $gettext('Manufacturers'),
          to: 'manufacturers-list',
          icon: modelIcon('devices/manufacturers'),
        },
        {
          title: $gettext('Models'),
          to: 'models-dashboard',
          icon: modelIcon('devices/models'),
        },
        {
          title: $gettext('Capabilities'),
          to: 'capabilities-list',
          icon: modelIcon('devices/capabilities'),
        },
        {
          title: $gettext('Devices'),
          to: 'devices-dashboard',
          icon: modelIcon('devices/devices'),
          separatorAfter: true,
        },
        {
          title: $gettext('Devices Replacement'),
          to: 'devices-replacement',
          icon: appIcon('replacement'),
        },
      ].concat(extraDevices),
    },
    {
      icon: appIcon('release'),
      title: $gettext('Release'),
      options: [
        {
          title: $gettext('Deployments'),
          to: 'deployments-dashboard',
          icon: modelIcon('deployments'),
        },
        {
          title: $gettext('Schedules'),
          to: 'schedules-list',
          icon: modelIcon('schedules'),
          separatorAfter: true,
        },
        {
          title: $gettext('Stores'),
          to: 'stores-dashboard',
          icon: modelIcon('stores'),
        },
        {
          title: $gettext('Packages'),
          to: 'packages-dashboard',
          icon: modelIcon('packages'),
        },
        {
          title: $gettext('Package Sets'),
          to: 'package-sets-list',
          icon: modelIcon('package-sets'),
          separatorAfter: true,
        },
        {
          title: $gettext('Applications'),
          to: 'apps-dashboard',
          icon: modelIcon('catalog/apps'),
        },
        {
          title: $gettext('Application Categories'),
          to: 'categories-list',
          icon: modelIcon('catalog/categories'),
        },
        {
          title: $gettext('Policies'),
          to: 'policies-list',
          icon: modelIcon('catalog/policies'),
        },
      ],
    },
    ...(authStore.user?.is_superuser
      ? [
          {
            icon: appIcon('golden-images'),
            title: $gettext('Golden Images'),
            options: [
              {
                title: $gettext('Configurations'),
                to: 'configs-dashboard',
                icon: modelIcon('mgi/config'),
              },
              {
                title: $gettext('Flavours'),
                to: 'flavours-dashboard',
                icon: modelIcon('mgi/flavour'),
              },
              {
                title: $gettext('Releases'),
                to: 'releases-list',
                icon: modelIcon('mgi/release'),
                separatorAfter: true,
              },
              {
                title: $gettext('Builds'),
                to: 'builds-dashboard',
                icon: modelIcon('mgi/build'),
              },
            ],
          },
        ]
      : []),
    {
      icon: appIcon('data'),
      title: $gettext('Data'),
      options: [
        {
          title: $gettext('Computers'),
          to: 'computers-dashboard',
          icon: modelIcon('computers'),
        },
        {
          title: $gettext('Computers Replacement'),
          to: 'computers-replacement',
          icon: appIcon('replacement'),
        },
        {
          title: $gettext('Software Compare'),
          to: 'computers-software-compare',
          icon: appIcon('compare'),
        },
        {
          title: $gettext('Packages History'),
          to: 'packages-history-dashboard',
          icon: modelIcon('packages-history'),
        },
        {
          title: $gettext('Users'),
          to: 'users-list',
          icon: modelIcon('users'),
          separatorAfter: true,
        },
        {
          title: $gettext('Attributes'),
          to: 'attributes-dashboard',
          icon: modelIcon('attributes'),
        },
        {
          title: $gettext('Tags'),
          to: 'tags-dashboard',
          icon: modelIcon('tags'),
          separatorAfter: true,
        },
        {
          title: $gettext('Synchronizations'),
          to: 'syncs-dashboard',
          icon: modelIcon('syncs'),
        },
        {
          title: $gettext('Errors'),
          to: 'errors-dashboard',
          icon: modelIcon('errors'),
        },
        {
          title: $gettext('Faults'),
          to: 'faults-dashboard',
          icon: modelIcon('faults'),
        },
        {
          title: $gettext('Status Logs'),
          to: 'status-logs-dashboard',
          icon: modelIcon('status-logs'),
        },
        {
          title: $gettext('Migrations'),
          to: 'migrations-dashboard',
          icon: modelIcon('migrations'),
          separatorAfter: true,
        },
        ...(authStore.user?.is_superuser
          ? [
              {
                title: $gettext('Messages'),
                to: 'messages-list',
                icon: modelIcon('messages'),
              },
            ]
          : []),
        {
          title: $gettext('Notifications'),
          to: 'notifications-dashboard',
          icon: modelIcon('notifications'),
        },
      ],
    },
  ]
})
</script>

<style scoped>
.menu-item-active {
  color: var(--brand-primary);
  background: rgba(81, 45, 10, 0.1);
  font-weight: 600;
}

[data-theme='dark'] .menu-item-active {
  color: var(--brand-primary);
  background: rgba(254, 252, 232, 0.15);
}

.menu-list {
  padding: 0;
}

.menu-group {
  margin: 0;
  border-bottom: 1px solid transparent;
}

:deep(.menu-group-header) {
  padding: 12px 16px;
  font-weight: 500;
  color: var(--text-main);
}

.menu-sublist {
  padding: 0;
  background: var(--bg-card-secondary, rgba(0, 0, 0, 0.02));
}

.menu-subitem {
  padding-top: 8px;
  padding-bottom: 8px;
  margin: 0;
  font-size: 0.9rem;
}
</style>
