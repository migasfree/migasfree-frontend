<template>
  <q-btn
    flat
    :round="!dropdown"
    :dense="dropdown"
    :no-caps="dropdown"
    :color="dropdown ? 'primary' : undefined"
    :class="{ 'q-px-sm': dropdown }"
    :icon="!dropdown ? currentIcon : undefined"
    :aria-label="$gettext('Theme options')"
  >
    <div v-if="dropdown" class="row items-center no-wrap">
      <q-icon :name="currentIcon" aria-hidden="true" />
      <q-icon name="mdi-chevron-up" size="18px" class="q-ml-xs" />
    </div>
    <q-tooltip>{{ tooltipText }}</q-tooltip>
    <q-menu
      auto-close
      :anchor="dropdown ? 'top middle' : undefined"
      :self="dropdown ? 'bottom middle' : undefined"
      class="glass-menu"
    >
      <q-list style="min-width: 140px" class="q-py-xs">
        <q-item
          clickable
          :active="themePreference === 'light'"
          active-class="text-primary text-weight-bold"
          class="theme-item"
          @click="setTheme('light')"
        >
          <q-item-section avatar>
            <q-icon :name="appIcon('light')" size="18px" />
          </q-item-section>
          <q-item-section>{{ $gettext('Light') }}</q-item-section>
        </q-item>
        <q-item
          clickable
          :active="themePreference === 'dark'"
          active-class="text-primary text-weight-bold"
          class="theme-item"
          @click="setTheme('dark')"
        >
          <q-item-section avatar>
            <q-icon :name="appIcon('dark')" size="18px" />
          </q-item-section>
          <q-item-section>{{ $gettext('Dark') }}</q-item-section>
        </q-item>
        <q-item
          clickable
          :active="themePreference === 'system'"
          active-class="text-primary text-weight-bold"
          class="theme-item"
          @click="setTheme('system')"
        >
          <q-item-section avatar>
            <q-icon :name="appIcon('system')" size="18px" />
          </q-item-section>
          <q-item-section>{{ $gettext('System') }}</q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useGettext } from 'vue3-gettext'
import { appIcon } from 'composables/element'

const { $gettext } = useGettext()

defineProps({
  dropdown: {
    type: Boolean,
    default: false,
  },
})

const getInitialPreference = () => {
  const stored = localStorage.getItem('theme')
  return stored || 'system'
}

const themePreference = ref(getInitialPreference())

const currentIcon = computed(() => {
  if (themePreference.value === 'light') return appIcon('light')
  if (themePreference.value === 'dark') return appIcon('dark')
  return appIcon('system')
})

const tooltipText = computed(() => {
  if (themePreference.value === 'light') return $gettext('Theme: Light')
  if (themePreference.value === 'dark') return $gettext('Theme: Dark')
  return $gettext('Theme: System')
})

const setTheme = (pref) => {
  themePreference.value = pref
  localStorage.setItem('theme', pref)
  window.dispatchEvent(new CustomEvent('theme-changed', { detail: pref }))
}

const handleThemeChanged = (e) => {
  themePreference.value = e.detail
}

onMounted(() => {
  window.addEventListener('theme-changed', handleThemeChanged)
})

onBeforeUnmount(() => {
  window.removeEventListener('theme-changed', handleThemeChanged)
})
</script>

<style scoped>
.theme-item {
  font-weight: 500;
  transition: background-color 0.2s ease;
  min-height: 38px;
  padding: 8px 16px;
}

.theme-item:hover {
  background: rgba(0, 0, 0, 0.05);
}

[data-theme='dark'] .theme-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.theme-item :deep(.q-item__section--avatar) {
  min-width: 32px;
}
</style>
