import {
  DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
  parseAdaptiveContrastConfig,
  type AdaptiveContrastConfig,
} from './contrast'

export type LiquidEase =
  | 'cubic-bezier(0.22, 1, 0.36, 1)'
  | 'cubic-bezier(0.16, 1, 0.3, 1)'
  | 'cubic-bezier(0.34, 1.56, 0.64, 1)'
  | 'cubic-bezier(0.4, 0, 0.2, 1)'
  | 'linear'

export const LIQUID_GLASS_SCHEMA_VERSION = 2

export interface LiquidGlassConfig {
  /** Schema version for safe localStorage migration */
  schemaVersion?: number
  /** Optical index / refraction magnification factor near curved bezel edges (0–100) */
  refractionStrength: number
  /** Maximum SVG feDisplacementMap pixel displacement scale (0–64) */
  displacementScale: number
  /** Bezel curvature radius / lens edge band width factor (0.15–1.0) */
  curvature: number
  /** Base optical tint transparency (0.04–0.65) */
  transparency: number
  /** Specular Fresnel rim & caustic edge highlight intensity (0–1) */
  edgeHighlight: number
  /** Dynamic stretch/compression liquid deformation amount on interaction (0–1) */
  liquidDeformation: number
  /** Hover optical response multiplier (0–1.5) */
  hoverResponse: number
  /** Press compression response multiplier (0–1.5) */
  pressResponse: number
  /** Secondary frosted blur radius in px (kept restrained; 0–14) */
  blurSecondary: number
  /** Subtle prismatic chromatic edge dispersion split (0–1) */
  chromaticSplit: number
  /** Interaction settling duration in ms (80–650) */
  animationDuration: number
  /** Interaction easing curve */
  animationEase: LiquidEase
  /** Intelligent adaptive foreground contrast settings */
  adaptiveContrast: AdaptiveContrastConfig
}

export const LIQUID_EASE_OPTIONS: readonly {value: LiquidEase; label: string}[] = [
  {value: 'cubic-bezier(0.22, 1, 0.36, 1)', label: 'Fluid Out (0.22, 1, 0.36, 1)'},
  {value: 'cubic-bezier(0.16, 1, 0.3, 1)', label: 'Architectural (0.16, 1, 0.3, 1)'},
  {value: 'cubic-bezier(0.34, 1.56, 0.64, 1)', label: 'Viscous Spring (0.34, 1.56, 0.64, 1)'},
  {value: 'cubic-bezier(0.4, 0, 0.2, 1)', label: 'Balanced (0.4, 0, 0.2, 1)'},
  {value: 'linear', label: 'Linear'},
] as const

export const DEFAULT_LIQUID_GLASS_CONFIG: LiquidGlassConfig = {
  schemaVersion: LIQUID_GLASS_SCHEMA_VERSION,
  refractionStrength: 86,
  displacementScale: 38,
  curvature: 0.48,
  transparency: 0.1,
  edgeHighlight: 0.72,
  liquidDeformation: 0.62,
  hoverResponse: 1.0,
  pressResponse: 1.0,
  blurSecondary: 0.5,
  chromaticSplit: 0.32,
  animationDuration: 240,
  animationEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
  adaptiveContrast: DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

export function parseLiquidGlassConfig(
  input: unknown,
  fallback: LiquidGlassConfig = DEFAULT_LIQUID_GLASS_CONFIG
): LiquidGlassConfig | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const obj = input as Record<string, unknown>

  const validEases = LIQUID_EASE_OPTIONS.map((o) => o.value)
  const ease =
    typeof obj.animationEase === 'string' &&
    (validEases as readonly string[]).includes(obj.animationEase)
      ? (obj.animationEase as LiquidEase)
      : fallback.animationEase

  return {
    schemaVersion:
      typeof obj.schemaVersion === 'number' && Number.isFinite(obj.schemaVersion)
        ? obj.schemaVersion
        : undefined,
    refractionStrength: clamp(obj.refractionStrength, fallback.refractionStrength, 0, 100),
    displacementScale: clamp(obj.displacementScale, fallback.displacementScale, 0, 64),
    curvature: clamp(obj.curvature, fallback.curvature, 0.15, 1),
    transparency: clamp(obj.transparency, fallback.transparency, 0.04, 0.65),
    edgeHighlight: clamp(obj.edgeHighlight, fallback.edgeHighlight, 0, 1),
    liquidDeformation: clamp(obj.liquidDeformation, fallback.liquidDeformation, 0, 1),
    hoverResponse: clamp(obj.hoverResponse, fallback.hoverResponse, 0, 1.5),
    pressResponse: clamp(obj.pressResponse, fallback.pressResponse, 0, 1.5),
    blurSecondary: clamp(obj.blurSecondary, fallback.blurSecondary, 0, 14),
    chromaticSplit: clamp(obj.chromaticSplit, fallback.chromaticSplit, 0, 1),
    animationDuration: clamp(obj.animationDuration, fallback.animationDuration, 80, 650),
    animationEase: ease,
    adaptiveContrast: parseAdaptiveContrastConfig(
      obj.adaptiveContrast,
      fallback.adaptiveContrast
    ),
  }
}

export interface ComputedOpticalParams {
  effectiveScale: number
  redScale: number
  greenScale: number
  blueScale: number
  specularOpacity: number
  fresnelOpacity: number
  hoverScaleX: number
  hoverScaleY: number
  pressScaleX: number
  pressScaleY: number
}

export function computeOpticalFilterParams(
  config: LiquidGlassConfig
): ComputedOpticalParams {
  const refFactor = config.refractionStrength / 100
  const effectiveScale = Number((config.displacementScale * (0.35 + refFactor * 0.95)).toFixed(2))
  const splitDelta = Number((effectiveScale * 0.14 * config.chromaticSplit).toFixed(2))
  const deform = config.liquidDeformation

  return {
    effectiveScale,
    redScale: Number((effectiveScale + splitDelta).toFixed(2)),
    greenScale: effectiveScale,
    blueScale: Number(Math.max(0, effectiveScale - splitDelta).toFixed(2)),
    specularOpacity: Number((0.18 + config.edgeHighlight * 0.52).toFixed(3)),
    fresnelOpacity: Number((0.16 + config.edgeHighlight * 0.54).toFixed(3)),
    hoverScaleX: Number((1 + 0.022 * deform * config.hoverResponse).toFixed(4)),
    hoverScaleY: Number((1 + 0.012 * deform * config.hoverResponse).toFixed(4)),
    pressScaleX: Number((1 + 0.032 * deform * config.pressResponse).toFixed(4)),
    pressScaleY: Number((1 - 0.055 * deform * config.pressResponse).toFixed(4)),
  }
}
