import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CLINIC_JOURNEY_SCENES,
  DEFAULT_CLINIC_JOURNEY_CONFIG,
  getApprovedAssetById,
  parseClinicJourneyConfig,
} from './config'

test('parseClinicJourneyConfig validates and clamps parameters', () => {
  const parsed = parseClinicJourneyConfig({
    sceneTransitionDuration: 99,
    sceneEase: 'expo.out',
    parallaxIntensity: -5,
    maskDirection: 'start',
    maskDuration: 0.01,
    stagger: 2,
  })

  assert.ok(parsed)
  assert.equal(parsed.sceneTransitionDuration, 2.2)
  assert.equal(parsed.sceneEase, 'expo.out')
  assert.equal(parsed.parallaxIntensity, 0)
  assert.equal(parsed.maskDirection, 'start')
  assert.equal(parsed.maskDuration, 0.3)
  assert.equal(parsed.stagger, 0.4)
})

test('parseClinicJourneyConfig falls back on unknown easing or mask direction', () => {
  const parsed = parseClinicJourneyConfig({
    sceneEase: 'bogus',
    maskDirection: 'diagonal',
  })
  assert.ok(parsed)
  assert.equal(parsed.sceneEase, DEFAULT_CLINIC_JOURNEY_CONFIG.sceneEase)
  assert.equal(parsed.maskDirection, DEFAULT_CLINIC_JOURNEY_CONFIG.maskDirection)
})

test('all 5 architectural journey scenes reference strictly approved public clinic assets', () => {
  assert.equal(CLINIC_JOURNEY_SCENES.length, 5)
  for (const scene of CLINIC_JOURNEY_SCENES) {
    const primary = getApprovedAssetById(scene.primaryAssetId)
    assert.ok(primary, `Scene ${scene.id} primary asset ${scene.primaryAssetId} must be public`)
    assert.equal(primary.publicAllowed, true)
    assert.ok(!primary.src.includes('IMG_3448'))
    assert.ok(!primary.src.includes('IMG_3478'))
    assert.ok(!primary.src.includes('clinic-interior.png'))

    if (scene.secondaryAssetId) {
      const secondary = getApprovedAssetById(scene.secondaryAssetId)
      assert.ok(
        secondary,
        `Scene ${scene.id} secondary asset ${scene.secondaryAssetId} must be public`
      )
      assert.equal(secondary.publicAllowed, true)
      assert.ok(!secondary.src.includes('IMG_3448'))
      assert.ok(!secondary.src.includes('IMG_3478'))
    }
  }
})

test('getApprovedAssetById blocks unpublished private clinical photos', () => {
  assert.equal(getApprovedAssetById('img-3448'), null)
  assert.equal(getApprovedAssetById('img-3478'), null)
})
