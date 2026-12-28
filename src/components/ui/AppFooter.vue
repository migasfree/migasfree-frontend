<template>
  <q-footer class="site-footer">
    <q-toolbar>
      <q-icon :name="appIcon('copyright')" aria-hidden="true" />
      &nbsp; {{ MIGASFREE_MIN_YEAR }}-{{ new Date().getFullYear() }}
      <q-btn
        stretch
        flat
        label="migasfree"
        type="a"
        href="https://migasfree.org/"
        no-caps
        size="16px"
        ><q-tooltip>{{ $gettext('Website') }}</q-tooltip></q-btn
      >
      <q-btn
        stretch
        flat
        label="GPLv3"
        type="a"
        href="https://www.gnu.org/licenses/gpl-3.0.html"
        no-caps
        size="16px"
        ><q-tooltip>{{ $gettext('License') }}</q-tooltip></q-btn
      >
      <q-btn-dropdown flat stretch :aria-label="$gettext('Source code')">
        <template #label>
          <q-icon :name="appIcon('source-code')" aria-hidden="true" />

          <q-tooltip>
            {{ $gettext('Source code') }}
          </q-tooltip>
        </template>

        <q-list>
          <q-item
            v-close-popup
            clickable
            href="https://github.com/migasfree/migasfree-frontend"
          >
            <q-item-section>
              <q-item-label>{{ $gettext('Frontend') }}</q-item-label>
              <q-item-label caption>{{ appVersion }}</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            v-close-popup
            clickable
            href="https://github.com/migasfree/migasfree-backend"
          >
            <q-item-section>
              <q-item-label>{{ $gettext('Backend') }}</q-item-label>
              <q-item-label caption>{{ serverVersion }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-btn-dropdown>

      <q-space />

      <q-btn
        stretch
        flat
        :icon="appIcon('api')"
        type="a"
        :href="apiLink"
        :aria-label="$gettext('API Rest Info')"
      >
        <q-tooltip>{{ $gettext('API Rest Info') }}</q-tooltip></q-btn
      >

      <q-btn
        stretch
        flat
        :icon="appIcon('doc')"
        type="a"
        href="https://fun-with-migasfree.readthedocs.io/"
        :aria-label="$gettext('migasfree documentation')"
      >
        <q-tooltip anchor="top middle" self="bottom right">{{
          $gettext('migasfree documentation')
        }}</q-tooltip></q-btn
      >
    </q-toolbar>
  </q-footer>
</template>

<script setup>
import { computed } from 'vue'
import { useGettext } from 'vue3-gettext'
import { api } from 'boot/axios'
import { useAuthStore } from 'stores/auth'
import { MIGASFREE_MIN_YEAR } from 'config/app.conf'
import { appIcon } from 'composables/element'
import app from '../../../package.json'

const { $gettext } = useGettext()
const authStore = useAuthStore()
const apiLink = `${api.defaults.baseURL}/docs/`

const serverVersion = computed(() => {
  return authStore.server.version
})

const appVersion = app.version
</script>
