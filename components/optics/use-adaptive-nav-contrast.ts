'use client'

import {useLayoutEffect, useRef, useState, type RefObject} from 'react'
import {
  blendRgb,
  createInitialSnapshot,
  parseHexToRgb,
  resolveAdaptiveContrast,
  sampleImageRegionRgb,
  type AdaptiveContrastConfig,
  type AdaptiveContrastSnapshot,
  type AdaptiveTheme,
  type DetectionMethod,
  type RgbColor,
} from '@/lib/optics/contrast'

interface SampleRect {
  left: number
  top: number
  right: number
  bottom: number
}

interface SurfaceHit {
  el: HTMLElement
  sectionId: string
  sectionLabel: string
  baseRgb: RgbColor
  overlapArea: number
  weight: number
}

function getIntersectionArea(a: SampleRect, b: DOMRect): number {
  const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
  const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  return ix * iy
}

function isOverflowClipping(overflow: string): boolean {
  return (
    overflow === 'hidden' ||
    overflow === 'clip' ||
    overflow === 'scroll' ||
    overflow === 'auto'
  )
}

/**
 * Intersects an element's bounding rect with all ancestor overflow-clipping boxes
 * (e.g. `.mz-media-clip`) so scaled parallax images extending outside their mask
 * never falsely darken the navigation contrast calculation.
 */
function getClippedRect(el: HTMLElement): SampleRect | null {
  const b = el.getBoundingClientRect()
  if (b.width <= 0 || b.height <= 0) return null

  let left = b.left
  let top = b.top
  let right = b.right
  let bottom = b.bottom

  let parent = el.parentElement
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const cs = getComputedStyle(parent)
    if (
      isOverflowClipping(cs.overflow) ||
      isOverflowClipping(cs.overflowX) ||
      isOverflowClipping(cs.overflowY)
    ) {
      const pr = parent.getBoundingClientRect()
      if (isOverflowClipping(cs.overflowX) || isOverflowClipping(cs.overflow)) {
        left = Math.max(left, pr.left)
        right = Math.min(right, pr.right)
      }
      if (isOverflowClipping(cs.overflowY) || isOverflowClipping(cs.overflow)) {
        top = Math.max(top, pr.top)
        bottom = Math.min(bottom, pr.bottom)
      }
    }
    parent = parent.parentElement
  }

  if (right <= left || bottom <= top) return null
  return {left, top, right, bottom}
}

function getSampleOverlapArea(a: SampleRect, b: SampleRect): number {
  const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
  const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  return ix * iy
}

function sampleSurfaceStripRgb(
  surfaces: HTMLElement[],
  rect: SampleRect
): {
  rgb: RgbColor
  method: DetectionMethod
  dominant: SurfaceHit | null
  clippedImgCoverage: number
} {
  const totalArea = Math.max(1, (rect.right - rect.left) * (rect.bottom - rect.top))
  const hits: SurfaceHit[] = []

  for (const el of surfaces) {
    // Never sample the header itself, fixed overlays, optical layers, or debug UI
    if (
      el.closest('header') ||
      el.closest('[data-contrast-ignore]') ||
      el.classList.contains('mz-lg')
    ) {
      continue
    }

    const b = el.getBoundingClientRect()
    if (b.bottom <= rect.top || b.top >= rect.bottom) continue
    if (b.right <= rect.left || b.left >= rect.right) continue

    const area = getIntersectionArea(rect, b)
    if (area <= 0) continue

    const rawHex = el.getAttribute('data-surface-color') || '#F6F2EA'
    const baseRgb = parseHexToRgb(rawHex)

    hits.push({
      el,
      sectionId: el.getAttribute('data-contrast-surface') || el.id || 'section',
      sectionLabel: el.getAttribute('data-surface-label') || el.id || 'Section',
      baseRgb,
      overlapArea: area,
      weight: area / totalArea,
    })
  }

  if (hits.length === 0) {
    return {
      rgb: {r: 246, g: 242, b: 234},
      method: 'section-metadata',
      dominant: null,
      clippedImgCoverage: 0,
    }
  }

  // Sort by largest overlap area first
  hits.sort((a, b) => b.overlapArea - a.overlapArea)

  let sumR = 0
  let sumG = 0
  let sumB = 0
  let totalW = 0
  let sampledCanvasCount = 0
  let totalClippedImgArea = 0

  for (const hit of hits) {
    let rgb = hit.baseRgb
    const isHero = hit.el.getAttribute('data-contrast-surface') === 'hero'
    const baseLum =
      (0.2126 * hit.baseRgb.r + 0.7152 * hit.baseRgb.g + 0.0722 * hit.baseRgb.b) / 255
    const isLightSection = baseLum >= 0.55

    // Sample only genuinely visible, ancestor-clipped photographs directly underneath
    // the header bar. Ignore decorative elements, fixed overlays, and off-clip parallax overflow.
    const imgs = hit.el.querySelectorAll<HTMLImageElement>('img')
    let hitImgArea = 0
    const imgSamples: {rgb: RgbColor; area: number}[] = []

    for (const img of imgs) {
      if (
        img.hasAttribute('data-contrast-exclude') ||
        img.closest('[data-contrast-ignore]') ||
        img.closest('header')
      ) {
        continue
      }

      const clipped = getClippedRect(img)
      if (!clipped) continue
      // Skip tiny decorative icons/badges
      if (clipped.right - clipped.left < 80 || clipped.bottom - clipped.top < 50) continue

      const imgOverlap = getSampleOverlapArea(rect, clipped)
      if (imgOverlap <= 0) continue

      const cs = getComputedStyle(img)
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.2) {
        continue
      }

      // Intersect the sample rect with the visible clipped region before pixel sampling
      const sampleBounds: SampleRect = {
        left: Math.max(rect.left, clipped.left),
        top: Math.max(rect.top, clipped.top),
        right: Math.min(rect.right, clipped.right),
        bottom: Math.min(rect.bottom, clipped.bottom),
      }
      const sampled = sampleImageRegionRgb(img, sampleBounds)
      if (!sampled) continue

      const scrimAlphaRaw = parseFloat(hit.el.getAttribute('data-surface-scrim') || '0')
      const scrimAlpha = Number.isFinite(scrimAlphaRaw) ? scrimAlphaRaw : 0
      const scrimColor = parseHexToRgb(
        hit.el.getAttribute('data-surface-scrim-color') || '#29231E'
      )
      const withScrim =
        scrimAlpha > 0 ? blendRgb(sampled, scrimColor, scrimAlpha) : sampled

      imgSamples.push({rgb: withScrim, area: imgOverlap})
      hitImgArea += imgOverlap
    }

    totalClippedImgArea += hitImgArea
    const hitImgCoverage = hitImgArea / Math.max(1, hit.overlapArea)

    // On light ivory/sand/porcelain sections, only let photos influence luminance when
    // they actually cover >= 35% of the visible section strip behind the header.
    const shouldApplyImages =
      imgSamples.length > 0 && (isHero || !isLightSection || hitImgCoverage >= 0.35)

    if (shouldApplyImages) {
      for (const s of imgSamples) {
        const imgRatio = Math.max(0, Math.min(1, s.area / Math.max(1, hit.overlapArea)))
        rgb = blendRgb(rgb, s.rgb, imgRatio)
      }
      sampledCanvasCount += 1
    }

    sumR += rgb.r * hit.weight
    sumG += rgb.g * hit.weight
    sumB += rgb.b * hit.weight
    totalW += hit.weight
  }

  const finalRgb: RgbColor =
    totalW > 0
      ? {r: sumR / totalW, g: sumG / totalW, b: sumB / totalW}
      : hits[0].baseRgb

  const method: DetectionMethod =
    hits.length > 1
      ? 'mixed-blend'
      : sampledCanvasCount > 0
        ? 'image-canvas'
        : 'section-metadata'

  return {
    rgb: finalRgb,
    method,
    dominant: hits[0],
    clippedImgCoverage: totalClippedImgArea / totalArea,
  }
}

/**
 * Tracks the real DOM sections and photographic textures positioned directly
 * underneath the floating Liquid Glass header bar.
 * Throttled via requestAnimationFrame and cached offscreen image sampling.
 */
export function useAdaptiveNavContrast({
  headerRef,
  config,
  onSnapshot,
}: {
  headerRef: RefObject<HTMLElement | null>
  config: AdaptiveContrastConfig
  onSnapshot?: (snapshot: AdaptiveContrastSnapshot) => void
}): AdaptiveContrastSnapshot {
  const [snapshot, setSnapshot] = useState<AdaptiveContrastSnapshot>(() =>
    createInitialSnapshot()
  )
  const prevThemeRef = useRef<AdaptiveTheme>('light')
  const configRef = useRef(config)
  const onSnapshotRef = useRef(onSnapshot)
  const lastEmitKeyRef = useRef('')

  configRef.current = config
  onSnapshotRef.current = onSnapshot

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return

    let rafId = 0
    let disposed = false
    const surfaceNodes = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-contrast-surface]'))

    const evaluate = () => {
      if (disposed) return
      const header = headerRef.current
      if (!header) return

      const surfaces = surfaceNodes()
      if (surfaces.length === 0) return

      const box =
        header.querySelector<HTMLElement>('.mz-header-glass')?.getBoundingClientRect() ??
        header.getBoundingClientRect()
      if (box.width <= 0 || box.height <= 0) return

      const fullRect: SampleRect = {
        left: box.left,
        top: box.top,
        right: box.right,
        bottom: box.bottom,
      }

      // Split into 3 localized optical zones across physical screen left→right axis
      const third = box.width / 3
      const leftZone: SampleRect = {
        left: box.left,
        top: box.top,
        right: box.left + third,
        bottom: box.bottom,
      }
      const centerZone: SampleRect = {
        left: box.left + third,
        top: box.top,
        right: box.left + third * 2,
        bottom: box.bottom,
      }
      const rightZone: SampleRect = {
        left: box.left + third * 2,
        top: box.top,
        right: box.right,
        bottom: box.bottom,
      }

      const fullSample = sampleSurfaceStripRgb(surfaces, fullRect)
      const leftSample = sampleSurfaceStripRgb(surfaces, leftZone)
      const centerSample = sampleSurfaceStripRgb(surfaces, centerZone)
      const rightSample = sampleSurfaceStripRgb(surfaces, rightZone)

      const isRtl = document.documentElement.dir === 'rtl'
      const brandRgb = isRtl ? rightSample.rgb : leftSample.rgb
      const actionsRgb = isRtl ? leftSample.rgb : rightSample.rgb

      const dominantId = fullSample.dominant?.sectionId ?? 'hero'
      const domBaseRgb = fullSample.dominant?.baseRgb
      const domBaseLum = domBaseRgb
        ? (0.2126 * domBaseRgb.r + 0.7152 * domBaseRgb.g + 0.0722 * domBaseRgb.b) / 255
        : 0.5
      // Avoid hysteresis pinning a stale white/dark theme when crossing into a clearly distinct surface
      const previousTheme: AdaptiveTheme =
        domBaseLum >= 0.65 && fullSample.clippedImgCoverage < 0.35
          ? 'dark'
          : domBaseLum <= 0.15
            ? 'light'
            : prevThemeRef.current

      const next = resolveAdaptiveContrast({
        sectionId: dominantId,
        sectionLabel: fullSample.dominant?.sectionLabel ?? 'Hero',
        backdropRgb: fullSample.rgb,
        zoneBackdrops: {
          brand: brandRgb,
          nav: centerSample.rgb,
          actions: actionsRgb,
        },
        previousTheme,
        config: configRef.current,
        method: fullSample.method,
        isMixed:
          fullSample.method === 'mixed-blend' ||
          leftSample.dominant?.sectionId !== rightSample.dominant?.sectionId,
      })

      prevThemeRef.current = next.activeTheme

      const emitKey = [
        next.sectionId,
        next.activeTheme,
        next.method,
        Math.round(next.surfaceLuminance * 50),
        Math.round(next.contrastRatio * 10),
        Math.round(next.adaptiveTintAlpha * 50),
        next.zoneThemes.brand,
        next.zoneThemes.nav,
        next.zoneThemes.actions,
        next.foregroundHex,
      ].join('|')

      if (emitKey !== lastEmitKeyRef.current) {
        lastEmitKeyRef.current = emitKey
        setSnapshot(next)
        onSnapshotRef.current?.(next)
      }
    }

    let settleTimer = 0
    const schedule = () => {
      if (settleTimer) window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => {
        settleTimer = 0
        evaluate()
      }, 120)
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        evaluate()
      })
    }

    const onScrollImmediate = () => {
      evaluate()
      schedule()
    }

    // Immediate synchronous evaluation before paint + re-check after hero decode / scroll restoration
    evaluate()
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img'))
    const onImgLoad = () => schedule()
    imgs.forEach((img) => {
      if (!img.complete) img.addEventListener('load', onImgLoad, {once: true})
    })

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(schedule, {
            threshold: [0, 0.05, 0.2, 0.5, 0.85, 1],
            rootMargin: '0px 0px -75% 0px',
          })
        : null
    surfaceNodes().forEach((el) => observer?.observe(el))

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => schedule())
        : null
    resizeObserver?.observe(document.body)

    window.addEventListener('scroll', onScrollImmediate, {passive: true})
    window.addEventListener('scrollend', onScrollImmediate, {passive: true})
    window.addEventListener('resize', onScrollImmediate, {passive: true})
    window.addEventListener('pageshow', onScrollImmediate)
    window.addEventListener('load', onScrollImmediate)
    window.addEventListener('orientationchange', onScrollImmediate)

    const reEvalTimer = window.setTimeout(schedule, 120)

    return () => {
      disposed = true
      if (rafId) window.cancelAnimationFrame(rafId)
      if (settleTimer) window.clearTimeout(settleTimer)
      window.clearTimeout(reEvalTimer)
      observer?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', onScrollImmediate)
      window.removeEventListener('scrollend', onScrollImmediate)
      window.removeEventListener('resize', onScrollImmediate)
      window.removeEventListener('pageshow', onScrollImmediate)
      window.removeEventListener('load', onScrollImmediate)
      window.removeEventListener('orientationchange', onScrollImmediate)
      imgs.forEach((img) => img.removeEventListener('load', onImgLoad))
    }
  }, [
    headerRef,
    config.enabled,
    config.luminanceThreshold,
    config.hysteresis,
    config.lightForeground,
    config.darkForeground,
    config.minContrastTarget,
    config.adaptiveTint,
    config.override,
  ])

  return snapshot
}
