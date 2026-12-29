import fs from 'fs'
import path from 'path'
import zlib from 'zlib'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distSpaDir = path.resolve(__dirname, '../dist/spa')
const JS_DIR = fs.existsSync(path.join(distSpaDir, 'assets'))
  ? path.join(distSpaDir, 'assets')
  : path.join(distSpaDir, 'js')

const APP_LIMIT = 1000 * 1024 // 1000 KB raw
const SINGLE_LIMIT = 1500 * 1024 // 1500 KB raw
const TOTAL_GZIP_LIMIT = 2000 * 1024 // 2000 KB total gzipped JS

const formatKb = (bytes) => `${(bytes / 1024).toFixed(2)} KB`

console.log('Checking JS bundle sizes against budgets...')
console.log(`Directory: ${JS_DIR}`)

if (!fs.existsSync(JS_DIR)) {
  console.error(`Error: Build directory not found: ${JS_DIR}`)
  process.exit(1)
}

const files = fs.readdirSync(JS_DIR)
let failed = false
let totalRaw = 0
let totalGzip = 0
let totalBrotli = 0

for (const file of files) {
  if (!file.endsWith('.js')) continue

  const filePath = path.join(JS_DIR, file)
  const content = fs.readFileSync(filePath)
  const size = content.length
  const gzipSize = zlib.gzipSync(content, { level: 9 }).length
  const brotliSize = zlib.brotliCompressSync(content, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 5,
    },
  }).length

  totalRaw += size
  totalGzip += gzipSize
  totalBrotli += brotliSize

  const metrics = `raw ${formatKb(size)} | gzip ${formatKb(gzipSize)} | br ${formatKb(brotliSize)}`

  if (
    file.startsWith('app.') ||
    file.startsWith('index-') ||
    file.startsWith('index.')
  ) {
    console.log(`- ${file}: ${metrics} (Limit: ${APP_LIMIT / 1024} KB raw)`)
    if (size > APP_LIMIT) {
      console.error(
        `  ❌ ERROR: app bundle exceeds limit of ${APP_LIMIT / 1024} KB!`,
      )
      failed = true
    } else {
      console.log('  ✅ OK')
    }
  } else if (size > SINGLE_LIMIT) {
    console.error(
      `- ❌ ERROR: ${file} (${metrics}) exceeds the single file limit of ${SINGLE_LIMIT / 1024} KB!`,
    )
    failed = true
  } else if (size > 100 * 1024) {
    console.log(
      `- ${file}: ${metrics} (Limit: ${SINGLE_LIMIT / 1024} KB raw) - ✅ OK`,
    )
  }
}

console.log(
  `\nTotal JS: raw ${formatKb(totalRaw)} | gzip ${formatKb(totalGzip)} | br ${formatKb(totalBrotli)} (Limit: ${TOTAL_GZIP_LIMIT / 1024} KB gzip)`,
)

if (totalGzip > TOTAL_GZIP_LIMIT) {
  console.error(
    `❌ ERROR: total gzipped JS exceeds limit of ${TOTAL_GZIP_LIMIT / 1024} KB!`,
  )
  failed = true
}

if (failed) {
  console.error('\n❌ Bundle size check failed! Budget limits exceeded.')
  process.exit(1)
} else {
  console.log('\n✅ Bundle size check passed successfully.')
}
