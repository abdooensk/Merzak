import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_LIQUID_GLASS_CONFIG,
  computeOpticalFilterParams,
  parseLiquidGlassConfig,
} from './config'
import {sampleRoundedRectNormal} from './displacement-map'

test('parseLiquidGlassConfig clamps out-of-range values and preserves valid ease', () => {
  const parsed = parseLiquidGlassConfig({
    refractionStrength: 180,
    displacementScale: -12,
    curvature: 0.01,
    transparency: 0.99,
    edgeHighlight: 2,
    liquidDeformation: -1,
    hoverResponse: 4,
    pressResponse: 0.5,
    blurSecondary: 99,
    chromaticSplit: -2,
    animationDuration: 5,
    animationEase: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  })

  assert.ok(parsed)
  assert.equal(parsed.refractionStrength, 100)
  assert.equal(parsed.displacementScale, 0)
  assert.equal(parsed.curvature, 0.15)
  assert.equal(parsed.transparency, 0.65)
  assert.equal(parsed.edgeHighlight, 1)
  assert.equal(parsed.liquidDeformation, 0)
  assert.equal(parsed.hoverResponse, 1.5)
  assert.equal(parsed.pressResponse, 0.5)
  assert.equal(parsed.blurSecondary, 14)
  assert.equal(parsed.chromaticSplit, 0)
  assert.equal(parsed.animationDuration, 80)
  assert.equal(parsed.animationEase, 'cubic-bezier(0.34, 1.56, 0.64, 1)')
})

test('parseLiquidGlassConfig returns null for non-object inputs', () => {
  assert.equal(parseLiquidGlassConfig(null), null)
  assert.equal(parseLiquidGlassConfig('invalid'), null)
  assert.equal(parseLiquidGlassConfig([]), null)
})

test('computeOpticalFilterParams derives symmetric chromatic split and interaction squash/stretch', () => {
  const params = computeOpticalFilterParams(DEFAULT_LIQUID_GLASS_CONFIG)
  assert.ok(params.effectiveScale > 0)
  assert.ok(params.redScale > params.greenScale)
  assert.ok(params.blueScale < params.greenScale)
  assert.ok(params.hoverScaleX > 1)
  assert.ok(params.pressScaleX > 1)
  assert.ok(params.pressScaleY < 1)
})

test('sampleRoundedRectNormal stays neutral at center and refracts symmetrically near opposite edges', () => {
  const center = sampleRoundedRectNormal(100, 32, 200, 64, 24, 0.45)
  assert.equal(center.magnitude, 0)
  assert.equal(center.dx, 0)
  assert.equal(center.dy, 0)

  const leftEdge = sampleRoundedRectNormal(2, 32, 200, 64, 24, 0.45)
  const rightEdge = sampleRoundedRectNormal(198, 32, 200, 64, 24, 0.45)
  assert.ok(leftEdge.magnitude > 0.5)
  assert.ok(Math.abs(leftEdge.dx + rightEdge.dx) < 0.001)
  assert.ok(leftEdge.dx > 0)
  assert.ok(rightEdge.dx < 0)

  const topEdge = sampleRoundedRectNormal(100, 2, 200, 64, 24, 0.45)
  const bottomEdge = sampleRoundedRectNormal(100, 62, 200, 64, 24, 0.45)
  assert.ok(Math.abs(topEdge.dy + bottomEdge.dy) < 0.001)
  assert.ok(topEdge.dy > 0)
  assert.ok(bottomEdge.dy < 0)
})
