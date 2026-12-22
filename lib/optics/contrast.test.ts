import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
  computeAdaptiveTintAlpha,
  computeContrastRatio,
  computeRelativeLuminance,
  parseAdaptiveContrastConfig,
  parseHexToRgb,
  pickThemeWithHysteresis,
  resolveAdaptiveContrast,
} from './contrast'
import {DEFAULT_LIQUID_GLASS_CONFIG, parseLiquidGlassConfig} from './config'

test('WCAG 2.1 luminance & contrast ratios for Warm Ivory and Espresso match expectations', () => {
  const espresso = computeRelativeLuminance(parseHexToRgb('#29231E'))
  const ivory = computeRelativeLuminance(parseHexToRgb('#F6F2EA'))
  const porcelain = computeRelativeLuminance(parseHexToRgb('#FCFAF6'))

  assert.ok(espresso < 0.03, `Expected dark espresso luminance, got ${espresso}`)
  assert.ok(ivory > 0.85, `Expected bright warm ivory luminance, got ${ivory}`)
  assert.ok(porcelain > 0.94, `Expected porcelain luminance, got ${porcelain}`)

  const darkOnIvory = computeContrastRatio(espresso, ivory)
  const lightOnEspresso = computeContrastRatio(porcelain, espresso)
  assert.ok(darkOnIvory >= 12, `Expected >= 12:1 contrast, got ${darkOnIvory}`)
  assert.ok(lightOnEspresso >= 13, `Expected >= 13:1 contrast, got ${lightOnEspresso}`)
})

test('hysteresis dead zone prevents rapid flickering around the luminance threshold', () => {
  // Threshold 0.42, hysteresis 0.08 -> dead zone (0.34, 0.50)
  assert.equal(pickThemeWithHysteresis(0.38, 'light', 0.42, 0.08), 'light')
  assert.equal(pickThemeWithHysteresis(0.46, 'light', 0.42, 0.08), 'light')
  assert.equal(pickThemeWithHysteresis(0.38, 'dark', 0.42, 0.08), 'dark')
  assert.equal(pickThemeWithHysteresis(0.46, 'dark', 0.42, 0.08), 'dark')

  // Outside dead zone switches deterministically
  assert.equal(pickThemeWithHysteresis(0.28, 'dark', 0.42, 0.08), 'light')
  assert.equal(pickThemeWithHysteresis(0.55, 'light', 0.42, 0.08), 'dark')
})

test('computeAdaptiveTintAlpha minimally boosts glass tint on mid-tone surfaces to reach WCAG AA', () => {
  const midWood = parseHexToRgb('#A99278')
  const result = computeAdaptiveTintAlpha({
    backdropRgb: midWood,
    theme: 'light',
    foregroundRgb: parseHexToRgb('#FCFAF6'),
    baseTint: 0.16,
    minContrastTarget: 4.5,
    maxGlassTint: 0.6,
  })

  assert.ok(result.alpha > 0.16, 'Tint alpha should increase minimally above base tint')
  assert.ok(result.alpha <= 0.6, 'Tint alpha must stay below opaque glass ceiling')
  assert.ok(
    result.contrastRatio >= 4.5,
    `Expected >= 4.5:1 composited contrast, got ${result.contrastRatio}`
  )
})

test('resolveAdaptiveContrast handles light ivory, dark espresso, mixed zones, and manual override', () => {
  const ivorySnap = resolveAdaptiveContrast({
    sectionId: 'arrival',
    sectionLabel: '01 The Arrival',
    backdropRgb: parseHexToRgb('#F6F2EA'),
    previousTheme: 'light',
    config: DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
    method: 'section-metadata',
  })
  assert.equal(ivorySnap.activeTheme, 'dark')
  assert.equal(ivorySnap.foregroundHex, '#29231E')
  assert.ok(ivorySnap.meetsWcagAa)

  const espressoSnap = resolveAdaptiveContrast({
    sectionId: 'atmosphere',
    sectionLabel: '02 The Atmosphere',
    backdropRgb: parseHexToRgb('#29231E'),
    previousTheme: 'dark',
    config: DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
    method: 'section-metadata',
  })
  assert.equal(espressoSnap.activeTheme, 'light')
  assert.equal(espressoSnap.foregroundHex, '#FCFAF6')
  assert.ok(espressoSnap.meetsWcagAa)

  const mixedSnap = resolveAdaptiveContrast({
    sectionId: 'mixed',
    sectionLabel: 'Mixed Surface',
    backdropRgb: {r: 120, g: 112, b: 100},
    zoneBackdrops: {
      brand: parseHexToRgb('#29231E'),
      nav: parseHexToRgb('#805333'),
      actions: parseHexToRgb('#F6F2EA'),
    },
    previousTheme: 'light',
    config: DEFAULT_ADAPTIVE_CONTRAST_CONFIG,
    method: 'mixed-blend',
  })
  assert.equal(mixedSnap.isMixed, true)
  assert.equal(mixedSnap.zoneThemes.brand, 'light')
  assert.equal(mixedSnap.zoneThemes.actions, 'dark')

  const overrideSnap = resolveAdaptiveContrast({
    sectionId: 'arrival',
    sectionLabel: '01 The Arrival',
    backdropRgb: parseHexToRgb('#F6F2EA'),
    previousTheme: 'dark',
    config: {...DEFAULT_ADAPTIVE_CONTRAST_CONFIG, override: 'light'},
    method: 'section-metadata',
  })
  assert.equal(overrideSnap.activeTheme, 'light')
  assert.equal(overrideSnap.method, 'manual-override')
})

test('parseAdaptiveContrastConfig and parseLiquidGlassConfig stay backward compatible with older JSON payloads', () => {
  const legacyPayload = {
    refractionStrength: 80,
    displacementScale: 32,
    curvature: 0.45,
    transparency: 0.12,
    edgeHighlight: 0.8,
    liquidDeformation: 0.5,
    hoverResponse: 1.0,
    pressResponse: 1.0,
    blurSecondary: 1.5,
    chromaticSplit: 0.35,
    animationDuration: 260,
    animationEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
  }
  const parsed = parseLiquidGlassConfig(legacyPayload, DEFAULT_LIQUID_GLASS_CONFIG)
  assert.ok(parsed)
  assert.equal(parsed.adaptiveContrast.enabled, true)
  assert.equal(parsed.adaptiveContrast.lightForeground, '#FCFAF6')
  assert.equal(parsed.adaptiveContrast.darkForeground, '#29231E')

  const clamped = parseAdaptiveContrastConfig({
    luminanceThreshold: 0.99,
    hysteresis: 0.001,
    transitionDuration: 5,
    minContrastTarget: 1,
    lightForeground: 'not-a-color',
    override: 'invalid',
  })
  assert.equal(clamped.luminanceThreshold, 0.75)
  assert.equal(clamped.hysteresis, 0.02)
  assert.equal(clamped.transitionDuration, 0.9)
  assert.equal(clamped.minContrastTarget, 3.0)
  assert.equal(clamped.lightForeground, '#FCFAF6')
  assert.equal(clamped.override, 'auto')
})
