<template>
  <div class="page-header no-wrap">
    <div class="title-group no-wrap col-grow">
      <q-icon v-if="icon" :name="icon" size="2rem" class="shrink-0" />
      <h1 class="ellipsis" :title="title">
        {{ title }}
      </h1>
      <q-chip
        v-if="results > 0"
        size="md"
        color="warning-surface"
        text-color="brand-primary"
        class="text-bold q-ma-none"
      >
        {{ formattedResults }}
        <q-tooltip v-if="hasTooltip">{{ fullResults }}</q-tooltip>
      </q-chip>

      <div v-if="$slots.append" class="flex items-center gap-sm">
        <slot name="append"></slot>
      </div>
    </div>

    <!-- Actions -->
    <div class="header-actions row no-wrap items-center gap-md q-ml-md">
      <q-btn
        v-if="addRoute"
        color="primary"
        :icon="appIcon('add')"
        :aria-label="addButtonTitle || $gettext('Add')"
        @click="$router.push({ name: addRoute })"
      >
        <q-tooltip>{{ addButtonTitle || $gettext('Add') }}</q-tooltip>
      </q-btn>

      <q-btn
        v-if="hasExportButton && results > 0"
        color="primary"
        :icon="appIcon('export')"
        :loading="isLoadingExport"
        :disable="results === 0"
        :aria-label="$gettext('Export')"
        @click="exportAction"
      >
        <q-tooltip>{{ $gettext('Export') }}</q-tooltip>
      </q-btn>

      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useGettext } from 'vue3-gettext'
import { appIcon } from 'composables/element'
import { humanizeCount } from 'utils/format'

defineOptions({ name: 'Header' })

const LARGE_EXPORT_THRESHOLD = 1000

const props = defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: null },
  results: { type: Number, default: null },
  addRoute: { type: String, default: null },
  addButtonTitle: { type: String, default: null },
  hasExportButton: { type: Boolean, default: true },
  isLoadingExport: { type: Boolean, default: false },
})

const emit = defineEmits(['exportAll'])

const $q = useQuasar()
const { $gettext } = useGettext()

const formattedResults = computed(() =>
  props.results !== null && props.results !== undefined
    ? humanizeCount(props.results)
    : '',
)

const fullResults = computed(() =>
  props.results !== null && props.results !== undefined
    ? props.results.toLocaleString()
    : '',
)

const hasTooltip = computed(
  () =>
    Boolean(formattedResults.value) &&
    formattedResults.value !== fullResults.value &&
    formattedResults.value !== String(props.results),
)

const exportAction = () => {
  if (props.results > LARGE_EXPORT_THRESHOLD) {
    $q.dialog({
      title: $gettext('Confirm Export'),
      message: $gettext(
        'Do you want to export so many results? This might take a while.',
      ),
      ok: { label: $gettext('Export'), flat: true, color: 'primary' },
      cancel: { label: $gettext('Cancel'), flat: true, color: 'negative' },
      persistent: true,
    }).onOk(() => emit('exportAll'))
  } else {
    emit('exportAll')
  }
}
</script>

<style scoped>
.header-actions {
  margin-left: auto;
}
</style>
