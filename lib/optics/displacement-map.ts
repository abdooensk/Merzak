/**
 * Mathematical displacement-map generator for curved liquid optical surfaces.
 *
 * Encodes a 2D lens refraction vector field into RGB channels (sRGB, neutral = 128):
 *   R = 128 + dx * 127  (horizontal displacement)
 *   G = 128 + dy * 127  (vertical displacement)
 *   B = 128             (neutral)
 *
 * Pixels near the rounded perimeter refract inward/outward using a smooth convex
 * Snell-inspired meniscus curve, visibly bending, magnifying, and compressing
 * background lines while leaving the central optical aperture crisp and clear.
 */

export interface NormalSample {
  /** Horizontal displacement vector in [-1, 1] */
  dx: number
  /** Vertical displacement vector in [-1, 1] */
  dy: number
  /** Refraction magnitude in [0, 1] (0 at flat optical center, 1 at rim peak) */
  magnitude: number
}

/**
 * Pure signed-distance-field normal sampler for a rounded rectangle.
 * Coordinates `px, py` are in `[0, width] x [0, height]`.
 */
export function sampleRoundedRectNormal(
  px: number,
  py: number,
  width: number,
  height: number,
  radius: number,
  curvature: number
): NormalSample {
  const halfW = Math.max(1, width * 0.5)
  const halfH = Math.max(1, height * 0.5)
  const r = Math.min(Math.max(2, radius), halfW, halfH)

  // Signed vector from center
  const cx = px - halfW
  const cy = py - halfH

  // Distance to inner box representing the centers of corner arcs
  const ix = Math.abs(cx) - (halfW - r)
  const iy = Math.abs(cy) - (halfH - r)

  const ox = Math.max(ix, 0)
  const oy = Math.max(iy, 0)
  const outsideDist = Math.hypot(ox, oy)
  const insideMax = Math.min(Math.max(ix, iy), 0)
  const sdf = outsideDist + insideMax - r // negative inside rounded rect

  // Distance inward from boundary edge in pixels
  const distFromEdge = Math.max(0, -sdf)

  // Bezel band width controlled by curvature and element thickness
  const minHalf = Math.min(halfW, halfH)
  const bezelWidth = Math.max(6, minHalf * (0.28 + Math.min(1, Math.max(0.15, curvature)) * 0.68))

  if (distFromEdge >= bezelWidth) {
    return {dx: 0, dy: 0, magnitude: 0}
  }

  // Normalized progress from rim (0) to flat inner aperture (1)
  const t = distFromEdge / bezelWidth

  // Convex meniscus derivative curve: pronounced optical bend right at the rim,
  // smoothly tapering into a crystal-clear central aperture
  const rimProfile = Math.pow(1 - t, 1.45) * (0.42 + 0.58 * Math.cos(t * Math.PI * 0.5))
  const swell = Math.sin(t * Math.PI) * 0.24 * (1 - t * 0.6)
  const magnitude = Math.min(1, Math.max(0, rimProfile + swell))

  // Compute outward unit normal of rounded rectangle SDF
  let nx = 0
  let ny = 0

  if (outsideDist > 0.0001) {
    nx = (ox / outsideDist) * (cx >= 0 ? 1 : -1)
    ny = (oy / outsideDist) * (cy >= 0 ? 1 : -1)
  } else if (ix > iy) {
    nx = cx >= 0 ? 1 : -1
    ny = 0
  } else {
    nx = 0
    ny = cy >= 0 ? 1 : -1
  }

  // Smooth corner blending inside straight edge overlap
  if (Math.abs(ix - iy) < 4 && ix <= 0 && iy <= 0) {
    const cornerBlend = 0.5
    const sx = cx >= 0 ? 1 : -1
    const sy = cy >= 0 ? 1 : -1
    const bx = nx * (1 - cornerBlend) + sx * 0.7071 * cornerBlend
    const by = ny * (1 - cornerBlend) + sy * 0.7071 * cornerBlend
    const blen = Math.hypot(bx, by) || 1
    nx = bx / blen
    ny = by / blen
  }

  // Negative sign bends rays inward toward the denser liquid glass center (convex lens)
  const dx = Math.max(-1, Math.min(1, -nx * magnitude))
  const dy = Math.max(-1, Math.min(1, -ny * magnitude))

  return {dx, dy, magnitude}
}

const mapCache = new Map<string, string>()

export function generateDisplacementDataUrl(
  width: number,
  height: number,
  radius: number,
  curvature: number
): string {
  if (typeof document === 'undefined') return ''

  // Clamp canvas resolution for crisp gradients + fast generation & low memory
  const w = Math.max(48, Math.min(360, Math.round(width)))
  const h = Math.max(32, Math.min(200, Math.round(height)))
  const aspectScale = w / Math.max(1, width)
  const scaledRadius = Math.max(4, Math.min(Math.min(w, h) * 0.5, radius * aspectScale))
  const key = `${w}x${h}_r${Math.round(scaledRadius)}_c${Math.round(curvature * 100)}`

  const cached = mapCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const imageData = ctx.createImageData(w, h)
  const data = imageData.data

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sample = sampleRoundedRectNormal(x + 0.5, y + 0.5, w, h, scaledRadius, curvature)
      const idx = (y * w + x) * 4
      data[idx] = Math.round(128 + sample.dx * 127)
      data[idx + 1] = Math.round(128 + sample.dy * 127)
      data[idx + 2] = 128
      data[idx + 3] = 255
    }
  }

  ctx.putImageData(imageData, 0, 0)
  const url = canvas.toDataURL('image/png')

  if (mapCache.size > 48) {
    const firstKey = mapCache.keys().next().value
    if (firstKey) mapCache.delete(firstKey)
  }
  mapCache.set(key, url)
  return url
}

let cachedBackdropSupport: boolean | null = null

export function supportsBackdropSvgFilter(): boolean {
  if (typeof window === 'undefined') return false
  if (cachedBackdropSupport !== null) return cachedBackdropSupport

  try {
    const ua = navigator.userAgent || ''
    // Safari and Firefox currently ignore SVG url(#id) inside backdrop-filter
    // even when CSS.supports may behave ambiguously in older builds.
    const isWebKitOnly =
      /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|CriOS/i.test(ua)
    const isFirefox = /Firefox/i.test(ua)
    if (isWebKitOnly || isFirefox) {
      cachedBackdropSupport = false
      return false
    }

    const cssSupported =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('backdrop-filter', 'url(#lg-test)')
    cachedBackdropSupport = cssSupported
  } catch {
    cachedBackdropSupport = false
  }
  return cachedBackdropSupport
}
