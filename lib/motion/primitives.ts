import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import type {HeroMotionConfig, MaskDirection} from './config'

let pluginsRegistered = false

export function registerMotionPlugins(): void {
  if (typeof window === 'undefined' || pluginsRegistered) return
  gsap.registerPlugin(ScrollTrigger)
  pluginsRegistered = true
}

export function getMaskClipFrom(direction: MaskDirection, isRtl: boolean): string {
  switch (direction) {
    case 'top':
      return 'inset(0% 0% 100% 0%)'
    case 'bottom':
      return 'inset(100% 0% 0% 0%)'
    case 'start':
      return isRtl ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)'
    case 'end':
      return isRtl ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)'
    case 'inset':
      return 'inset(8% 8% 8% 8%)'
    default:
      return 'inset(100% 0% 0% 0%)'
  }
}

export function getMaskClipTo(): string {
  return 'inset(0% 0% 0% 0%)'
}

export interface HeroTimelineOptions {
  root: HTMLElement
  config: HeroMotionConfig
  isRtl: boolean
  paused?: boolean
  onUpdate?: (tl: gsap.core.Timeline) => void
  onComplete?: () => void
}

export function buildHeroTimeline({
  root,
  config,
  isRtl,
  paused = false,
  onUpdate,
  onComplete,
}: HeroTimelineOptions): gsap.core.Timeline {
  registerMotionPlugins()

  const dirSign = isRtl ? -1 : 1
  const tl = gsap.timeline({
    paused,
    defaults: {overwrite: 'auto'},
    onUpdate: onUpdate ? () => onUpdate(tl) : undefined,
    onComplete,
  })

  const imageMaskEl = root.querySelector<HTMLElement>('[data-hero-mask]')
  const imageEl = root.querySelector<HTMLElement>('[data-hero-image]')
  const logoEl = root.querySelector<HTMLElement>('[data-hero-logo]')
  const navEls = root.querySelectorAll<HTMLElement>('[data-hero-nav]')
  const eyebrowEl = root.querySelector<HTMLElement>('[data-hero-eyebrow]')
  const headlineLines = root.querySelectorAll<HTMLElement>('[data-hero-line]')
  const supportingEl = root.querySelector<HTMLElement>('[data-hero-supporting]')
  const ctaEls = root.querySelectorAll<HTMLElement>('[data-hero-cta]')
  const scrollCueEl = root.querySelector<HTMLElement>('[data-hero-scroll]')

  if (imageMaskEl) {
    tl.fromTo(
      imageMaskEl,
      {clipPath: getMaskClipFrom(config.imageMask.maskDirection, isRtl)},
      {
        clipPath: getMaskClipTo(),
        duration: config.imageMask.duration,
        ease: config.imageMask.ease,
        clearProps: 'clipPath',
      },
      config.imageMask.start
    )
  }

  if (imageEl) {
    tl.fromTo(
      imageEl,
      {scale: config.imageMask.scaleFrom},
      {
        scale: config.imageMask.scaleTo,
        duration: config.imageMask.duration,
        ease: config.imageMask.ease,
      },
      config.imageMask.start
    )
  }

  const logoSymbolEl = root.querySelector<SVGGElement>('[data-logo-symbol]')
  const logoWordmarkEl = root.querySelector<SVGGElement>('[data-logo-wordmark]')

  if (logoSymbolEl || logoWordmarkEl) {
    if (logoSymbolEl) {
      tl.fromTo(
        logoSymbolEl,
        {
          opacity: 0,
          y: config.logo.y,
          clipPath: 'inset(100% 0% 0% 0%)',
        },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: config.logo.duration,
          ease: config.logo.ease,
          clearProps: 'transform,opacity,clipPath',
        },
        config.logo.start
      )
    }

    if (logoWordmarkEl) {
      tl.fromTo(
        logoWordmarkEl,
        {
          opacity: 0,
          x: config.logo.x + 12,
          y: config.logo.y * 0.45,
          clipPath: 'inset(0% 100% 0% 0%)',
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: config.logo.duration,
          ease: config.logo.ease,
          clearProps: 'transform,opacity,clipPath',
        },
        config.logo.start + 0.1
      )
    }
  } else if (logoEl) {
    tl.fromTo(
      logoEl,
      {opacity: 0, x: config.logo.x * dirSign, y: config.logo.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.logo.duration,
        ease: config.logo.ease,
        clearProps: 'transform,opacity',
      },
      config.logo.start
    )
  }

  if (navEls.length > 0) {
    tl.fromTo(
      navEls,
      {opacity: 0, x: config.nav.x * dirSign, y: config.nav.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.nav.duration,
        ease: config.nav.ease,
        stagger: config.nav.stagger,
        clearProps: 'transform,opacity',
      },
      config.nav.start
    )
  }

  if (eyebrowEl) {
    tl.fromTo(
      eyebrowEl,
      {opacity: 0, x: config.eyebrow.x * dirSign, y: config.eyebrow.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.eyebrow.duration,
        ease: config.eyebrow.ease,
        clearProps: 'transform,opacity',
      },
      config.eyebrow.start
    )
  }

  if (headlineLines.length > 0) {
    tl.fromTo(
      headlineLines,
      {opacity: 0.001, x: config.headline.x * dirSign, y: config.headline.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.headline.duration,
        ease: config.headline.ease,
        stagger: config.headline.stagger,
        clearProps: 'transform,opacity',
      },
      config.headline.start
    )
  }

  if (supportingEl) {
    tl.fromTo(
      supportingEl,
      {opacity: 0, x: config.supporting.x * dirSign, y: config.supporting.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.supporting.duration,
        ease: config.supporting.ease,
        clearProps: 'transform,opacity',
      },
      config.supporting.start
    )
  }

  if (ctaEls.length > 0) {
    tl.fromTo(
      ctaEls,
      {opacity: 0, x: config.ctas.x * dirSign, y: config.ctas.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.ctas.duration,
        ease: config.ctas.ease,
        stagger: config.ctas.stagger,
        clearProps: 'transform,opacity',
      },
      config.ctas.start
    )
  }

  if (scrollCueEl) {
    tl.fromTo(
      scrollCueEl,
      {opacity: 0, x: config.scrollCue.x * dirSign, y: config.scrollCue.y},
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: config.scrollCue.duration,
        ease: config.scrollCue.ease,
        clearProps: 'transform,opacity',
      },
      config.scrollCue.start
    )
  }

  return tl
}

export function createHeroParallax(
  triggerEl: HTMLElement,
  imageParallaxLayer: HTMLElement,
  intensityPercent: number
): gsap.core.Tween | null {
  if (intensityPercent <= 0) return null
  registerMotionPlugins()

  return gsap.fromTo(
    imageParallaxLayer,
    {yPercent: 0},
    {
      yPercent: intensityPercent,
      ease: 'none',
      scrollTrigger: {
        trigger: triggerEl,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
      },
    }
  )
}
