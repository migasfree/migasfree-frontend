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
      :visible-actions="element.id === 0"
      @load-related="loadRelated"
      @set-related="setRelated"
      @reset-element="resetElement"
      @reset-related="resetRelated"
      @set-title="setTitle"
    >
      <template #actions>
        <q-btn
          v-if="
            element.id &&
            'store' in element &&
            element.store.id &&
            $route.name !== 'package-information'
          "
          class="q-ma-sm"
          size="md"
          :icon="appIcon('information')"
          :aria-label="$gettext('Package Information')"
          color="secondary"
          text-color="white"
          @click="
            $router.push({
              name: 'package-information',
              params: { id: element.id },
            })
          "
          ><q-tooltip>{{ $gettext('Package Information') }}</q-tooltip></q-btn
        >

        <q-btn
          v-if="element.url"
          class="q-ma-sm"
          size="md"
          :icon="appIcon('download')"
          :aria-label="$gettext('Download')"
          color="secondary"
          text-color="white"
          type="a"
          :href="`${server}${element.url}`"
          ><q-tooltip>{{ $gettext('Download') }}</q-tooltip></q-btn
        >
      </template>

      <template #fields>
        <q-card-section>
          <div class="row q-pa-md q-gutter-md">
            <div class="col-6 col-md col-sm">
              <template v-if="element.id">
                <MigasLink
                  model="projects"
                  :pk="element.project.id"
                  :value="element.project.name"
                  :tooltip="$gettext('Project')"
                />
              </template>
              <SelectTree
                v-else
                v-model="projectStore.selected"
                :options="projectStore.items"
                node-key="id"
                label-key="label"
                :default-expand-all="true"
                :only-leaf="true"
                :placeholder="$gettext('Project / Store')"
                @select="nodeSelected"
                @lazy-load="onLazyLoad"
              />
            </div>

            <div class="col-6 col-md col-sm">
              <template v-if="element.id">
                <MigasLink
                  v-if="element.store.id > 0"
                  model="stores"
                  :pk="element.store.id"
                  :value="element.store.name"
                  :tooltip="$gettext('Store')"
                />
              </template>
            </div>
          </div>

          <div v-if="element.id === 0" class="row q-pa-md q-gutter-md">
            <div class="col-12 col-md col-sm">
              <q-file
                v-model="element.files"
                clearable
                outlined
                counter
                :label="$gettext('Select one file')"
                ><template #prepend
                  ><q-icon :name="modelIcon('packages')" /> </template
              ></q-file>
            </div>
          </div>

          <div v-if="element.id" class="row q-pa-md q-gutter-md">
            <div class="col col-md col-sm">
              <q-tree
                v-model:expanded="expandedNodes"
                :nodes="infoNodes"
                node-key="value"
              >
                <template #default-header="prop">
                  <div class="row items-center text-no-wrap no-wrap">
                    <q-icon
                      v-if="prop.node.avatar"
                      :name="prop.node.avatar"
                      class="vertical-middle q-mr-xs"
                    />
                    <span v-if="prop.node.label" class="q-mr-xs"
                      >{{ prop.node.label }}:
                    </span>
                    <strong class="vertical-middle">{{
                      prop.node.value
                    }}</strong>
                  </div>
                </template>
              </q-tree>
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
import { api } from 'boot/axios'
import { useUiStore } from 'stores/ui'
import { useReferencesStore } from 'stores/references'
import ItemDetail from 'components/ui/ItemDetail'
import MigasLink from 'components/MigasLink'
import SelectTree from 'components/ui/SelectTree'
import { appIcon, modelIcon } from 'composables/element'

const route = useRoute()
const uiStore = useUiStore()
const referencesStore = useReferencesStore()
const { $gettext } = useGettext()

const title = ref($gettext('Package'))
const windowTitle = ref(title.value)
useMeta(() => ({ title: windowTitle.value }))

const routes = {
  list: 'packages-list',
  add: 'package-add',
  detail: 'package-detail',
}
const model = 'packages'
const element = reactive({ id: 0, files: null })
const projectStore = reactive({ items: [], selected: null })
const infoNodes = ref([])
const expandedNodes = ref([])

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
    text: $gettext('Packages'),
    icon: modelIcon(model),
    to: 'packages-dashboard',
  },
])

const server = computed(() => uiStore.server)

const isValid = computed(() => {
  return (
    Boolean(element.project?.id) &&
    Boolean(element.store?.id) &&
    Boolean(element.files)
  )
})

const nodeSelected = (node) => {
  if (!node || !node.id) {
    element.project = undefined
    element.store = undefined
    return
  }

  const value = String(node.id)
  const keys = value.split('|')
  if (keys.length !== 2) {
    element.project = undefined
    element.store = undefined
    return
  }

  Object.assign(element, {
    project: { id: parseInt(keys[0]) },
    store: { id: node.store_id },
  })
}

const onLazyLoad = async ({ key, done }) => {
  try {
    const {
      data: { results },
    } = await api.get('/api/v1/token/stores/', {
      params: { project__id: key },
    })

    const items = Object.values(results).map((item) => ({
      id: `${key}|${item.id}`,
      label: item.name,
      icon: modelIcon('stores'),
      store_id: item.id,
    }))

    done(items)
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const setRelated = () => {
  infoNodes.value = [
    {
      value: element.fullname,
      avatar: modelIcon('packages'),
      children: [
        {
          value: element.name,
          label: $gettext('Name'),
        },
        {
          value: element.version,
          label: $gettext('Version'),
        },
        {
          value: element.architecture,
          label: $gettext('Architecture'),
        },
      ],
    },
  ]

  expandedNodes.value = [element.fullname]
}

const loadRelated = async () => {
  try {
    const projects = await referencesStore.getProjects()

    projectStore.items = Object.values(projects).map((item) => ({
      id: item.id,
      label: item.name,
      icon: modelIcon('projects'),
      lazy: true,
    }))

    const pId = route.query.project_id
    const sId = route.query.store_id

    if (pId && sId) {
      const { data: storeData } = await api.get('/api/v1/token/stores/', {
        params: { project__id: pId },
      })

      const targetProject = projectStore.items.find(
        (item) => item.id === Number(pId),
      )
      if (targetProject) {
        targetProject.children = Object.values(storeData.results).map(
          (item) => ({
            id: `${pId}|${item.id}`,
            label: item.name,
            icon: modelIcon('stores'),
            store_id: item.id,
          }),
        )
        targetProject.lazy = false

        const storeItem = targetProject.children.find(
          (item) => item.store_id === Number(sId),
        )
        if (storeItem) {
          projectStore.selected = storeItem.id
          Object.assign(element, {
            project: { id: Number(pId) },
            store: { id: Number(sId) },
          })
        }
      }
    }
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const elementData = () => {
  if (element.id) {
    return {
      property_att: element.property_att.id,
      value: element.value,
      description: element.description,
    }
  }

  const data = new FormData()
  data.append('project', element.project.id)
  data.append('store', element.store.id)
  data.append('files', element.files)

  return data
}

const resetRelated = () => {
  projectStore.selected = null
  element.project = undefined
  element.store = undefined
}

const resetElement = () => {
  Object.assign(element, {
    id: 0,
    value: undefined,
    description: undefined,
    files: undefined,
    project: undefined,
    store: undefined,
  })
}

const setTitle = (value) => {
  windowTitle.value = value
}
</script>
