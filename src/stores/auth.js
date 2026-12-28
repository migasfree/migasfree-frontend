import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { LocalStorage } from 'quasar'

import { api } from 'boot/axios'
import { gettext } from 'boot/gettext'
import { useUiStore } from './ui.js'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(LocalStorage.getItem('auth.token') || '')
  const loggedIn = ref(LocalStorage.getItem('auth.loggedIn') || false)
  const user = ref(LocalStorage.getItem('auth.user') || {})
  const server = ref(LocalStorage.getItem('auth.server') || {})
  const domains = ref(
    LocalStorage.getItem('auth.domains') || [
      {
        id: 0,
        name: gettext.$gettext('All').toUpperCase(),
      },
    ],
  )
  const scopes = ref(
    LocalStorage.getItem('auth.scopes') || [
      {
        id: 0,
        name: gettext.$gettext('All').toLowerCase(),
      },
    ],
  )

  const filteredScopes = computed(() => {
    if ('domain_preference' in user.value && user.value.domain_preference) {
      return scopes.value.filter(
        (el) =>
          (el.domain && el.domain.id === user.value.domain_preference.id) ||
          el.id === 0,
      )
    }

    return scopes.value
  })

  const login = async (payload) => {
    const uiStore = useUiStore()

    try {
      const { data } = await api.post('/rest-auth/login/', payload)

      setToken(data.key)
      if (token.value) {
        setLoggedIn(true)
        await getUser()
        await Promise.all([getServerInfo(), loadDomains(), loadScopes()])
      }
    } catch (error) {
      uiStore.notifyError(error)
      throw error
    }
  }

  const getUser = async () => {
    const uiStore = useUiStore()

    try {
      const { data } = await api.get('/rest-auth/user/')
      if (!data.is_staff) {
        reset()
        throw new Error(gettext.$gettext('Invalid credentials'))
      }
      setUser(data)
    } catch (error) {
      uiStore.notifyError(error)
      throw error
    }
  }

  const getServerInfo = async () => {
    const uiStore = useUiStore()

    try {
      const { data } = await api.get('/api/v1/public/server/info/')
      setServerInfo(data)
    } catch (error) {
      uiStore.notifyError(error)
    }
  }

  const logout = async () => {
    const uiStore = useUiStore()

    try {
      await api.post('/rest-auth/logout/')
    } catch (error) {
      uiStore.notifyError(error)
    } finally {
      reset()
      resetServerInfo()
    }
  }

  const reset = () => {
    setToken('')
    setLoggedIn(false)
    resetUser()
    resetDomains()
    resetScopes()
  }

  const sortByName = (a, b) => {
    return a.id && b.id && a.name > b.name
      ? 1
      : a.id && b.id && b.name > a.name
        ? -1
        : 0
  }

  const addDomain = (payload) => {
    if (!domains.value.find((el) => el.name === payload.name)) {
      deleteDomain(payload.id)
      domains.value.push(payload)
      domains.value.sort(sortByName)
      LocalStorage.set('auth.domains', domains.value)
    }
  }

  const loadDomains = async () => {
    const uiStore = useUiStore()

    try {
      const response = await api.get('/api/v1/token/domains/')
      const results = response?.data?.results ?? []

      for (const item of results) {
        addDomain({ id: item.id, name: item.name })
      }
    } catch (error) {
      uiStore.notifyError(error)
    }
  }

  const addScope = (payload) => {
    if (!scopes.value.find((el) => el.name === payload.name)) {
      deleteScope(payload.id)
      scopes.value.push(payload)
      scopes.value.sort(sortByName)
      LocalStorage.set('auth.scopes', scopes.value)
    }
  }

  const loadScopes = async () => {
    const uiStore = useUiStore()

    try {
      const response = await api.get('/api/v1/token/scopes/', {
        params: { user__id: user.value.id },
      })
      const results = response?.data?.results ?? []

      for (const item of results) {
        addScope({
          id: item.id,
          name: item.name,
          domain: item.domain,
        })
      }
    } catch (error) {
      uiStore.notifyError(error)
    }
  }

  const setLoggedIn = (value) => {
    loggedIn.value = value
    LocalStorage.set('auth.loggedIn', loggedIn.value)
  }

  const setUser = (value) => {
    user.value = value
    LocalStorage.set('auth.user', user.value)
  }

  const setServerInfo = (value) => {
    server.value = value
    LocalStorage.set('auth.server', server.value)
  }

  const setToken = (value) => {
    token.value = value
    LocalStorage.set('auth.token', token.value)
  }

  const resetUser = () => {
    user.value = {}
    LocalStorage.set('auth.user', user.value)
  }

  const resetServerInfo = () => {
    server.value = {}
    LocalStorage.set('auth.server', server.value)
  }

  const deleteDomain = (id) => {
    const removeIndex = domains.value.map((item) => item.id).indexOf(id)
    if (removeIndex >= 0) domains.value.splice(removeIndex, 1)
  }

  const resetDomains = () => {
    domains.value = [
      {
        id: 0,
        name: gettext.$gettext('All').toUpperCase(),
      },
    ]
    LocalStorage.set('auth.domains', domains.value)
  }

  const deleteScope = (id) => {
    const removeIndex = scopes.value.map((item) => item.id).indexOf(id)
    if (removeIndex >= 0) scopes.value.splice(removeIndex, 1)
  }

  const resetScopes = () => {
    scopes.value = [
      {
        id: 0,
        name: gettext.$gettext('All').toLowerCase(),
      },
    ]
    LocalStorage.set('auth.scopes', scopes.value)
  }

  return {
    token,
    loggedIn,
    user,
    server,
    domains,
    scopes,
    filteredScopes,
    getServerInfo,
    login,
    logout,
    reset,
    addDomain,
    addScope,
    loadScopes,
    setUser,
    deleteDomain,
    deleteScope,
  }
})
