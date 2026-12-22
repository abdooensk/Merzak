export type BrandLayout = 'horizontal' | 'vertical' | 'symbol'
export type BrandTheme = 'original' | 'light'
export type BrandAlignment = 'start' | 'center' | 'end'

export interface MerzakBrandConfig {
  layout: BrandLayout
  theme: BrandTheme
  symbolScale: number
  wordmarkScale: number
  gap: number
  alignment: BrandAlignment
  showSubtitle: boolean
}

export const DEFAULT_BRAND_CONFIG_HORIZONTAL: MerzakBrandConfig = {
  layout: 'horizontal',
  theme: 'original',
  symbolScale: 1,
  wordmarkScale: 1,
  gap: 46,
  alignment: 'center',
  showSubtitle: true,
}

export const DEFAULT_BRAND_CONFIG_VERTICAL: MerzakBrandConfig = {
  layout: 'vertical',
  theme: 'original',
  symbolScale: 1,
  wordmarkScale: 1,
  gap: 92,
  alignment: 'center',
  showSubtitle: true,
}

export const BRAND_LAYOUT_OPTIONS: readonly BrandLayout[] = [
  'horizontal',
  'vertical',
  'symbol',
] as const

export const BRAND_THEME_OPTIONS: readonly BrandTheme[] = [
  'original',
  'light',
] as const

export const BRAND_ALIGNMENT_OPTIONS: readonly BrandAlignment[] = [
  'start',
  'center',
  'end',
] as const

function clampNum(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return fallback
  }
  return Math.min(max, Math.max(min, value))
}

export function parseBrandConfig(
  input: unknown,
  fallback: MerzakBrandConfig = DEFAULT_BRAND_CONFIG_HORIZONTAL
): MerzakBrandConfig | null {
  if (!input || typeof input !== 'object') return null
  const obj = input as Record<string, unknown>

  const layout: BrandLayout =
    typeof obj.layout === 'string' &&
    (BRAND_LAYOUT_OPTIONS as readonly string[]).includes(obj.layout)
      ? (obj.layout as BrandLayout)
      : fallback.layout

  const theme: BrandTheme =
    typeof obj.theme === 'string' &&
    (BRAND_THEME_OPTIONS as readonly string[]).includes(obj.theme)
      ? (obj.theme as BrandTheme)
      : fallback.theme

  const alignment: BrandAlignment =
    typeof obj.alignment === 'string' &&
    (BRAND_ALIGNMENT_OPTIONS as readonly string[]).includes(obj.alignment)
      ? (obj.alignment as BrandAlignment)
      : fallback.alignment

  return {
    layout,
    theme,
    symbolScale: clampNum(obj.symbolScale, fallback.symbolScale, 0.5, 1.8),
    wordmarkScale: clampNum(obj.wordmarkScale, fallback.wordmarkScale, 0.5, 1.8),
    gap: clampNum(obj.gap, fallback.gap, 0, 180),
    alignment,
    showSubtitle:
      typeof obj.showSubtitle === 'boolean'
        ? obj.showSubtitle
        : fallback.showSubtitle,
  }
}
