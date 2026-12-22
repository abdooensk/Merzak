export type MotionEase =
  | 'power3.out'
  | 'power2.out'
  | 'power4.out'
  | 'expo.out'
  | 'circ.out'
  | 'sine.inOut'
  | 'none'

export type MaskDirection = 'bottom' | 'top' | 'start' | 'end' | 'inset'

export type HeroMotionTargetKey =
  | 'imageMask'
  | 'logo'
  | 'nav'
  | 'eyebrow'
  | 'headline'
  | 'supporting'
  | 'ctas'
  | 'scrollCue'

export interface MotionElementConfig {
  start: number
  duration: number
  ease: MotionEase
  x: number
  y: number
  stagger: number
}

export interface HeroImageMotionConfig {
  start: number
  duration: number
  ease: MotionEase
  scaleFrom: number
  scaleTo: number
  maskDirection: MaskDirection
}

export interface HeroMotionConfig {
  imageMask: HeroImageMotionConfig
  logo: MotionElementConfig
  nav: MotionElementConfig
  eyebrow: MotionElementConfig
  headline: MotionElementConfig
  supporting: MotionElementConfig
  ctas: MotionElementConfig
  scrollCue: MotionElementConfig
  parallax: {
    intensity: number
    mobileFactor: number
  }
}

export const MOTION_EASE_OPTIONS: readonly MotionEase[] = [
  'power3.out',
  'power2.out',
  'power4.out',
  'expo.out',
  'circ.out',
  'sine.inOut',
  'none',
] as const

export const MASK_DIRECTION_OPTIONS: readonly MaskDirection[] = [
  'bottom',
  'top',
  'start',
  'end',
  'inset',
] as const

export const DEFAULT_HERO_MOTION_DESKTOP: HeroMotionConfig = {
  imageMask: {
    start: 0.0,
    duration: 1.2,
    ease: 'power3.out',
    scaleFrom: 1.08,
    scaleTo: 1.0,
    maskDirection: 'bottom',
  },
  logo: {
    start: 0.2,
    duration: 0.6,
    ease: 'power3.out',
    x: 0,
    y: 14,
    stagger: 0,
  },
  nav: {
    start: 0.35,
    duration: 0.65,
    ease: 'power3.out',
    x: 0,
    y: 12,
    stagger: 0.05,
  },
  eyebrow: {
    start: 0.45,
    duration: 0.65,
    ease: 'power3.out',
    x: 0,
    y: 16,
    stagger: 0,
  },
  headline: {
    start: 0.6,
    duration: 1.0,
    ease: 'power3.out',
    x: 0,
    y: 44,
    stagger: 0.12,
  },
  supporting: {
    start: 0.95,
    duration: 0.75,
    ease: 'power3.out',
    x: 0,
    y: 20,
    stagger: 0,
  },
  ctas: {
    start: 1.1,
    duration: 0.7,
    ease: 'power3.out',
    x: 0,
    y: 16,
    stagger: 0.08,
  },
  scrollCue: {
    start: 1.3,
    duration: 0.6,
    ease: 'power3.out',
    x: 0,
    y: 12,
    stagger: 0,
  },
  parallax: {
    intensity: 14,
    mobileFactor: 0.4,
  },
}

export const DEFAULT_HERO_MOTION_MOBILE: HeroMotionConfig = {
  imageMask: {
    start: 0.0,
    duration: 0.95,
    ease: 'power3.out',
    scaleFrom: 1.05,
    scaleTo: 1.0,
    maskDirection: 'bottom',
  },
  logo: {
    start: 0.15,
    duration: 0.5,
    ease: 'power3.out',
    x: 0,
    y: 10,
    stagger: 0,
  },
  nav: {
    start: 0.25,
    duration: 0.55,
    ease: 'power3.out',
    x: 0,
    y: 10,
    stagger: 0.04,
  },
  eyebrow: {
    start: 0.35,
    duration: 0.55,
    ease: 'power3.out',
    x: 0,
    y: 12,
    stagger: 0,
  },
  headline: {
    start: 0.45,
    duration: 0.85,
    ease: 'power3.out',
    x: 0,
    y: 34,
    stagger: 0.1,
  },
  supporting: {
    start: 0.75,
    duration: 0.6,
    ease: 'power3.out',
    x: 0,
    y: 14,
    stagger: 0,
  },
  ctas: {
    start: 0.88,
    duration: 0.55,
    ease: 'power3.out',
    x: 0,
    y: 12,
    stagger: 0.06,
  },
  scrollCue: {
    start: 1.05,
    duration: 0.5,
    ease: 'power3.out',
    x: 0,
    y: 10,
    stagger: 0,
  },
  parallax: {
    intensity: 6,
    mobileFactor: 1,
  },
}

export function cloneHeroMotionConfig(config: HeroMotionConfig): HeroMotionConfig {
  return {
    imageMask: {...config.imageMask},
    logo: {...config.logo},
    nav: {...config.nav},
    eyebrow: {...config.eyebrow},
    headline: {...config.headline},
    supporting: {...config.supporting},
    ctas: {...config.ctas},
    scrollCue: {...config.scrollCue},
    parallax: {...config.parallax},
  }
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return fallback
  }
  return Math.min(max, Math.max(min, value))
}

function parseEase(value: unknown, fallback: MotionEase): MotionEase {
  return typeof value === 'string' && (MOTION_EASE_OPTIONS as readonly string[]).includes(value)
    ? (value as MotionEase)
    : fallback
}

function parseMaskDirection(value: unknown, fallback: MaskDirection): MaskDirection {
  return typeof value === 'string' && (MASK_DIRECTION_OPTIONS as readonly string[]).includes(value)
    ? (value as MaskDirection)
    : fallback
}

function parseElement(
  raw: unknown,
  fallback: MotionElementConfig
): MotionElementConfig {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    start: clampNumber(obj.start, fallback.start, 0, 4),
    duration: clampNumber(obj.duration, fallback.duration, 0.1, 3),
    ease: parseEase(obj.ease, fallback.ease),
    x: clampNumber(obj.x, fallback.x, -120, 120),
    y: clampNumber(obj.y, fallback.y, -120, 120),
    stagger: clampNumber(obj.stagger, fallback.stagger, 0, 0.6),
  }
}

export function parseHeroMotionConfig(
  input: unknown,
  fallback: HeroMotionConfig = DEFAULT_HERO_MOTION_DESKTOP
): HeroMotionConfig | null {
  if (!input || typeof input !== 'object') return null
  const obj = input as Record<string, unknown>
  const imageRaw =
    obj.imageMask && typeof obj.imageMask === 'object'
      ? (obj.imageMask as Record<string, unknown>)
      : {}
  const parallaxRaw =
    obj.parallax && typeof obj.parallax === 'object'
      ? (obj.parallax as Record<string, unknown>)
      : {}

  return {
    imageMask: {
      start: clampNumber(imageRaw.start, fallback.imageMask.start, 0, 4),
      duration: clampNumber(imageRaw.duration, fallback.imageMask.duration, 0.1, 3),
      ease: parseEase(imageRaw.ease, fallback.imageMask.ease),
      scaleFrom: clampNumber(imageRaw.scaleFrom, fallback.imageMask.scaleFrom, 1, 1.35),
      scaleTo: clampNumber(imageRaw.scaleTo, fallback.imageMask.scaleTo, 0.95, 1.15),
      maskDirection: parseMaskDirection(
        imageRaw.maskDirection,
        fallback.imageMask.maskDirection
      ),
    },
    logo: parseElement(obj.logo, fallback.logo),
    nav: parseElement(obj.nav, fallback.nav),
    eyebrow: parseElement(obj.eyebrow, fallback.eyebrow),
    headline: parseElement(obj.headline, fallback.headline),
    supporting: parseElement(obj.supporting, fallback.supporting),
    ctas: parseElement(obj.ctas, fallback.ctas),
    scrollCue: parseElement(obj.scrollCue, fallback.scrollCue),
    parallax: {
      intensity: clampNumber(parallaxRaw.intensity, fallback.parallax.intensity, 0, 40),
      mobileFactor: clampNumber(
        parallaxRaw.mobileFactor,
        fallback.parallax.mobileFactor,
        0,
        1
      ),
    },
  }
}

export function computeTimelineDuration(config: HeroMotionConfig): number {
  const endpoints = [
    config.imageMask.start + config.imageMask.duration,
    config.logo.start + config.logo.duration,
    config.nav.start + config.nav.duration + config.nav.stagger * 4,
    config.eyebrow.start + config.eyebrow.duration,
    config.headline.start + config.headline.duration + config.headline.stagger,
    config.supporting.start + config.supporting.duration,
    config.ctas.start + config.ctas.duration + config.ctas.stagger * 2,
    config.scrollCue.start + config.scrollCue.duration,
  ]
  return Math.max(...endpoints, 0.5)
}
