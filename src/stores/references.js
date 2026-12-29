import { defineStore } from 'pinia'
import { api } from 'boot/axios'

const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

const REFERENCE_ENDPOINTS = Object.freeze({
  projects: '/api/v1/token/projects/',
  domains: '/api/v1/token/domains/',
  schedules: '/api/v1/token/schedules/',
  platforms: '/api/v1/token/platforms/',
})

export const useReferencesStore = defineStore('references', () => {
  const cache = new Map()
  const inFlight = new Map()

  const getList = async (key, { force = false } = {}) => {
    if (!Object.prototype.hasOwnProperty.call(REFERENCE_ENDPOINTS, key)) {
      throw new Error(`Unknown reference list key: ${key}`)
    }
    const endpoint = REFERENCE_ENDPOINTS[key]

    if (!force && cache.has(key)) {
      const entry = cache.get(key)
      if (Date.now() - entry.fetchedAt < CACHE_TTL_MS) {
        return [...entry.items]
      }
    }

    if (!force && inFlight.has(key)) {
      const items = await inFlight.get(key)
      return [...items]
    }

    const request = api
      .get(endpoint)
      .then((response) => {
        const items = response?.data?.results ?? []
        cache.set(key, { items, fetchedAt: Date.now() })
        return items
      })
      .finally(() => {
        inFlight.delete(key)
      })

    inFlight.set(key, request)
    const items = await request
    return [...items]
  }

  const getProjects = (options) => getList('projects', options)
  const getDomains = (options) => getList('domains', options)
  const getSchedules = (options) => getList('schedules', options)
  const getPlatforms = (options) => getList('platforms', options)

  const invalidate = (key) => {
    if (!key) {
      cache.clear()
      inFlight.clear()
      return
    }
    if (Object.prototype.hasOwnProperty.call(REFERENCE_ENDPOINTS, key)) {
      cache.delete(key)
      inFlight.delete(key)
    }
  }

  const clear = () => {
    cache.clear()
    inFlight.clear()
  }

  return {
    getList,
    getProjects,
    getDomains,
    getSchedules,
    getPlatforms,
    invalidate,
    clear,
  }
})
