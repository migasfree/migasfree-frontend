import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('quasar/wrappers', () => ({
  boot: (fn) => fn,
}))

vi.mock('quasar', () => ({
  Cookies: { get: vi.fn(() => null) },
  LocalStorage: { getItem: vi.fn(() => null), set: vi.fn() },
}))

vi.mock('vue3-gettext', () => ({
  createGettext: (options) => ({
    available: options.availableLanguages,
    muted: options.mutedLanguages,
    translations: options.translations,
    current: options.defaultLanguage,
    $gettext: (msg) => msg,
  }),
}))

import { gettext, loadLanguage, setLanguage } from 'src/boot/gettext'

describe('boot/gettext lazy locale loading', () => {
  beforeEach(() => {
    gettext.translations = {}
    gettext.current = 'es_ES'
  })

  it('loads a supported locale JSON into gettext.translations', async () => {
    await loadLanguage('es_ES')
    expect(gettext.translations.es_ES).toBeDefined()
    expect(Object.keys(gettext.translations.es_ES).length).toBeGreaterThan(100)
  })

  it('skips muted language en_US and unknown keys', async () => {
    await loadLanguage('en_US')
    await loadLanguage('__proto__')
    expect(gettext.translations.en_US).toBeUndefined()
    expect(Object.keys(gettext.translations)).toHaveLength(0)
  })

  it('loads and switches active language via setLanguage', async () => {
    await setLanguage('fr_FR')
    expect(gettext.current).toBe('fr_FR')
    expect(gettext.translations.fr_FR).toBeDefined()
  })

  it('falls back to default es_ES on unknown language', async () => {
    await setLanguage('xx_YY')
    expect(gettext.current).toBe('es_ES')
  })
})
