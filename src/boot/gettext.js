import { boot } from 'quasar/wrappers'
import { Cookies, LocalStorage } from 'quasar'
import { createGettext } from 'vue3-gettext'

const LOCALE_LOADERS = Object.freeze({
  ca_ES: () => import('../i18n/locales/ca_ES.json'),
  es_ES: () => import('../i18n/locales/es_ES.json'),
  eu_ES: () => import('../i18n/locales/eu_ES.json'),
  fr_FR: () => import('../i18n/locales/fr_FR.json'),
  gl_ES: () => import('../i18n/locales/gl_ES.json'),
})

const DEFAULT_LANGUAGE = 'es_ES'
const MUTED_LANGUAGES = ['en_US']

const AVAILABLE_LANGUAGES = {
  en_US: 'American English',
  ca_ES: 'Català',
  es_ES: 'Español',
  eu_ES: 'Euskara',
  fr_FR: 'Français',
  gl_ES: 'Galego',
}

const gettext = createGettext({
  availableLanguages: AVAILABLE_LANGUAGES,
  translations: {},
  defaultLanguage: DEFAULT_LANGUAGE,
  mutedLanguages: MUTED_LANGUAGES,
  setGlobalProperties: true,
})

const loadedLocales = new Set(MUTED_LANGUAGES)

const loadLanguage = async (lang) => {
  if (!lang || loadedLocales.has(lang)) return
  if (!Object.prototype.hasOwnProperty.call(LOCALE_LOADERS, lang)) return

  const mod = await LOCALE_LOADERS[lang]()
  const raw = mod.default || mod
  const messages = raw[lang] ?? raw

  gettext.translations = {
    ...gettext.translations,
    [lang]: messages,
  }
  loadedLocales.add(lang)
}

const setLanguage = async (lang) => {
  const target =
    lang && Object.prototype.hasOwnProperty.call(AVAILABLE_LANGUAGES, lang)
      ? lang
      : DEFAULT_LANGUAGE

  await loadLanguage(target)
  gettext.current = target
}

export default boot(async ({ app, store }) => {
  const storedLanguage =
    LocalStorage.getItem('language') || Cookies.get('language')
  const initialLanguage =
    storedLanguage &&
    Object.prototype.hasOwnProperty.call(AVAILABLE_LANGUAGES, storedLanguage)
      ? storedLanguage
      : DEFAULT_LANGUAGE

  if (storedLanguage) {
    LocalStorage.set('language', initialLanguage)
  }

  await setLanguage(initialLanguage)

  app.config.globalProperties.$gettext = gettext
  app.use(gettext)
  store.$gettext = gettext
})

export { gettext, loadLanguage, setLanguage }
