<template>
  <q-page padding>
    <ItemDetail
      :key="$route.path"
      :breadcrumbs="breadcrumbs"
      :original-title="title"
      :model="model"
      :routes="routes"
      :element="element"
      :element-data="elementData"
      :is-valid="isValid"
      @load-related="loadRelated"
      @reset-element="resetElement"
      @set-title="setTitle"
    >
      <template #actions>
        <q-btn
          v-if="element.id"
          class="q-ma-sm"
          color="secondary"
          :aria-label="$gettext('Add Package')"
          :icon="appIcon('add')"
          :icon-right="modelIcon('packages')"
          @click="
            $router.push({
              name: 'package-add',
              query: {
                project_id: element.project?.id || element.project,
                store_id: element.id,
              },
            })
          "
        >
          <q-tooltip>{{ $gettext('Add Package') }}</q-tooltip>
        </q-btn>
      </template>

      <template #fields>
        <q-card-section>
          <div class="row q-pa-md q-gutter-md">
            <div class="col-6 col-md col-sm">
              <EntitySelect
                v-model="element.project"
                focus
                :options="projects"
                :label="$gettext('Project')"
                detail-route="project-detail"
                add-route="project-add"
                :add-tooltip="$gettext('Add Project')"
                :prepend-icon="modelIcon('projects')"
                lazy-rules
                :rules="[(val) => !!val || $gettext('* Required')]"
              />
            </div>

            <div class="col-6 col-md col-sm">
              <q-input
                v-model="element.name"
                :label="$gettext('Name')"
                lazy-rules
                :rules="[(val) => !!val || $gettext('* Required')]"
              />
            </div>
          </div>
        </q-card-section>
      </template>
    </ItemDetail>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useGettext } from 'vue3-gettext'
import { useMeta } from 'quasar'

import { useUiStore } from 'stores/ui'
import { useReferencesStore } from 'stores/references'

import EntitySelect from 'components/ui/EntitySelect'
import ItemDetail from 'components/ui/ItemDetail'

import { appIcon, modelIcon } from 'composables/element'

const { $gettext } = useGettext()
const route = useRoute()
const uiStore = useUiStore()
const referencesStore = useReferencesStore()

const title = ref($gettext('Store'))
const windowTitle = ref(title.value)
useMeta(() => ({ title: windowTitle.value }))

const routes = {
  list: 'stores-list',
  add: 'store-add',
  detail: 'store-detail',
}
const model = 'stores'

const projects = ref([])

const element = reactive({ id: 0 })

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
    text: $gettext('Stores'),
    icon: modelIcon(model),
    to: 'stores-dashboard',
  },
])

const isValid = computed(() => {
  return (
    element.name !== undefined &&
    element.name.trim() !== '' &&
    Object.hasOwn(element, 'project') &&
    element.project !== null
  )
})

const loadRelated = async () => {
  try {
    projects.value = await referencesStore.getProjects()

    if (route.query.project)
      element.project =
        projects.value.find(
          (item) => item.id === Number(route.query.project),
        ) || null
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const elementData = () => {
  return {
    project: element.project.id,
    name: element.name,
  }
}

const resetElement = () => {
  Object.assign(element, {
    id: 0,
    project: null,
    name: undefined,
  })
}

const setTitle = (value) => {
  windowTitle.value = value
}
</script>
