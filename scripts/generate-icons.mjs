/* Generates the PWA / favicon PNG icons for Elimu KE without external tools.
 * Run: node scripts/generate-icons.mjs
 * Outputs: public/icons/icon-192.png, icon-512.png, apple-touch-icon.png (180x180)
 */

import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(here, '../public/icons')
mkdirSync(outDir, { recursive: true })

/* ---------------------------- colour helpers ---------------------------- */

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
]
const mix = (a, b, t) => {
  const k = Math.max(0, Math.min(1, t))
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
}

const C = {
  forest950: hex('#051a0e'),
  forest900: hex('#0a2c19'),
  forest800: hex('#0f3f23'),
  forest700: hex('#14532d'),
  forest600: hex('#1f7345'),
  forest500: hex('#2f8f5b'),
  golden200: hex('#fef08a'),
  golden300: hex('#fde047'),
  golden400: hex('#facc15'),
  golden500: hex('#eab308'),
  golden600: hex('#ca8a04'),
  cream: hex('#fffdf2'),
}

/* ---------------------------- shape helpers ---------------------------- */

function inCircle(x, y, cx, cy, r) {
  const dx = x - cx
  const dy = y - cy
  return dx * dx + dy * dy <= r * r
}

function distToSegment(x, y, x1, y1, x2, y2) {
  const dx = x2 - x1
  const dy = y2 - y1
  const lenSq = dx * dx + dy * dy || 1
  let t = ((x - x1) * dx + (y - y1) * dy) / lenSq
  t = Math.max(0, Math.min(1, t))
  const px = x1 + t * dx
  const py = y1 + t * dy
  return Math.hypot(x - px, y - py)
}

function inPolygon(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    if (intersects) inside = !inside
  }
  return inside
}

/* ---------------------------- icon artwork ---------------------------- */
/* All coordinates are normalised 0..1 across the icon square. */

const BOARD = [
  [0.5, 0.292],
  [0.752, 0.418],
  [0.5, 0.542],
  [0.248, 0.418],
]
const CAP_BODY = [
  [0.36, 0.492],
  [0.64, 0.492],
  [0.618, 0.618],
  [0.5, 0.662],
  [0.382, 0.618],
]

const LAYERS = [
  // Background: deep forest gradient with a soft radial glow
  (x, y) => {
    const base = mix(C.forest900, C.forest600, x * 0.35 + y * 0.65)
    const glowDist = Math.hypot(x - 0.2, y - 0.12)
    const glow = Math.max(0, 1 - glowDist / 0.6) * 0.16
    return [...mix(base, C.golden500, glow), 1]
  },
  // Soft decorative sparkles
  (x, y) => {
    if (inCircle(x, y, 0.17, 0.2, 0.021) || inCircle(x, y, 0.83, 0.81, 0.019) || inCircle(x, y, 0.8, 0.21, 0.012) || inCircle(x, y, 0.21, 0.8, 0.011)) {
      return [...C.cream, 0.9]
    }
    return [0, 0, 0, 0]
  },
  // Drop shadow under the golden badge
  (x, y) => (inCircle(x, y, 0.5, 0.522, 0.345) ? [...C.forest950, 0.35] : [0, 0, 0, 0]),
  // Golden badge
  (x, y) => {
    const d = Math.hypot(x - 0.5, y - 0.5)
    if (d > 0.335) return [0, 0, 0, 0]
    const t = (y - 0.2) / 0.62
    let col = mix(C.golden200, C.golden400, Math.max(0, Math.min(1, t)))
    col = mix(col, C.golden500, Math.max(0, (t - 0.55) / 0.45) * 0.9)
    // darker rim
    if (d > 0.318) col = mix(col, C.golden600, (d - 0.318) / 0.017)
    return [...col, 1]
  },
  // Cap body (below the board)
  (x, y) => (inPolygon(x, y, CAP_BODY) ? [...C.forest700, 1] : [0, 0, 0, 0]),
  // Mortarboard (top diamond)
  (x, y) => (inPolygon(x, y, BOARD) ? [...C.forest900, 1] : [0, 0, 0, 0]),
  // Board highlight along the upper-left edge
  (x, y) => {
    const d = distToSegment(x, y, 0.5, 0.292, 0.248, 0.418)
    if (d < 0.012) return [...C.forest600, 0.95]
    return [0, 0, 0, 0]
  },
  // Tassel cord
  (x, y) => {
    const d = distToSegment(x, y, 0.752, 0.418, 0.78, 0.588)
    if (d < 0.017) return [...C.forest900, 1]
    return [0, 0, 0, 0]
  },
  // Tassel end
  (x, y) => (inCircle(x, y, 0.78, 0.618, 0.034) ? [...C.forest900, 1] : [0, 0, 0, 0]),
]

function shade(x, y) {
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  for (const layer of LAYERS) {
    const [lr, lg, lb, la] = layer(x, y)
    if (la <= 0) continue
    const outA = la + a * (1 - la)
    if (outA <= 0) continue
    r = (lr * la + r * a * (1 - la)) / outA
    g = (lg * la + g * a * (1 - la)) / outA
    b = (lb * la + b * a * (1 - la)) / outA
    a = outA
  }
  return [r, g, b]
}

function renderIcon(size, samples = 3) {
  const rgb = Buffer.alloc(size * size * 3)
  const step = 1 / (size * samples)
  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      let r = 0
      let g = 0
      let b = 0
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const x = (px * samples + sx + 0.5) * step
          const y = (py * samples + sy + 0.5) * step
          const [lr, lg, lb] = shade(x, y)
          r += lr
          g += lg
          b += lb
        }
      }
      const count = samples * samples
      const offset = (py * size + px) * 3
      rgb[offset] = Math.round(r / count)
      rgb[offset + 1] = Math.round(g / count)
      rgb[offset + 2] = Math.round(b / count)
    }
  }
  return rgb
}

/* ---------------------------- PNG encoder ---------------------------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let c = 0xffffffff
  for (let i = 0; i < buffer.length; i += 1) c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuffer = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0)
  return Buffer.concat([length, typeBuffer, data, crc])
}

function encodePng(size, rgb) {
  const stride = size * 3
  const raw = Buffer.alloc((stride + 1) * size)
  for (let y = 0; y < size; y += 1) {
    raw[y * (stride + 1)] = 0 // filter: None
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // colour type: truecolour RGB
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const TARGETS = [
  { file: 'icon-192.png', size: 192, samples: 3 },
  { file: 'icon-512.png', size: 512, samples: 3 },
  { file: 'apple-touch-icon.png', size: 180, samples: 3 },
]

for (const target of TARGETS) {
  const rgb = renderIcon(target.size, target.samples)
  const png = encodePng(target.size, rgb)
  const path = resolve(outDir, target.file)
  writeFileSync(path, png)
  console.log(`generated ${target.file} (${target.size}x${target.size}, ${png.length} bytes)`)
}
