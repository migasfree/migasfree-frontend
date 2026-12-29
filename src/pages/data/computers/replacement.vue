<template>
  <ReplacementView
    v-model:source="source"
    v-model:target="target"
    :title="title"
    :title-icon="titleIcon"
    :description="
      $gettext(
        'This procedure changes status, tags and devices between two computers.',
      )
    "
    :breadcrumbs="breadcrumbs"
    :entity-label="$gettext('Computer')"
    :empty-label="$gettext('No computer selected')"
    :empty-icon="modelIcon('computers')"
    :loading="loading"
    :loading-source="loadingSource"
    :loading-target="loadingTarget"
    :is-enabled="isEnabled"
    :fetch-options="filterComputers"
    @select-source="loadComputer"
    @select-target="loadComputer"
    @replace="replace"
  >
    <template #option="{ scope }">
      <q-item v-bind="scope.itemProps">
        <q-item-section avatar>
          <q-icon :name="elementIcon(scope.opt.status)" size="xs" />
        </q-item-section>
        <q-item-section>
          {{ scope.opt.__str__ }}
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
          model="computers"
          :pk="scope.opt.id"
          :value="scope.opt.__str__ || ''"
          :icon="elementIcon(scope.opt.status)"
          :tooltip="scope.opt.summary"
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
import ReplacementInfo from 'components/computer/ReplacementInfo'
import ReplacementView from 'components/ui/ReplacementView'

import { appIcon, modelIcon, useElement } from 'composables/element'

const { $gettext } = useGettext()
const { elementIcon } = useElement()
const uiStore = useUiStore()

const titleIcon = appIcon('replacement')
const title = $gettext('Computers Replacement')
useMeta({ title })

const breadcrumbs = ref([
  {
    text: $gettext('Dashboard'),
    icon: appIcon('home'),
    to: 'home',
  },
  {
    text: $gettext('Data'),
    icon: appIcon('data'),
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

const loadDevices = async (obj) => {
  if (!obj) return

  try {
    const { data } = await api.get(`/api/v1/token/computers/${obj.id}/devices/`)
    obj.devices = data
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const loadComputer = async (obj) => {
  if (!obj) return

  const isLoading = obj === source.value ? loadingSource : loadingTarget
  isLoading.value = true

  try {
    const { data } = await api.get(`/api/v1/token/computers/${obj.id}/`)
    Object.assign(obj, data)
    await loadDevices(obj)
  } catch (error) {
    uiStore.notifyError(error)
  } finally {
    isLoading.value = false
  }
}

const replace = async () => {
  if (source.value && target.value) {
    loading.value = true
    try {
      await api.post(
        `/api/v1/token/computers/${source.value.id}/replacement/`,
        {
          target: target.value.id,
        },
      )

      const src = source.value
      const tgt = target.value
      const { status: sStatus, tags: sTags, devices: sDevices } = src

      src.status = tgt.status
      src.tags = tgt.tags
      src.devices = tgt.devices

      tgt.status = sStatus
      tgt.tags = sTags
      tgt.devices = sDevices

      uiStore.notifySuccess($gettext('Replacement done!'))
    } catch (error) {
      uiStore.notifyError(error)
    } finally {
      loading.value = false
    }
  }
}

const filterComputers = async (val) => {
  const { data } = await api.get('/api/v1/token/computers/', {
    params: { search: val.toLowerCase() },
  })

  return data.results
}
</script>
