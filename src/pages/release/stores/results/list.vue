<template>
  <q-page padding>
    <Breadcrumbs :items="breadcrumbs" />

    <TableResults
      :title="title"
      :columns="columns"
      :model="model"
      :routes="routes"
    >
      <template #actions="{ props }">
        <q-btn
          class="q-ma-xs"
          round
          size="sm"
          :icon="modelIcon('packages')"
          color="secondary"
          @click="
            $router.push({
              name: 'package-add',
              query: {
                project_id: props.row.project.id,
                store_id: props.row.id,
              },
            })
          "
        >
          <q-tooltip>{{ $gettext('Add Package') }}</q-tooltip>
        </q-btn>
      </template>
    </TableResults>
  </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useGettext } from 'vue3-gettext'
import { useListConfig } from 'composables/listConfig'

import { useUiStore } from 'stores/ui'
import { useReferencesStore } from 'stores/references'

import Breadcrumbs from 'components/ui/Breadcrumbs'
import TableResults from 'components/ui/TableResults'

import { appIcon, modelIcon } from 'composables/element'
import { useFilterHelper } from 'composables/filterHelper'

const { $gettext } = useGettext()
const uiStore = useUiStore()
const referencesStore = useReferencesStore()

const routes = {
  add: 'store-add',
  detail: 'store-detail',
}
const model = 'stores'

const { title, breadcrumbs, columns } = useListConfig(
  model,
  $gettext('Stores'),
  $gettext('Stores List'),
  [
    {
      text: $gettext('Release'),
      icon: appIcon('release'),
    },
  ],
  [
    {
      label: $gettext('Name'),
      field: 'name',
      html: true,
      filterOptions: {
        enabled: true,
        placeholder: $gettext('Filter'),
        trigger: 'enter',
      },
    },
    {
      label: $gettext('Project'),
      field: 'project.name',
      filterOptions: {
        enabled: true,
        placeholder: $gettext('All'),
        trigger: 'enter',
      },
    },
  ],
)

const { setFilterItems } = useFilterHelper(columns)

const loadFilters = async () => {
  try {
    const projectsList = await referencesStore.getProjects()

    setFilterItems(
      'project.name',
      projectsList.map(({ id, name }) => ({
        value: id,
        text: name,
      })),
    )
  } catch (error) {
    uiStore.notifyError(error)
  }
}

onMounted(async () => {
  await loadFilters()
})
</script>
