<template>
  <q-page padding>
    <Breadcrumbs :items="breadcrumbs" />

    <TableResults
      :title="title"
      :columns="columns"
      :model="model"
      :routes="routes"
    >
      <!-- Custom rendering for Config parent link -->
      <template #cell-config="{ props }">
        <MigasLink
          v-if="props.row.config"
          model="mgi/config"
          :pk="props.row.config"
          :value="getConfigValue(props.row.config)"
          :tooltip="`${$gettext('Project')} (${$gettext('Template ID')})`"
        />
      </template>
      <!-- Custom rendering for Tags list -->
      <template #cell-tags="{ props }">
        <div class="row q-gutter-xs">
          <div
            v-for="tag in getTagsArray(props.row.tags)"
            :key="tag"
            class="tag-badge"
          >
            <span class="tag-prefix">{{ parseTag(tag).prefix }}</span>
            <span class="tag-suffix">{{ parseTag(tag).suffix }}</span>
          </div>
        </div>
      </template>
    </TableResults>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGettext } from 'vue3-gettext'
import { useListConfig } from 'composables/listConfig'
import { useSmartRequest } from 'composables/smartRequest'

import Breadcrumbs from 'components/ui/Breadcrumbs'
import TableResults from 'components/ui/TableResults'
import MigasLink from 'components/MigasLink'

import { appIcon } from 'composables/element'
import { MAX_PREFIX_LEN } from 'config/app.conf'

const { $gettext } = useGettext()
const { smartRequest } = useSmartRequest()

const configs = ref([])

onMounted(async () => {
  try {
    const configsRes = await smartRequest('/api/v1/token/mgi/config/')
    configs.value = configsRes.data.results
  } catch {
    // Ignore error
  }
})

const getConfigValue = (configId) => {
  const conf = configs.value.find((c) => c.id === configId)
  return conf ? conf.__str__ : `#${configId}`
}

const routes = {
  add: 'flavour-add',
  detail: 'flavour-detail',
}
const model = 'mgi/flavour'

const getTagsArray = (tagsString) => {
  if (!tagsString) return []
  return tagsString
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

const parseTag = (tag) => {
  const dashIndex = tag.indexOf('-')
  if (dashIndex <= 0 || dashIndex > MAX_PREFIX_LEN)
    return { prefix: tag, suffix: '' }
  return {
    prefix: tag.slice(0, dashIndex),
    suffix: tag.slice(dashIndex + 1),
  }
}

const { title, breadcrumbs, columns } = useListConfig(
  model,
  $gettext('Flavours'),
  $gettext('Flavours'),
  [
    {
      text: $gettext('Golden Images'),
      icon: appIcon('golden-images'),
    },
  ],
  [
    {
      label: $gettext('Name'),
      field: 'name',
      sortable: true,
      filterOptions: {
        enabled: true,
        placeholder: $gettext('Filter'),
        trigger: 'enter',
      },
    },
    {
      label: $gettext('Config'),
      field: 'config',
      sortable: true,
    },
    {
      label: $gettext('Hostname'),
      field: 'hostname',
      sortable: true,
    },
    {
      label: $gettext('Enabled'),
      field: 'enabled',
      sortable: true,
    },
    {
      label: $gettext('Tags'),
      field: 'tags',
      sortable: false,
    },
  ],
)
</script>

<style scoped>
.tag-badge {
  display: inline-flex;
  align-items: stretch;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid rgba(var(--brand-primary-rgb), 0.2);
  height: 22px;
}

.tag-prefix {
  background: var(--brand-primary);
  color: #fff;
  padding: 0 5px;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tag-suffix {
  background: rgba(var(--brand-primary-rgb), 0.05);
  color: var(--brand-primary);
  padding: 0 7px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

[data-theme='dark'] .tag-badge {
  border-color: rgba(var(--brand-tertiary-rgb), 0.3);
}

[data-theme='dark'] .tag-prefix {
  background: var(--brand-tertiary);
  color: #000;
}

[data-theme='dark'] .tag-suffix {
  background: rgba(var(--brand-tertiary-rgb), 0.1);
  color: var(--brand-tertiary);
}
</style>
