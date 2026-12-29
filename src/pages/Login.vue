<template>
  <q-page class="auth-page flex flex-center" :data-theme="activeTheme">
    <!-- Earthy Background Elements -->
    <div class="decor-background">
      <div class="decor-blob decor-blob-1"></div>
      <div class="decor-blob decor-blob-2"></div>
      <div class="decor-blob decor-blob-3"></div>
    </div>

    <!-- Main Login Card -->
    <q-card class="panel glass-panel shadow-24 animate-in auth-card">
      <q-card-section class="q-px-xl q-py-lg">
        <div class="text-center q-mb-lg">
          <div class="brand-logo-container q-mb-sm">
            <img
              src="../assets/migasfree-logo.svg"
              class="brand-logo"
              alt="migasfree logo"
            />
          </div>
          <div class="brand-slogan q-mb-md">We ❤️ Change</div>

          <h1 class="text-h5 text-weight-regular text-main m-0">
            {{ $gettext('Log in') }} <span class="opacity-50">@</span> migasfree
          </h1>

          <!-- Subtle Organization Badge -->
          <div v-if="organization" class="q-mt-md">
            <div class="badge-info">
              <q-icon
                :name="appIcon('organization')"
                size="18px"
                class="q-mr-xs"
                aria-hidden="true"
              />
              <span>{{ organization }}</span>
            </div>
          </div>
        </div>

        <q-form class="q-gutter-y-lg q-mt-md" @submit.prevent="login">
          <div class="form-field">
            <q-input
              id="username"
              ref="primaryInput"
              v-model="model.username"
              autocomplete="username"
              :label="$gettext('User')"
              :aria-label="$gettext('User')"
              color="primary"
              lazy-rules
              :rules="[(val) => !!val || $gettext('* Required')]"
            >
              <template #prepend>
                <q-icon :name="modelIcon('users')" aria-hidden="true" />
              </template>
            </q-input>
          </div>

          <div class="form-field">
            <q-input
              id="password"
              v-model="model.password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              :label="$gettext('Password')"
              :aria-label="$gettext('Password')"
              color="primary"
              lazy-rules
              :rules="[
                (val) => !!val || $gettext('* Required'),
                (val) =>
                  val.length >= MIN_PASSWORD_LEN ||
                  $gettextInterpolate(
                    $gettext('Please use minimum %{n} characters'),
                    {
                      n: MIN_PASSWORD_LEN,
                    },
                  ),
              ]"
            >
              <template #prepend>
                <q-icon name="mdi-lock-outline" aria-hidden="true" />
              </template>
              <template #append>
                <q-icon
                  :name="appIcon(showPassword ? 'show' : 'hide')"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>
          </div>

          <q-btn
            id="login-btn"
            :label="
              isValid
                ? $gettext('Log In')
                : $gettext('Please enter your credentials')
            "
            :aria-label="
              isValid
                ? $gettext('Log In')
                : $gettext('Please enter your credentials')
            "
            :aria-disabled="!isValid"
            type="submit"
            unelevated
            class="full-width btn-hero q-py-md text-weight-bold"
            :loading="loading"
            :disabled="!isValid"
          >
            <template #loading>
              <q-spinner-dots size="30px" />
            </template>
          </q-btn>
        </q-form>

        <div class="q-mt-lg text-center">
          <div class="row items-center justify-center q-gutter-x-md">
            <!-- Language Selector -->
            <q-btn
              flat
              dense
              no-caps
              color="primary"
              class="opacity-80 q-px-sm"
              :aria-label="$gettext('Change App Language')"
            >
              <div class="row items-center no-wrap">
                <q-icon :name="appIcon('language')" aria-hidden="true" />
                <q-icon name="mdi-chevron-up" size="18px" class="q-ml-xs" />
              </div>
              <q-menu
                anchor="top middle"
                self="bottom middle"
                class="glass-menu"
              >
                <q-list class="menu-list-dense">
                  <q-item
                    v-for="(language, key) in $language.available"
                    :key="key"
                    v-close-popup
                    clickable
                    @click="changeAppLanguage(key)"
                  >
                    <q-item-section
                      :class="{ 'text-weight-bold': key === $language.current }"
                      >{{ language }}</q-item-section
                    >
                    <q-item-section v-if="key === $language.current" side>
                      <q-icon
                        name="mdi-check"
                        color="primary"
                        size="xs"
                        aria-hidden="true"
                      />
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
              <q-tooltip>{{ $gettext('Change App Language') }}</q-tooltip>
            </q-btn>

            <!-- Using the recently refactored ToggleThemeMode component -->
            <ToggleThemeMode dropdown class="opacity-80" />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Footer Credits -->
    <div
      class="absolute-bottom text-center q-pb-md auth-footer row items-center justify-center"
    >
      <q-icon :name="appIcon('copyright')" size="16px" aria-hidden="true" />
      <span class="text-weight-medium q-ml-xs q-mr-sm">
        {{ MIGASFREE_MIN_YEAR }}-{{ new Date().getFullYear() }}
      </span>
      <q-btn
        flat
        dense
        label="migasfree"
        type="a"
        href="https://migasfree.org/"
        no-caps
        size="15px"
        class="auth-footer-link"
      >
        <q-tooltip>{{ $gettext('Website') }}</q-tooltip>
      </q-btn>
    </div>
  </q-page>
</template>

<script setup>
import { LocalStorage } from 'quasar'
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useGettext } from 'vue3-gettext'
import { useMeta, useQuasar } from 'quasar'

import { useAuthStore } from 'stores/auth'
import { gettext, setLanguage } from 'boot/gettext'
import { MIN_PASSWORD_LEN, MIGASFREE_MIN_YEAR } from 'config/app.conf'

import ToggleThemeMode from 'components/ui/ToggleThemeMode.vue'
import { appIcon, modelIcon } from 'composables/element'
import useAutoFocus from 'composables/autoFocus'

const $q = useQuasar()
const { $gettext } = useGettext()
const { inputRef: primaryInput } = useAutoFocus()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

useMeta({ title: $gettext('Log In') })

const loading = ref(false)
const showPassword = ref(false)
const model = reactive({ username: '', password: '' })
const theme = ref(localStorage.getItem('theme') || 'system')
const isSystemDark = ref(false)

if (typeof window !== 'undefined') {
  isSystemDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
}

const activeTheme = computed(() => {
  if (theme.value === 'system') {
    return isSystemDark.value ? 'dark' : 'light'
  }
  return theme.value
})

watch(
  activeTheme,
  (newVal) => {
    $q.dark.set(newVal === 'dark')
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', newVal)
      document.body.setAttribute('data-theme', newVal)
    }
  },
  { immediate: true },
)

const { server } = storeToRefs(authStore)

const isValid = computed(() => {
  return (
    model.username.trim() !== '' && model.password.length >= MIN_PASSWORD_LEN
  )
})

const organization = computed(() => {
  return server.value?.organization || ''
})

const login = async () => {
  loading.value = true
  authStore.reset()
  await authStore
    .login(model)
    .then(() => {
      if (!authStore.loggedIn || !authStore.token) return
      const nextUrl = route.query.nextUrl
      if (
        typeof nextUrl === 'string' &&
        nextUrl.startsWith('/') &&
        !nextUrl.startsWith('//') &&
        nextUrl !== '/login'
      ) {
        router.push(nextUrl)
      } else {
        router.push({ name: 'home' })
      }
    })
    .catch(() => {
      // authStore.login already notified the user
    })
    .finally(() => (loading.value = false))
}

const changeAppLanguage = async (key) => {
  if (gettext.current !== key) {
    await setLanguage(key)
    LocalStorage.set('language', key)
  }
}

const handleThemeChanged = (e) => {
  theme.value = e.detail
}

let mediaQueryList = null
const handleMediaQueryChange = (e) => {
  isSystemDark.value = e.matches
}

onMounted(async () => {
  await authStore.getServerInfo()

  if (typeof window !== 'undefined') {
    mediaQueryList = window.matchMedia('(prefers-color-scheme: dark)')
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener('change', handleMediaQueryChange)
    } else {
      mediaQueryList.addListener(handleMediaQueryChange)
    }
  }

  // To keep background synced if theme changes from ToggleThemeMode
  window.addEventListener('theme-changed', handleThemeChanged)
})

onBeforeUnmount(() => {
  if (mediaQueryList) {
    if (mediaQueryList.removeEventListener) {
      mediaQueryList.removeEventListener('change', handleMediaQueryChange)
    } else {
      mediaQueryList.removeListener(handleMediaQueryChange)
    }
  }
  window.removeEventListener('theme-changed', handleThemeChanged)
})
</script>

<style scoped>
.auth-page {
  background: var(--bg-body);
  position: relative;
  overflow: hidden;
  height: 100vh;
  width: 100%;
}

.auth-card {
  max-width: 440px;
  width: 100%;
  z-index: 1;
}

.brand-slogan {
  font-size: 0.95rem;
  color: var(--neutral-600);
  letter-spacing: 0.5px;
  font-weight: 500;
  text-transform: uppercase;
}

.badge-info {
  display: inline-flex;
  align-items: center;
  padding: 6px 16px;
  background: var(--neutral-100);
  color: var(--neutral-700);
  border-radius: 100px;
  font-size: 0.9rem;
  font-weight: 600;
}

/* Background Decorations */
.decor-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
}

.decor-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.2;
  animation: float 25s infinite alternate;
}

.decor-blob-1 {
  width: 600px;
  height: 600px;
  background: var(--brand-primary);
  top: -150px;
  left: -150px;
}

.decor-blob-2 {
  width: 500px;
  height: 500px;
  background: var(--brand-tertiary);
  bottom: -100px;
  right: -100px;
  animation-delay: -7s;
}

.decor-blob-3 {
  width: 400px;
  height: 400px;
  background: var(--brand-secondary);
  top: 30%;
  left: 20%;
  animation-delay: -12s;
}

@keyframes float {
  0% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(60px, 40px) scale(1.1);
  }
  100% {
    transform: translate(-30px, 80px) scale(0.95);
  }
}

.brand-logo {
  height: 92px;
  width: auto;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1));
}

.animate-in {
  animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(48px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.btn-hero {
  background: var(--brand-primary) !important;
  color: var(--brand-on-primary) !important;
  font-size: 1.05rem;
  transition: all 0.3s ease;
}

.btn-hero:hover {
  filter: brightness(1.1);
}

.auth-footer {
  color: var(--text-main);
  opacity: 0.8;
  font-size: 0.9rem;
  z-index: 1;
}

.auth-footer-link {
  padding: 0 4px;
}

.menu-list-dense {
  padding: 0;
  min-width: 140px;
}

/* =======================================
   DARK MODE OVERRIDES
   ======================================= */

/* Text & Headings */
:global(.body--dark) .brand-slogan {
  color: var(--brand-secondary);
}

/* Input Backgrounds (Supplying the missing rule from frontend) */
:global(.body--dark) :deep(.q-field--filled .q-field__control) {
  background: rgba(255, 255, 255, 0.05) !important;
}
:global(.body--dark) :deep(.q-field__native),
:global(.body--dark) :deep(.q-field__input) {
  color: #fefce8 !important;
}

/* Button */
:global(.body--dark) .btn-hero {
  background: var(--brand-tertiary) !important;
  color: #000 !important;
}
</style>
