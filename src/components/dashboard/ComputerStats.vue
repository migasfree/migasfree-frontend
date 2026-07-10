<template>
  <div class="row q-col-gutter-md q-pb-md">
    <div class="col-md-4 col-sm-12 col-xs-12">
      <PieChart
        :title="productiveComputersTitle"
        end-point="/api/v1/token/stats/computers/productive/platform/"
        :url="productiveUrl"
        @get-link="(params) => $emit('get-link', params)"
      />
    </div>

    <div class="col-md-4 col-sm-12 col-xs-12">
      <PieChart
        :title="uncheckedErrorsTitle"
        end-point="/api/v1/token/stats/errors/unchecked/"
        :url="uncheckedErrorsUrl"
        :critical="true"
        @get-link="(params) => $emit('get-link', params)"
      />
    </div>

    <div class="col-md-4 col-sm-12 col-xs-12">
      <PieChart
        :title="uncheckedFaultsTitle"
        end-point="/api/v1/token/stats/faults/unchecked/"
        :url="uncheckedFaultsUrl"
        :critical="true"
        @get-link="(params) => $emit('get-link', params)"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGettext } from 'vue3-gettext'
import PieChart from 'components/chart/Pie'

defineEmits(['get-link'])

const { $gettext } = useGettext()

const productiveComputersTitle = $gettext('Productive Computers')
const uncheckedErrorsTitle = $gettext('Unchecked Errors')
const uncheckedFaultsTitle = $gettext('Unchecked Faults')

const productiveUrl = computed(() => {
  return {
    name: 'computers-list',
    query: { status_in: 'assigned,reserved,unknown' },
  }
})

const uncheckedErrorsUrl = computed(() => {
  return {
    name: 'errors-list',
    query: { checked: false },
  }
})

const uncheckedFaultsUrl = computed(() => {
  return {
    name: 'faults-list',
    query: { checked: false },
  }
})
</script>
