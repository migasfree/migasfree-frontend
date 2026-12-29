import { ref } from 'vue'
import { defineStore } from 'pinia'
import { scroll, Notify } from 'quasar'

import { appIcon } from 'composables/element'
import { gettext } from 'boot/gettext'
import { MIGASFREE_SERVER } from '../config/app.conf.js'

export const useUiStore = defineStore('ui', () => {
  const isLoading = ref(false)
  const currentPageTable = ref(1)
  const server = ref(MIGASFREE_SERVER)

  const scrollToElement = (element) => {
    if (!element) return
    const target = scroll.getScrollTarget(element)
    const offset = element.offsetTop
    const duration = 1000

    scroll.setVerticalScrollPosition(target, offset, duration)
  }

  const notifyError = (error) => {
    if (
      error?.__CANCEL__ ||
      error?.code === 'ERR_CANCELED' ||
      error?.name === 'CanceledError' ||
      error?.message === 'canceled'
    ) {
      return
    }

    let message = typeof error === 'string' ? error : (error?.message ?? '')

    const status = error?.response?.status
    if (status) {
      switch (status) {
        case 401:
          message = gettext.$gettext('UnAuthorized')
          break
        case 403:
          message = gettext.$gettext('Forbidden')
          break
        case 404:
          message = gettext.$gettext('API Route is Missing or Undefined')
          break
        case 405:
          message = gettext.$gettext('API Route Method Not Allowed')
          break
        case 422:
          message = gettext.$gettext('Validation Error')
          break
        default:
          if (status >= 500) message = gettext.$gettext('Server Error')
      }
    }

    // Attempt to override with response body
    const data = error?.response?.data
    if (data) {
      if (typeof data === 'string') {
        const isHtml = /<\s*(!doctype\s+)?html[\s>]/i.test(data)
        if (!isHtml) {
          message = data
        }
      } else if (typeof data === 'object' && Object.keys(data).length) {
        const firstVal = data[Object.keys(data)[0]]
        message = Array.isArray(firstVal)
          ? firstVal.join(', ')
          : String(firstVal)
      }
    }

    Notify.create({
      color: 'negative',
      position: 'bottom',
      message,
      icon: appIcon('error'),
    })
  }

  const notifySuccess = (message) => {
    Notify.create({
      color: 'positive',
      position: 'bottom',
      message,
      icon: appIcon('yes'),
    })
  }

  const loading = () => {
    isLoading.value = true
  }

  const finished = () => {
    isLoading.value = false
  }

  const setCurrentPageTable = (value) => {
    currentPageTable.value = value
  }

  return {
    isLoading,
    server,
    currentPageTable,
    scrollToElement,
    notifyError,
    notifySuccess,
    loading,
    finished,
    setCurrentPageTable,
  }
})
