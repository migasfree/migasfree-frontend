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
        :icon-right="modelIcon('catalog/apps')"
        @click="
          $router.push({
            name: 'app-add',
            query: { category: element.id },
          })
        "
      >
        <q-tooltip>{{ $gettext('Add Application') }}</q-tooltip>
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

const title = $gettext('Application Category')
const model = 'catalog/categories'
const routes = {
  list: 'categories-list',
  add: 'category-add',
  detail: 'category-detail',
}

const breadcrumbs = ref([
  {
    text: $gettext('Dashboard'),
    icon: appIcon('home'),
    to: 'home',
  },
  {
    text: $gettext('Release'),
    icon: appIcon('release'),
  },
  {
    text: $gettext('Application Categories'),
    icon: modelIcon(model),
    to: routes.list,
  },
])
</script>
