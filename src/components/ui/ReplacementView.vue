<template>
  <q-page padding class="replacement-page">
    <Breadcrumbs :items="breadcrumbs" />

    <div class="row items-center q-mb-lg">
      <div class="col">
        <Header
          :title="title"
          :icon="titleIcon"
          :has-export-button="false"
          class="no-margin"
        />
        <p class="text-subtitle2 text-muted q-mt-sm">
          {{ description }}
        </p>
      </div>
    </div>

    <div
      class="replacement-grid row justify-center items-stretch q-col-gutter-xl"
    >
      <!-- Source Panel -->
      <div class="col-12 col-md-5">
        <q-card class="panel full-height replacement-card source-card">
          <q-card-section class="card-header flex items-center">
            <q-icon
              name="mdi-source-repository"
              size="sm"
              color="primary"
              class="q-mr-sm"
            />
            <div class="text-h6">{{ $gettext('Source') }}</div>
          </q-card-section>

          <q-separator />

          <q-card-section class="q-pa-lg">
            <FilteredMultiSelect
              :model-value="source"
              focus
              :multiple="false"
              :label="entityLabel"
              :fetch-options="fetchOptions"
              class="q-mb-md"
              @update:model-value="onSelectSource"
            >
              <template #option="{ scope }">
                <slot name="option" :scope="scope" />
              </template>

              <template #selected-item="{ scope }">
                <slot name="selected-item" :scope="scope" />
              </template>
            </FilteredMultiSelect>

            <div class="replacement-info-wrapper q-mt-md">
              <slot
                name="source-info"
                :element="source"
                :is-loading="loadingSource"
              />
              <div v-if="!source" class="empty-state text-center q-pa-xl">
                <q-icon :name="emptyIcon" size="xl" color="grey-4" />
                <div class="text-muted q-mt-md">
                  {{ emptyLabel }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Action Column -->
      <div class="col-12 col-md-2 flex flex-center">
        <div class="action-column flex flex-center column">
          <div class="arrow-container q-mb-md">
            <q-icon
              name="mdi-swap-horizontal"
              size="3rem"
              class="swap-icon"
              :class="{ 'is-loading': loading }"
            />
          </div>
          <q-btn
            round
            unelevated
            size="22px"
            color="primary"
            class="replace-btn shadow-8"
            :disabled="!isEnabled || loading"
            :aria-label="$gettext('Replace')"
            @click="$emit('replace')"
          >
            <q-icon name="mdi-sync" :class="{ 'rotate-right': loading }" />
          </q-btn>
          <div
            class="text-caption text-bold text-primary q-mt-sm text-uppercase letter-spacing-1"
          >
            {{ loading ? $gettext('Working...') : $gettext('Replace') }}
          </div>
        </div>
      </div>

      <!-- Target Panel -->
      <div class="col-12 col-md-5">
        <q-card class="panel full-height replacement-card target-card">
          <q-card-section class="card-header flex items-center">
            <q-icon
              name="mdi-target"
              size="sm"
              color="primary"
              class="q-mr-sm"
            />
            <div class="text-h6">{{ $gettext('Target') }}</div>
          </q-card-section>

          <q-separator />

          <q-card-section class="q-pa-lg">
            <FilteredMultiSelect
              :model-value="target"
              :multiple="false"
              :label="entityLabel"
              :fetch-options="fetchOptions"
              class="q-mb-md"
              @update:model-value="onSelectTarget"
            >
              <template #option="{ scope }">
                <slot name="option" :scope="scope" />
              </template>

              <template #selected-item="{ scope }">
                <slot name="selected-item" :scope="scope" />
              </template>
            </FilteredMultiSelect>

            <div class="replacement-info-wrapper q-mt-md">
              <slot
                name="target-info"
                :element="target"
                :is-loading="loadingTarget"
              />
              <div v-if="!target" class="empty-state text-center q-pa-xl">
                <q-icon :name="emptyIcon" size="xl" color="grey-4" />
                <div class="text-muted q-mt-md">
                  {{ emptyLabel }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import Breadcrumbs from 'components/ui/Breadcrumbs'
import FilteredMultiSelect from 'components/ui/FilteredMultiSelect'
import Header from 'components/ui/Header'

defineOptions({ name: 'ReplacementView' })

defineProps({
  title: { type: String, required: true },
  titleIcon: { type: String, required: true },
  description: { type: String, required: true },
  breadcrumbs: { type: Array, required: true },
  entityLabel: { type: String, required: true },
  emptyLabel: { type: String, required: true },
  emptyIcon: { type: String, required: true },
  source: { type: Object, default: null },
  target: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  loadingSource: { type: Boolean, default: false },
  loadingTarget: { type: Boolean, default: false },
  isEnabled: { type: Boolean, default: false },
  fetchOptions: { type: Function, required: true },
})

const emit = defineEmits([
  'update:source',
  'update:target',
  'select-source',
  'select-target',
  'replace',
])

const onSelectSource = (value) => {
  emit('update:source', value)
  emit('select-source', value)
}

const onSelectTarget = (value) => {
  emit('update:target', value)
  emit('select-target', value)
}
</script>

<style scoped>
.replacement-page {
  max-width: 1400px;
  margin: 0 auto;
}

.text-muted {
  color: var(--text-muted);
}

.replacement-card {
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  overflow: hidden;
}

.card-header {
  background: rgba(var(--brand-primary-rgb), 0.03);
  padding: 12px 20px;
}

.replacement-info-wrapper {
  min-height: 200px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.02);
  padding: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0.6;
}

.action-column {
  height: 100%;
  min-height: 200px;
}

.swap-icon {
  color: var(--brand-primary);
  opacity: 0.2;
  transition: opacity 0.3s ease;
}

.swap-icon.is-loading {
  opacity: 0.8;
  animation: pulse 1.5s infinite ease-in-out;
}

.replace-btn {
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.replace-btn:hover:not(:disabled) {
  transform: scale(1.1);
}

.rotate-right {
  animation: rotate 1.5s linear infinite;
}

:deep(.selected-chip) {
  background: rgba(var(--brand-primary-rgb), 0.1);
}

.letter-spacing-1 {
  letter-spacing: 1px;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.2;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.5;
  }
  100% {
    transform: scale(1);
    opacity: 0.2;
  }
}

[data-theme='dark'] .replacement-info-wrapper {
  background: rgba(255, 255, 255, 0.03);
}

[data-theme='dark'] .card-header {
  background: rgba(255, 255, 255, 0.05);
}
</style>
