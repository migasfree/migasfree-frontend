<template>
  <q-page padding>
    <Breadcrumbs :items="breadcrumbs" />

    <Header :title="title" :icon="titleIcon" :has-export-button="false" />

    <ComputerStats @get-link="goTo" />

    <EventsHistory class="q-mb-md" @get-link="goTo" />

    <SyncStats @get-link="goTo" />
  </q-page>
</template>

<script setup>
import { useGettext } from 'vue3-gettext'
import { useRouter } from 'vue-router'
import { useMeta } from 'quasar'
import { pluralize } from 'utils/format'

import Breadcrumbs from 'components/ui/Breadcrumbs'
import Header from 'components/ui/Header'
import ComputerStats from 'components/dashboard/ComputerStats.vue'
import EventsHistory from 'components/dashboard/EventsHistory.vue'
import SyncStats from 'components/dashboard/SyncStats.vue'

import { appIcon } from 'composables/element'

const { $gettext } = useGettext()
const router = useRouter()

const titleIcon = appIcon('home')
const title = $gettext('Dashboard')
useMeta({ title })

const breadcrumbs = [
  {
    text: title,
    icon: titleIcon,
  },
]

const resolveRoute = (model) => {
  const specialRoutes = new Map([
    ['synchronizations', 'syncs-list'],
    ['statuslogs', 'status-logs-list'],
  ])

  return specialRoutes.get(model) ?? `${model}-list`
}

// Handles chart click navigation.
// Resolves destination routes and builds query parameters based on chart data context.
const goTo = (params) => {
  let query = {}

  if (params.data.project_id) {
    query = Object.assign(query, {
      project_id: params.data.project_id,
    })
  }

  if (params.data.platform_id) {
    query = Object.assign(query, {
      platform_id: params.data.platform_id,
    })
  }

  if (params.data.created_at__lt) {
    Object.assign(query, {
      created_at__gte: params.data.created_at__gte,
      created_at__lt: params.data.created_at__lt,
    })
  }

  if ('url' in params) {
    router.push({
      name: params.url.name,
      query: Object.assign(params.url.query || {}, query),
    })
  }

  if ('model' in params.data) {
    router.push({
      name: resolveRoute(pluralize.plural(params.data.model)),
      query,
    })
  }
}
</script>
