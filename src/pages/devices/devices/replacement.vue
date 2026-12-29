<template>
  <ReplacementView
    v-model:source="source"
    v-model:target="target"
    :title="title"
    :title-icon="titleIcon"
    :description="
      $gettext(
        'This procedure switches assigned computers between two devices.',
      )
    "
    :breadcrumbs="breadcrumbs"
    :entity-label="$gettext('Device')"
    :empty-label="$gettext('No device selected')"
    :empty-icon="modelIcon('devices/devices')"
    :loading="loading"
    :loading-source="loadingSource"
    :loading-target="loadingTarget"
    :is-enabled="isEnabled"
    :fetch-options="filterDevices"
    @select-source="loadInfo"
    @select-target="loadInfo"
    @replace="replace"
  >
    <template #option="{ scope }">
      <q-item v-bind="scope.itemProps">
        <q-item-section>
          {{ scope.opt.name }}
        </q-item-section>
      </q-item>
    </template>

    <template #selected-item="{ scope }">
      <q-chip
        removable
        dense
        color="transparent"
        :tabindex="scope.tabindex"
        class="q-pa-none selected-chip"
        @remove="scope.removeAtIndex(scope.index)"
      >
        <MigasLink
          model="devices/devices"
          :pk="scope.opt.id"
          :value="scope.opt.name || ''"
        />
      </q-chip>
    </template>

    <template #source-info="{ element, isLoading }">
      <ReplacementInfo :element="element" :is-loading="isLoading" />
    </template>

    <template #target-info="{ element, isLoading }">
      <ReplacementInfo :element="element" :is-loading="isLoading" />
    </template>
  </ReplacementView>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGettext } from 'vue3-gettext'
import { useMeta } from 'quasar'

import { api } from 'boot/axios'
import { useUiStore } from 'stores/ui'

import MigasLink from 'components/MigasLink'
import ReplacementInfo from 'components/device/ReplacementInfo'
import ReplacementView from 'components/ui/ReplacementView'

import { appIcon, modelIcon } from 'composables/element'

const { $gettext } = useGettext()
const uiStore = useUiStore()

const titleIcon = appIcon('replacement')
const title = $gettext('Devices Replacement')
useMeta({ title })

const breadcrumbs = ref([
  {
    text: $gettext('Dashboard'),
    icon: appIcon('home'),
    to: 'home',
  },
  {
    text: $gettext('Devices'),
    icon: appIcon('devices'),
  },
  {
    text: title,
    icon: titleIcon,
  },
])

const source = ref(null)
const target = ref(null)
const loading = ref(false)
const loadingSource = ref(false)
const loadingTarget = ref(false)

const isEnabled = computed(() => {
  return source.value !== null && target.value !== null
})

const loadInfo = async (obj) => {
  if (!obj) return

  const isLoading = obj === source.value ? loadingSource : loadingTarget
  isLoading.value = true

  try {
    const { data } = await api.get(
      `/api/v1/token/devices/logical/?device__id=${obj.id}`,
    )
    obj.logical_devices = data.results
  } catch (error) {
    uiStore.notifyError(error)
  } finally {
    isLoading.value = false
  }
}

const replace = async () => {
  if (!isEnabled.value) return

  loading.value = true
  try {
    await api.post(
      `/api/v1/token/devices/devices/${source.value.id}/replacement/`,
      { target: target.value.id },
    )

    // swap logical devices with destructuring (no temporary variable)
    ;[source.value.logical_devices, target.value.logical_devices] = [
      target.value.logical_devices,
      source.value.logical_devices,
    ]

    uiStore.notifySuccess($gettext('Replacement done!'))
  } catch (error) {
    uiStore.notifyError(error)
  } finally {
    loading.value = false
  }
}

const filterDevices = async (val) => {
  const { data } = await api.get('/api/v1/token/devices/devices/', {
    params: { search: val.toLowerCase() },
  })

  return data.results
}
</script>
