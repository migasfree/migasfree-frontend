/**
 * Abbreviates a number into a human-readable format (e.g., 1000 -> 1K)
 * @param {number} number - The number to abbreviate
 * @param {number} decPlaces - Number of decimal places
 * @param {object} options - Optional symbols (e.g., for Hz)
 * @returns {string|number}
 */
export function abbreviateNumber(number, decPlaces = 0, options = {}) {
  if (number === null || number === undefined) return ''
  const symbols = options.symbols || ['', 'K', 'M', 'G', 'T', 'P', 'E']
  const absNumber = Math.abs(number)
  const tier = absNumber > 0 ? Math.floor(Math.log10(absNumber) / 3) : 0

  if (tier === 0) return number

  const suffix = symbols[tier] || ''
  const scale = Math.pow(10, tier * 3)
  const scaled = number / scale

  return scaled.toFixed(decPlaces).replace(/\.0$/, '') + suffix
}

/**
 * Humanizes large numbers into readable format (e.g., 9360527 -> "9.36M", 15400 -> "15.4k")
 * @param {number} number - The number to humanize
 * @returns {string}
 */
export function humanizeCount(number) {
  if (number === null || number === undefined) return ''
  const num = Number(number)
  if (isNaN(num)) return String(number)

  const absNum = Math.abs(num)
  if (absNum >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '') + 'B'
  }
  if (absNum >= 1_000_000) {
    return (num / 1_000_000).toFixed(2).replace(/\.?0+$/, '') + 'M'
  }
  if (absNum >= 10_000) {
    return (num / 1_000).toFixed(1).replace(/\.?0+$/, '') + 'k'
  }
  return num.toLocaleString()
}

/**
 * Converts a flat array to a tree structure based on parent-child relationships.
 * @param {Array} items - The flat array of objects
 * @param {object} config - Configuration for id and parentId fields
 * @returns {Array} - The tree structure
 */
export function arrayToTree(items, { parentId = 'parent', id = 'id' } = {}) {
  const root = []
  const mapping = Object.create(null)

  items.forEach((item) => {
    mapping[item[id]] = { ...item, children: [] }
  })

  items.forEach((item) => {
    const parent = item[parentId]
    if (
      parent !== null &&
      parent !== undefined &&
      parent !== '' &&
      Object.prototype.hasOwnProperty.call(mapping, parent)
    ) {
      mapping[parent].children.push(mapping[item[id]])
    } else {
      root.push(mapping[item[id]])
    }
  })

  return root
}

/**
 * Simple pluralization / singularization for Migasfree models.
 * Handles common irregular cases and defaults to standard +s.
 */
const MODEL_PLURALS = {
  computer: 'computers',
  sync: 'syncs',
  error: 'errors',
  fault: 'faults',
  migration: 'migrations',
  message: 'messages',
  notification: 'notifications',
  device: 'devices',
  application: 'applications',
  project: 'projects',
  domain: 'domains',
  formula: 'formulas',
  property: 'properties',
  tag: 'tags',
  feature: 'features',
  attribute: 'attributes',
  singularity: 'singularities',
  stamp: 'stamps',
  deployment: 'deployments',
}

const MODEL_SINGULARS = Object.fromEntries(
  Object.entries(MODEL_PLURALS).map(([k, v]) => [v, k]),
)

export const pluralize = {
  plural: (word) => {
    if (!word) return ''
    return Object.prototype.hasOwnProperty.call(MODEL_PLURALS, word)
      ? MODEL_PLURALS[word]
      : word.endsWith('s')
        ? word
        : `${word}s`
  },
  singular: (word) => {
    if (!word) return ''
    return Object.prototype.hasOwnProperty.call(MODEL_SINGULARS, word)
      ? MODEL_SINGULARS[word]
      : word.endsWith('s')
        ? word.slice(0, -1)
        : word
  },
}

/**
 * Validates that a URL uses an allowed scheme (http/https) or a safe relative path.
 * Blocks javascript:, data:, vbscript:, and protocol-relative // URLs.
 * @param {string} url
 * @returns {string|undefined}
 */
export function safeHref(url) {
  if (!url || typeof url !== 'string') return undefined
  const trimmed = url.trim()
  if (trimmed.startsWith('//')) return undefined
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  ) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed
    }
  } catch {
    return undefined
  }
  return undefined
}

/**
 * Checks whether a string looks like an HTML document response (O(1), no regex).
 * @param {unknown} value
 * @returns {boolean}
 */
export function isHtmlString(value) {
  if (typeof value !== 'string') return false
  const head = value.trimStart().slice(0, 64).toLowerCase()
  return (
    head.startsWith('<html') ||
    (head.startsWith('<!doctype') &&
      head.slice(9).trimStart().startsWith('html'))
  )
}
