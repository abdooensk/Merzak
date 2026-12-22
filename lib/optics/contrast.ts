export type AdaptiveTheme = 'light' | 'dark'
export type AdaptiveOverride = 'auto' | 'light' | 'dark'
export type AdaptiveEase =
  | 'power2.out'
  | 'power3.out'
  | 'power1.out'
  | 'expo.out'
  | 'sine.out'

export type DetectionMethod =
  | 'image-canvas'
  | 'section-metadata'
  | 'mixed-blend'
  | 'manual-override'
  | 'auto-disabled'

export interface AdaptiveContrastConfig {
  /** Whether automatic foreground adaptation is active */
  enabled: boolean
  /** Relative luminance cut-off (0.15–0.75). Lower luminance → light foreground. */
  luminanceThreshold: number
  /** Dead zone ± around threshold preventing flicker across mixed surfaces (0.02–0.22) */
  hysteresis: number
  /** Foreground hex used over dark backgrounds (default Porcelain #FCFAF6) */
  lightForeground: string
  /** Foreground hex used over light backgrounds (default Espresso #29231E) */
  darkForeground: string
  /** GSAP foreground transition duration in seconds (0.1–0.9) */
  transitionDuration: number
  /** GSAP easing curve for foreground transitions */
  transitionEase: AdaptiveEase
  /** Target minimum WCAG contrast ratio (3.0–7.0, AA normal text = 4.5) */
  minContrastTarget: number
  /** Base adaptive glass tint opacity (0.04–0.65) */
  adaptiveTint: number
  /** Manual override bypassing automatic detection */
  override: AdaptiveOverride
}

export const ADAPTIVE_EASE_OPTIONS: readonly {value: AdaptiveEase; label: string}[] = [
  {value: 'power2.out', label: 'Smooth Out (power2.out)'},
  {value: 'power3.out', label: 'Refined Decel (power3.out)'},
  {value: 'power1.out', label: 'Gentle Linear (power1.out)'},
  {value: 'expo.out', label: 'Architectural Snap (expo.out)'},
  {value: 'sine.out', label: 'Soft Sine (sine.out)'},
] as const

export const DEFAULT_ADAPTIVE_CONTRAST_CONFIG: AdaptiveContrastConfig = {
  enabled: true,
  luminanceThreshold: 0.42,
  hysteresis: 0.08,
  lightForeground: '#FCFAF6',
  darkForeground: '#29231E',
  transitionDuration: 0.32,
  transitionEase: 'power2.out',
  minContrastTarget: 4.5,
  adaptiveTint: 0.15,
  override: 'auto',
}

export interface RgbColor {
  r: number
  g: number
  b: number
}

export interface ZoneThemes {
  brand: AdaptiveTheme
  nav: AdaptiveTheme
  actions: AdaptiveTheme
}

export interface AdaptiveContrastSnapshot {
  sectionId: string
  sectionLabel: string
  surfaceLuminance: number
  effectiveBgHex: string
  effectiveBgLuminance: number
  activeTheme: AdaptiveTheme
  foregroundHex: string
  contrastRatio: number
  lightContrast: number
  darkContrast: number
  adaptiveTintAlpha: number
  tintRgb: RgbColor
  method: DetectionMethod
  zoneThemes: ZoneThemes
  isMixed: boolean
  meetsTarget: boolean
  meetsWcagAa: boolean
  meetsWcagLarge: boolean
  timestamp: number
}

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export const ESPRESSO_RGB: RgbColor = {r: 41, g: 35, b: 30}
export const PORCELAIN_RGB: RgbColor = {r: 252, g: 250, b: 246}
export const WARM_IVORY_RGB: RgbColor = {r: 246, g: 242, b: 234}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

export function normalizeHex(input: unknown, fallback: string): string {
  if (typeof input !== 'string') return fallback
  const trimmed = input.trim()
  const match = HEX_PATTERN.exec(trimmed)
  if (!match) return fallback
  let hex = match[1].toUpperCase()
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('')
  }
  return `#${hex}`
}

export function parseAdaptiveContrastConfig(
  input: unknown,
  fallback: AdaptiveContrastConfig = DEFAULT_ADAPTIVE_CONTRAST_CONFIG
): AdaptiveContrastConfig {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {...fallback}
  }
  const obj = input as Record<string, unknown>

  const validEases = ADAPTIVE_EASE_OPTIONS.map((o) => o.value)
  const ease =
    typeof obj.transitionEase === 'string' &&
    (validEases as readonly string[]).includes(obj.transitionEase)
      ? (obj.transitionEase as AdaptiveEase)
      : fallback.transitionEase

  const override: AdaptiveOverride =
    obj.override === 'light' || obj.override === 'dark' || obj.override === 'auto'
      ? obj.override
      : fallback.override

  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : fallback.enabled,
    luminanceThreshold: clamp(
      obj.luminanceThreshold,
      fallback.luminanceThreshold,
      0.15,
      0.75
    ),
    hysteresis: clamp(obj.hysteresis, fallback.hysteresis, 0.02, 0.22),
    lightForeground: normalizeHex(obj.lightForeground, fallback.lightForeground),
    darkForeground: normalizeHex(obj.darkForeground, fallback.darkForeground),
    transitionDuration: clamp(
      obj.transitionDuration,
      fallback.transitionDuration,
      0.1,
      0.9
    ),
    transitionEase: ease,
    minContrastTarget: clamp(
      obj.minContrastTarget,
      fallback.minContrastTarget,
      3.0,
      7.0
    ),
    adaptiveTint: clamp(obj.adaptiveTint, fallback.adaptiveTint, 0.04, 0.65),
    override,
  }
}

export function parseHexToRgb(hex: string): RgbColor {
  const normalized = normalizeHex(hex, '#29231E').slice(1)
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  }
}

export function rgbToHex({r, g, b}: RgbColor): string {
  const toHex = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase()
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function srgbChannelToLinear(channel: number): number {
  const c = Math.max(0, Math.min(255, channel)) / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/** WCAG 2.1 relative luminance (0 = black, 1 = white) */
export function computeRelativeLuminance(rgb: RgbColor): number {
  const r = srgbChannelToLinear(rgb.r)
  const g = srgbChannelToLinear(rgb.g)
  const b = srgbChannelToLinear(rgb.b)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.1 contrast ratio between two relative luminances (1.0–21.0) */
export function computeContrastRatio(l1: number, l2: number): number {
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  return (hi + 0.05) / (lo + 0.05)
}

/** Porter-Duff source-over compositing of a translucent glass tint over a surface RGB */
export function compositeRgbaOverRgb(
  overlay: RgbColor,
  alpha: number,
  backdrop: RgbColor
): RgbColor {
  const a = Math.max(0, Math.min(1, alpha))
  return {
    r: overlay.r * a + backdrop.r * (1 - a),
    g: overlay.g * a + backdrop.g * (1 - a),
    b: overlay.b * a + backdrop.b * (1 - a),
  }
}

export function blendRgb(a: RgbColor, b: RgbColor, weightB: number): RgbColor {
  const w = Math.max(0, Math.min(1, weightB))
  return {
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  }
}

/**
 * Hysteresis-guarded foreground theme selector.
 * Returns 'light' (light text on dark surface) or 'dark' (dark text on light surface).
 */
export function pickThemeWithHysteresis(
  luminance: number,
  previousTheme: AdaptiveTheme,
  threshold: number,
  hysteresis: number
): AdaptiveTheme {
  const lowBound = Math.max(0.02, threshold - hysteresis)
  const highBound = Math.min(0.98, threshold + hysteresis)

  if (luminance <= lowBound) return 'light'
  if (luminance >= highBound) return 'dark'
  return previousTheme
}

/**
 * Computes the minimal optical glass tint alpha required to achieve `minContrastTarget`
 * without converting the liquid glass into an opaque solid bar.
 */
export function computeAdaptiveTintAlpha(params: {
  backdropRgb: RgbColor
  theme: AdaptiveTheme
  foregroundRgb: RgbColor
  baseTint: number
  minContrastTarget: number
  maxGlassTint?: number
}): {
  alpha: number
  tintRgb: RgbColor
  effectiveBgRgb: RgbColor
  effectiveBgLuminance: number
  contrastRatio: number
} {
  const tintRgb = params.theme === 'light' ? ESPRESSO_RGB : PORCELAIN_RGB
  const fgLum = computeRelativeLuminance(params.foregroundRgb)
  const maxTint = Math.min(0.68, Math.max(params.baseTint, params.maxGlassTint ?? 0.56))

  let alpha = Math.max(0.04, Math.min(maxTint, params.baseTint))
  let effectiveBgRgb = compositeRgbaOverRgb(tintRgb, alpha, params.backdropRgb)
  let effectiveBgLuminance = computeRelativeLuminance(effectiveBgRgb)
  let contrastRatio = computeContrastRatio(fgLum, effectiveBgLuminance)

  // Step up tint minimally in 0.03 increments only if needed to meet WCAG target
  let guard = 0
  while (contrastRatio < params.minContrastTarget && alpha < maxTint && guard < 20) {
    alpha = Math.min(maxTint, Number((alpha + 0.03).toFixed(3)))
    effectiveBgRgb = compositeRgbaOverRgb(tintRgb, alpha, params.backdropRgb)
    effectiveBgLuminance = computeRelativeLuminance(effectiveBgRgb)
    contrastRatio = computeContrastRatio(fgLum, effectiveBgLuminance)
    guard += 1
  }

  return {
    alpha,
    tintRgb,
    effectiveBgRgb,
    effectiveBgLuminance,
    contrastRatio,
  }
}

export interface ResolveAdaptiveContrastInput {
  sectionId: string
  sectionLabel: string
  backdropRgb: RgbColor
  zoneBackdrops?: {brand: RgbColor; nav: RgbColor; actions: RgbColor}
  previousTheme: AdaptiveTheme
  config: AdaptiveContrastConfig
  method: DetectionMethod
  isMixed?: boolean
}

export function resolveAdaptiveContrast(
  input: ResolveAdaptiveContrastInput
): AdaptiveContrastSnapshot {
  const {config, backdropRgb, previousTheme} = input
  const surfaceLuminance = computeRelativeLuminance(backdropRgb)
  const lightFgRgb = parseHexToRgb(config.lightForeground)
  const darkFgRgb = parseHexToRgb(config.darkForeground)
  const lightFgLum = computeRelativeLuminance(lightFgRgb)
  const darkFgLum = computeRelativeLuminance(darkFgRgb)

  let activeTheme: AdaptiveTheme
  let method: DetectionMethod = input.method

  if (config.override === 'light' || config.override === 'dark') {
    activeTheme = config.override
    method = 'manual-override'
  } else if (!config.enabled) {
    activeTheme = 'dark'
    method = 'auto-disabled'
  } else {
    activeTheme = pickThemeWithHysteresis(
      surfaceLuminance,
      previousTheme,
      config.luminanceThreshold,
      config.hysteresis
    )
  }

  const fgRgb = activeTheme === 'light' ? lightFgRgb : darkFgRgb
  const fgHex = activeTheme === 'light' ? config.lightForeground : config.darkForeground

  const tintResult = computeAdaptiveTintAlpha({
    backdropRgb,
    theme: activeTheme,
    foregroundRgb: fgRgb,
    baseTint: config.adaptiveTint,
    minContrastTarget: config.minContrastTarget,
  })

  const lightContrast = computeContrastRatio(lightFgLum, tintResult.effectiveBgLuminance)
  const darkContrast = computeContrastRatio(darkFgLum, tintResult.effectiveBgLuminance)

  // Compute localized per-zone themes for mixed light/dark boundaries
  const resolveZone = (zoneRgb: RgbColor | undefined): AdaptiveTheme => {
    if (config.override === 'light' || config.override === 'dark') return config.override
    if (!config.enabled || !zoneRgb) return activeTheme
    const zLum = computeRelativeLuminance(zoneRgb)
    return pickThemeWithHysteresis(
      zLum,
      activeTheme,
      config.luminanceThreshold,
      config.hysteresis * 0.75
    )
  }

  const zoneThemes: ZoneThemes = input.zoneBackdrops
    ? {
        brand: resolveZone(input.zoneBackdrops.brand),
        nav: resolveZone(input.zoneBackdrops.nav),
        actions: resolveZone(input.zoneBackdrops.actions),
      }
    : {
        brand: activeTheme,
        nav: activeTheme,
        actions: activeTheme,
      }

  const isMixed =
    Boolean(input.isMixed) ||
    zoneThemes.brand !== zoneThemes.nav ||
    zoneThemes.nav !== zoneThemes.actions

  return {
    sectionId: input.sectionId,
    sectionLabel: input.sectionLabel,
    surfaceLuminance: Number(surfaceLuminance.toFixed(3)),
    effectiveBgHex: rgbToHex(tintResult.effectiveBgRgb),
    effectiveBgLuminance: Number(tintResult.effectiveBgLuminance.toFixed(3)),
    activeTheme,
    foregroundHex: fgHex,
    contrastRatio: Number(tintResult.contrastRatio.toFixed(2)),
    lightContrast: Number(lightContrast.toFixed(2)),
    darkContrast: Number(darkContrast.toFixed(2)),
    adaptiveTintAlpha: Number(tintResult.alpha.toFixed(3)),
    tintRgb: tintResult.tintRgb,
    method,
    zoneThemes,
    isMixed,
    meetsTarget: tintResult.contrastRatio >= config.minContrastTarget,
    meetsWcagAa: tintResult.contrastRatio >= 4.5,
    meetsWcagLarge: tintResult.contrastRatio >= 3.0,
    timestamp: Date.now(),
  }
}

/**
 * Downsampled offscreen canvas cache per image src for cheap, real-time
 * luminance sampling without rasterizing the DOM.
 */
interface CachedImagePixels {
  width: number
  height: number
  data: Uint8ClampedArray
}

const IMAGE_CACHE = new Map<string, CachedImagePixels | 'tainted'>()

function getCachedImagePixels(img: HTMLImageElement): CachedImagePixels | null {
  if (typeof document === 'undefined') return null
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) return null

  const key = img.currentSrc || img.src
  const existing = IMAGE_CACHE.get(key)
  if (existing === 'tainted') return null
  if (existing) return existing

  try {
    const sampleW = 64
    const sampleH = Math.max(24, Math.round((sampleW * img.naturalHeight) / img.naturalWidth))
    const canvas = document.createElement('canvas')
    canvas.width = sampleW
    canvas.height = sampleH
    const ctx = canvas.getContext('2d', {willReadFrequently: true})
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, sampleW, sampleH)
    const imageData = ctx.getImageData(0, 0, sampleW, sampleH)
    const cached: CachedImagePixels = {
      width: sampleW,
      height: sampleH,
      data: imageData.data,
    }
    IMAGE_CACHE.set(key, cached)
    return cached
  } catch {
    IMAGE_CACHE.set(key, 'tainted')
    return null
  }
}

/**
 * Samples the average RGB color of an `<img>` element inside a viewport rectangle
 * (e.g. behind the floating navigation bar or one of its localized zones).
 */
export function sampleImageRegionRgb(
  img: HTMLImageElement,
  sampleRect: {left: number; top: number; right: number; bottom: number}
): RgbColor | null {
  const cached = getCachedImagePixels(img)
  if (!cached) return null

  const imgRect = img.getBoundingClientRect()
  if (imgRect.width <= 0 || imgRect.height <= 0) return null

  // Intersection between sampleRect and imgRect
  const ix0 = Math.max(sampleRect.left, imgRect.left)
  const iy0 = Math.max(sampleRect.top, imgRect.top)
  const ix1 = Math.min(sampleRect.right, imgRect.right)
  const iy1 = Math.min(sampleRect.bottom, imgRect.bottom)
  if (ix1 <= ix0 || iy1 <= iy0) return null

  // Account for object-fit: cover cropping inside imgRect
  const natRatio = cached.width / cached.height
  const renRatio = imgRect.width / imgRect.height
  let cropX = 0
  let cropY = 0
  let cropW = cached.width
  let cropH = cached.height

  if (natRatio > renRatio) {
    // Wider than container: horizontal crop
    cropW = cached.height * renRatio
    cropX = (cached.width - cropW) * 0.5
  } else {
    // Taller than container: vertical crop
    cropH = cached.width / renRatio
    cropY = (cached.height - cropH) * 0.5
  }

  const u0 = (ix0 - imgRect.left) / imgRect.width
  const u1 = (ix1 - imgRect.left) / imgRect.width
  const v0 = (iy0 - imgRect.top) / imgRect.height
  const v1 = (iy1 - imgRect.top) / imgRect.height

  const px0 = Math.max(0, Math.min(cached.width - 1, Math.floor(cropX + u0 * cropW)))
  const px1 = Math.max(px0 + 1, Math.min(cached.width, Math.ceil(cropX + u1 * cropW)))
  const py0 = Math.max(0, Math.min(cached.height - 1, Math.floor(cropY + v0 * cropH)))
  const py1 = Math.max(py0 + 1, Math.min(cached.height, Math.ceil(cropY + v1 * cropH)))

  let sumR = 0
  let sumG = 0
  let sumB = 0
  let count = 0

  for (let y = py0; y < py1; y += 1) {
    for (let x = px0; x < px1; x += 1) {
      const idx = (y * cached.width + x) * 4
      sumR += cached.data[idx]
      sumG += cached.data[idx + 1]
      sumB += cached.data[idx + 2]
      count += 1
    }
  }

  if (count === 0) return null
  return {
    r: sumR / count,
    g: sumG / count,
    b: sumB / count,
  }
}

export function createInitialSnapshot(): AdaptiveContrastSnapshot {
  return resolveAdaptiveContrast({
    sectionId: 'hero',
    sectionLabel: 'Hero — Waiting Lounge Photo',
    backdropRgb: {r: 82, g: 66, b: 50},
    previousTheme: 'light',
    config: DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
    method: 'section-metadata',
  })
}
