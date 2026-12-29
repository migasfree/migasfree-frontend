<template>
  <DetailViewTemplate
    :title="title"
    :model="model"
    :routes="routes"
    :breadcrumbs="breadcrumbs"
  >
    <template #actions="{ element }">
      <q-btn
        color="secondary"
        :icon="appIcon('add')"
        :icon-right="modelIcon('projects')"
        @click="
          $router.push({
            name: 'project-add',
            query: { platform: element.id },
          })
        "
      >
        <q-tooltip>{{ $gettext('Add Project') }}</q-tooltip>
      </q-btn>
    </template>
  </DetailViewTemplate>
</template>

<script setup>
import { ref } from 'vue'
import { useGettext } from 'vue3-gettext'

import DetailViewTemplate from 'components/ui/DetailViewTemplate'
import { appIcon, modelIcon } from 'composables/element'

const { $gettext } = useGettext()

const title = $gettext('Platform')
const model = 'platforms'
const routes = {
  list: 'platforms-list',
  add: 'platform-add',
  detail: 'platform-detail',
}

const breadcrumbs = ref([
  {
    text: $gettext('Dashboard'),
    icon: appIcon('home'),
    to: 'home',
  },
  {
    text: $gettext('Configuration'),
    icon: appIcon('configuration'),
  },
  {
    text: $gettext('Platforms'),
    icon: modelIcon(model),
    to: routes.list,
  },
])
</script>
