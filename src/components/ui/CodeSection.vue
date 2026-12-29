<template>
  <q-card-section>
    <div class="text-h5 q-mt-sm q-mb-xs">{{ $gettext('Code') }}</div>

    <div class="row q-col-gutter-lg q-pt-md">
      <div class="col-12 col-md-4">
        <q-select
          :model-value="language"
          :label="$gettext('Language')"
          :options="languages"
          option-value="id"
          option-label="name"
          lazy-rules
          :rules="[(val) => !!val || $gettext('* Required')]"
          @update:model-value="$emit('update:language', $event)"
        />
      </div>
    </div>

    <div class="row q-col-gutter-lg q-pt-sm">
      <div class="col-12 q-mb-xl">
        <CodeEditor
          :model-value="code"
          :language="highlightLang"
          @update:model-value="$emit('update:code', $event)"
        />

        <div class="text-caption opacity-80 q-mt-sm flex column gap-sm">
          <p class="q-ma-none">
            {{
              $gettext(
                'This code will execute in the client computer, and it must put in the standard output the value of the attribute correspondent to this property.',
              )
            }}
          </p>
          <p class="q-ma-none">
            {{
              $gettext(
                "The format of this value is 'name~description', where 'description' is optional.",
              )
            }}
          </p>
          <p class="q-ma-none">
            <strong class="text-weight-bold">{{
              $gettext('Example of code:')
            }}</strong>
          </p>
          <div
            class="code-example q-ma-none q-pa-sm rounded-borders text-body2 font-monospace"
          >
            <div class="opacity-60">
              {{
                $gettext(
                  '# Create an attribute with the name of computer from bash',
                )
              }}
            </div>
            <div>echo $HOSTNAME</div>
          </div>
        </div>
      </div>
    </div>
  </q-card-section>
</template>

<script setup>
import CodeEditor from 'components/ui/CodeEditor'

defineOptions({ name: 'CodeSection' })

defineProps({
  language: {
    type: [Object, Number, String],
    default: undefined,
  },
  languages: {
    type: Array,
    default: () => [],
  },
  code: {
    type: String,
    default: '',
  },
  highlightLang: {
    type: String,
    default: 'python',
  },
})

defineEmits(['update:language', 'update:code'])
</script>
