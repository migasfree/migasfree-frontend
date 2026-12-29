import { LocalStorage, Notify } from 'quasar'
import { boot } from 'quasar/wrappers'
import axios from 'axios'
import { stringify } from 'qs'

import { gettext } from 'boot/gettext'
import { useAuthStore } from 'stores/auth'
import { MIGASFREE_SERVER } from '../config/app.conf.js'

const isPublicApiUrl = (url, baseURL) => {
  if (!url || typeof url !== 'string') return false
  try {
    const base = baseURL || window.location.origin
    const { pathname } = new URL(url, base)
    return pathname.startsWith('/api/v1/public/')
  } catch {
    return false
  }
}

const isFilterPostUrl = (url, baseURL) => {
  if (!url || typeof url !== 'string') return false
  try {
    const base = baseURL || window.location.origin
    const { pathname } = new URL(url, base)
    return pathname.endsWith('/filter/')
  } catch {
    return false
  }
}

const isSafeReadRequest = (config) => {
  const method = (config.method || 'get').toLowerCase()
  const isFilterPost =
    method === 'post' &&
    isFilterPostUrl(config.url, config.baseURL || api.defaults.baseURL)
  return ['get', 'head', 'options'].includes(method) || isFilterPost
}

const QS_OPTIONS = { arrayFormat: 'comma' }

const serializeParams = (params) => stringify(params, QS_OPTIONS)

const api = axios.create({
  timeout: 30000,
  paramsSerializer: {
    serialize: serializeParams,
  },
  baseURL: MIGASFREE_SERVER,
})

const getAcceptLanguage = (lang) => {
  const [language, country] = lang.split('_')
  return `${language}-${country}, ${language};q=0.9`
}

const MAX_RETRIES = 3
const RETRY_DELAY_BASE = 1000

const isRetryableError = (error) => {
  if (
    axios.isCancel(error) ||
    error.code === 'ERR_CANCELED' ||
    error.name === 'CanceledError' ||
    error.message === 'canceled'
  ) {
    return false
  }

  const config = error.config
  if (!config) return false

  // Only retry idempotent methods or read-only filter endpoints
  if (!isSafeReadRequest(config)) {
    return false
  }

  // Do not retry 4xx client errors (400, 401, 403, 404, etc.)
  if (error.response && error.response.status < 500) {
    return false
  }

  // Retry on network errors (no response, connection dropped) or 5xx server errors
  return !error.response || error.response.status >= 500
}

const retryRequest = async (error) => {
  const config = error.config
  config.__retryCount = config.__retryCount || 0

  if (config.__retryCount >= MAX_RETRIES) {
    return Promise.reject(error)
  }

  config.__retryCount += 1
  const delay = RETRY_DELAY_BASE * Math.pow(2, config.__retryCount - 1)

  if (process.env.NODE_ENV === 'development') {
    console.debug(
      `[ RETRY ${config.__retryCount}/${MAX_RETRIES} in ${delay}ms ]`,
      config.url,
    )
  }

  await new Promise((resolve) => setTimeout(resolve, delay))
  if (config.signal?.aborted) {
    return Promise.reject(error)
  }
  return api(config)
}

export default boot(({ app, router, store }) => {
  let abortController = null
  let isHandling401 = false

  router.beforeEach(() => {
    // Cancel ongoing safe read requests on navigation without aborting mutations
    if (abortController) {
      abortController.abort()
    }
    abortController = new AbortController()
  })

  api.interceptors.request.use(
    (config) => {
      try {
        if (
          abortController &&
          !config.signal &&
          isSafeReadRequest(config) &&
          !config.url?.includes('/rest-auth/')
        ) {
          config.signal = abortController.signal
        }

        const authToken = LocalStorage.getItem('auth.token')

        const isPublic = isPublicApiUrl(
          config.url,
          config.baseURL || api.defaults.baseURL,
        )

        if (
          authToken &&
          typeof authToken === 'string' &&
          authToken.trim() !== '' &&
          !isPublic
        ) {
          config.headers.Authorization = `Token ${authToken}`
        }

        if (isPublic) config.withCredentials = false

        // Safe language detection
        const currentLang =
          app.config.globalProperties.$language?.current ||
          LocalStorage.getItem('language') ||
          'en_US'

        config.headers['Accept-Language'] = getAcceptLanguage(currentLang)

        if (process.env.NODE_ENV === 'development') {
          console.debug('[ REQUEST ]', config.url, config.params)
        }
      } catch (error) {
        console.error('Error in axios request interceptor:', error)
      }

      return config
    },

    (error) => {
      return Promise.reject(error)
    },
  )

  api.interceptors.response.use(
    (response) => {
      if (process.env.NODE_ENV === 'development') {
        console.debug('[ RESPONSE ]', response.config.url, response)
      }
      return response
    },

    async (error) => {
      if (
        axios.isCancel(error) ||
        error.code === 'ERR_CANCELED' ||
        error.name === 'CanceledError' ||
        error.message === 'canceled'
      ) {
        if (process.env.NODE_ENV === 'development') {
          console.debug('Cancelled request:', error.message)
        }
        return Promise.reject(error)
      }

      // Retry transient errors before displaying notifications
      if (isRetryableError(error)) {
        const config = error.config || {}
        const retryCount = config.__retryCount || 0
        if (retryCount < MAX_RETRIES) {
          return retryRequest(error)
        }
      }

      // Suppress UI notifications for silent requests
      if (error.config?.silent) {
        return Promise.reject(error)
      }

      if ('response' in error && 'status' in error.response) {
        switch (error.response.status) {
          case 400:
            if (process.env.NODE_ENV === 'development') {
              console.error(error.response.status, error.message)
            }
            break

          // authentication error, logout the user (deduplicated for concurrent 401s)
          case 401:
            if (!isHandling401) {
              isHandling401 = true
              Notify.create({
                type: 'warning',
                message: gettext.$gettext('Session Expired'),
                caption: gettext.$gettext('Please login again'),
              })
              useAuthStore(store).reset()

              Promise.resolve(router.push({ name: 'login' })).finally(() => {
                isHandling401 = false
              })
            }
            break

          case 404: {
            const reqUrl = error.config?.url || ''
            if (process.env.NODE_ENV === 'development') {
              console.warn(
                `[ 404 ] Not Found: ${error.config?.baseURL || ''}${reqUrl}`,
              )
            }
            // Skip global redirection for secondary actions (logs, status, relations)
            if (
              !reqUrl.includes('/status/') &&
              !reqUrl.includes('/logs/') &&
              !reqUrl.includes('/relations/')
            ) {
              router.push({ name: 'not-found' })
            }
            break
          }

          case 500:
            Notify.create({
              type: 'negative',
              message: gettext.$gettext('Internal Server Error'),
              caption: gettext.$gettext('Please try again later'),
            })
            break

          default: {
            const status = error.response.status
            const data = error.response.data
            let caption =
              error.message || gettext.$gettext('An unexpected error occurred')

            // If the response is HTML, we avoid showing the raw content
            const isHtml =
              typeof data === 'string' &&
              /<\s*(!doctype\s+)?html[\s>]/i.test(data)

            if (isHtml) {
              caption = gettext.$gettext(
                'The server returned an HTML error page.',
              )
            } else if (data && typeof data === 'object') {
              // Extract detail or first error message if it's a JSON response (DRF style)
              caption = data.detail || data.error || data.message || caption
            }

            console.error(`Unexpected error: ${status}`, error.message)
            if (data && process.env.NODE_ENV === 'development') {
              console.error('Server response:', data)
            }

            Notify.create({
              type: 'negative',
              message: `${gettext.$gettext('Error')} ${status}`,
              caption: typeof caption === 'string' ? caption : String(caption),
            })
          }
        }
      } else if (error.request) {
        // The request was made but no response was received (after all retries)
        console.error('Network Error:', error.message)
        Notify.create({
          type: 'negative',
          message: gettext.$gettext('Network Error'),
          caption: gettext.$gettext(
            'Unable to connect to the server. Please check your connection.',
          ),
        })
      }

      return Promise.reject(error)
    },
  )

  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
})

export { api, serializeParams }
