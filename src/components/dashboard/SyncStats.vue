<template>
  <div>
    <div class="row q-pb-md">
      <div class="col-12">
        <StackedBarChart
          :title="dailySyncsTitle"
          end-point="/api/v1/token/stats/syncs/daily/"
          day-selector
          @get-link="(params) => $emit('get-link', params)"
        />
      </div>
    </div>

    <div class="row">
      <div class="col-12">
        <div v-if="loadingMonthlySyncs" class="text-center q-py-md">
          <q-spinner-dots color="primary" size="3em" />
        </div>
        <StackedBarChart
          v-show="!loadingMonthlySyncs"
          id="monthly-syncs"
          ref="monthlySyncsContainer"
          :title="monthlySyncsTitle"
          :initial-data="monthlySyncs"
          @get-link="(params) => $emit('get-link', params)"
        >
          <template #selector>
            <q-card-section
              class="row justify-center items-center q-py-none q-gutter-sm"
            >
              <MonthInput
                v-model="begin"
                outlined
                dense
                hide-bottom-space
                :label="$gettext('Initial Month')"
              />

              <MonthInput
                v-model="end"
                outlined
                dense
                hide-bottom-space
                :label="$gettext('Final Month')"
              />

              <q-btn
                color="primary"
                class="update-btn"
                :icon="appIcon('update')"
                :disabled="loadingMonthlySyncs"
                :loading="loadingMonthlySyncs"
                :label="$gettext('Update')"
                @click="updateMonthlySyncs"
              />
            </q-card-section>
          </template>
        </StackedBarChart>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useGettext } from 'vue3-gettext'
import { useUiStore } from 'stores/ui'
import { useReferencesStore } from 'stores/references'
import { useSmartRequest } from 'composables/smartRequest'
import StackedBarChart from 'components/chart/StackedBar'
import MonthInput from 'components/ui/MonthInput'
import { appIcon } from 'composables/element'

defineEmits(['get-link'])

const { $gettext } = useGettext()
const uiStore = useUiStore()
const referencesStore = useReferencesStore()
const { smartRequest } = useSmartRequest()

const dailySyncsTitle = $gettext('Synchronized single computers / day')
const monthlySyncsTitle = $gettext('Synchronized single computers / month')

const loadingMonthlySyncs = ref(false)
const monthlySyncs = reactive({})
const projects = ref([])
const begin = ref('')
const end = ref('')
const monthlySyncsContainer = ref(null)

const loadProjects = async () => {
  try {
    projects.value = await referencesStore.getProjects()
    await loadMonthlySyncs()
  } catch (error) {
    uiStore.notifyError(error)
  }
}

const loadMonthlySyncs = async () => {
  monthlySyncs.series = []
  loadingMonthlySyncs.value = true

  try {
    const baseParams = { begin: begin.value, end: end.value }

    const baseResponse = await smartRequest(
      '/api/v1/token/stats/syncs/monthly/',
      baseParams,
    )
    monthlySyncs.xData = baseResponse.data.x_labels
    for (const [, val] of Object.entries(baseResponse.data.data)) {
      monthlySyncs.series.push({
        type: 'line',
        smooth: true,
        name: 'Total',
        data: val,
      })
    }

    const projectPromises = projects.value.map((item) =>
      smartRequest('/api/v1/token/stats/syncs/monthly/', {
        ...baseParams,
        project_id: item.id,
      }).then((resp) => ({ item, data: resp.data.data })),
    )
    const projectResults = await Promise.all(projectPromises)

    for (const { item, data } of projectResults) {
      for (const [, val] of Object.entries(data)) {
        monthlySyncs.series.push({
          type: 'line',
          smooth: true,
          name: item.name,
          data: val,
        })
      }
    }
  } catch (error) {
    uiStore.notifyError(error)
  } finally {
    loadingMonthlySyncs.value = false
  }
}

const updateMonthlySyncs = async () => {
  await loadMonthlySyncs()
  await nextTick()
  if (monthlySyncsContainer.value?.$el) {
    uiStore.scrollToElement(monthlySyncsContainer.value.$el)
  }
}

onMounted(async () => {
  await loadProjects()
})
</script>

<style scoped>
.update-btn {
  height: 40px;
}
</style>
