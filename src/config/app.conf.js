export const MIGASFREE_SERVER =
  process.env.MIGASFREE_SERVER || 'http://localhost'

export const MIN_CHARS_SEARCH = 1
export const MIN_PASSWORD_LEN = 4
export const MIN_PASSWORD_RECOMMENDED_LEN = 8
export const MAX_PREFIX_LEN = 3

export const RESULTS_PER_PAGE = 10
export const MAX_RESULTS_PER_PAGE = 200
export const PER_PAGE_DROPDOWN = [10, 50, 100, 150]

export const EVENTS_HISTORY_HOURS = 72

export const MIGASFREE_MIN_YEAR = 2010

export const MIGASFREE_SECONDS_MESSAGE_ALERT = 1800

// Tableau 10
export const MIGASFREE_CHART_COLORS = [
  '#4E79A7', // blue
  '#F28E2B', // orange
  '#E15759', // red
  '#76B7B2', // teal
  '#59A14F', // green
  '#EDC949', // yellow
  '#AF7AA1', // purple
  '#FF9DA7', // pink
  '#9C755F', // brown
  '#BAB0AC', // light grey
]

export const MIGASFREE_CHART_DARK_COLORS = [
  '#008FFB',
  '#00E396',
  '#FEB019',
  '#FF4560',
  '#775DD0',
  '#4caf50',
  '#f9ce1d',
  '#33b2df',
  '#d4526e',
  '#f9a3a4',
]

// Map configuration (Leaflet/OpenStreetMap)
export const MAP_MIN_ZOOM = 3
export const MAP_MAX_ZOOM = 19
export const MAP_DEFAULT_ZOOM = 12
export const MAP_DETAIL_ZOOM = 16
export const MAP_TILE_URL = 'https://{s}.tile.osm.org/{z}/{x}/{y}.png'
export const MAP_SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
export const MAP_ATTRIBUTION =
  '© <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
export const MAP_ICON_SIZE = [32, 40]
export const MAP_ICON_ANCHOR = [16, 37]
