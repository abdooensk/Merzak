'use client'

import {useLayoutEffect, useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {
  CLINIC_JOURNEY_SCENES,
  getApprovedAssetById,
  type ClinicJourneyConfig,
  type Locale,
} from '@/lib/journey/config'
import {useMotion} from '@/lib/motion/context'
import {getMaskClipFrom, getMaskClipTo, registerMotionPlugins} from '@/lib/motion/primitives'
import {useStudioConfig} from '@/lib/studio/config-context'

const MATERIAL_SWATCHES = [
  {hex: '#F6F2EA', en: 'Warm Ivory Plaster', fr: 'Enduit ivoire chaud', ar: 'جدار عاجي دافئ'},
  {hex: '#B38A50', en: 'Honey Oak Timber', fr: 'Chêne miel sculpté', ar: 'خشب بلوط عسلي'},
  {hex: '#805333', en: 'Cognac Leather', fr: 'Cuir cognac', ar: 'جلد كونياك'},
  {hex: '#35452C', en: 'Botanical Green', fr: 'Vert botanique', ar: 'أخضر نباتي'},
] as const

export function ClinicJourney({
  locale,
  configOverride,
}: {
  locale: Locale
  configOverride?: ClinicJourneyConfig
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const {prefersReducedMotion} = useMotion()
  const {clinicJourney} = useStudioConfig()
  const config = configOverride ?? clinicJourney
  const isRtl = locale === 'ar'

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion) return
    registerMotionPlugins()

    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        const scenes = root.querySelectorAll<HTMLElement>('[data-journey-scene]')

        scenes.forEach((scene) => {
          const masks = scene.querySelectorAll<HTMLElement>('[data-journey-mask]')
          const copies = scene.querySelectorAll<HTMLElement>('[data-journey-copy]')
          const parallaxEls = scene.querySelectorAll<HTMLElement>('[data-journey-parallax]')
          const rail = scene.querySelector<HTMLElement>('[data-journey-rail]')

          if (masks.length > 0) {
            gsap.fromTo(
              masks,
              {clipPath: getMaskClipFrom(config.maskDirection, isRtl)},
              {
                clipPath: getMaskClipTo(),
                duration: config.maskDuration,
                ease: config.sceneEase,
                stagger: config.stagger,
                clearProps: 'clipPath',
                scrollTrigger: {
                  trigger: scene,
                  start: 'top 78%',
                  once: true,
                },
              }
            )
          }

          if (copies.length > 0) {
            gsap.fromTo(
              copies,
              {opacity: 0, y: 28},
              {
                opacity: 1,
                y: 0,
                duration: config.sceneTransitionDuration,
                ease: config.sceneEase,
                stagger: config.stagger,
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: scene,
                  start: 'top 76%',
                  once: true,
                },
              }
            )
          }

          if (config.parallaxIntensity > 0) {
            parallaxEls.forEach((el, idx) => {
              const dir = idx % 2 === 0 ? 1 : -0.65
              gsap.fromTo(
                el,
                {yPercent: -config.parallaxIntensity * 0.45 * dir},
                {
                  yPercent: config.parallaxIntensity * 0.55 * dir,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: scene,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                }
              )
            })
          }

          if (rail) {
            gsap.fromTo(
              rail,
              {scaleY: 0},
              {
                scaleY: 1,
                ease: 'none',
                transformOrigin: 'top center',
                scrollTrigger: {
                  trigger: scene,
                  start: 'top 80%',
                  end: 'bottom 40%',
                  scrub: true,
                },
              }
            )
          }
        })
      }, root)
    } catch {
      root
        .querySelectorAll<HTMLElement>('[data-journey-mask], [data-journey-copy]')
        .forEach((el) => {
          el.style.opacity = '1'
          el.style.transform = 'none'
          el.style.clipPath = 'none'
        })
    }

    ScrollTrigger.refresh()
    return () => {
      ctx?.revert()
    }
  }, [config, isRtl, prefersReducedMotion])

  const s1 = CLINIC_JOURNEY_SCENES[0]
  const s2 = CLINIC_JOURNEY_SCENES[1]
  const s3 = CLINIC_JOURNEY_SCENES[2]
  const s4 = CLINIC_JOURNEY_SCENES[3]
  const s5 = CLINIC_JOURNEY_SCENES[4]

  const a1 = getApprovedAssetById(s1.primaryAssetId)
  const a2 = getApprovedAssetById(s2.primaryAssetId)
  const a2b = s2.secondaryAssetId ? getApprovedAssetById(s2.secondaryAssetId) : null
  const a3 = getApprovedAssetById(s3.primaryAssetId)
  const a3b = s3.secondaryAssetId ? getApprovedAssetById(s3.secondaryAssetId) : null
  const a4 = getApprovedAssetById(s4.primaryAssetId)
  const a4b = s4.secondaryAssetId ? getApprovedAssetById(s4.secondaryAssetId) : null
  const a5 = getApprovedAssetById(s5.primaryAssetId)

  return (
    <div ref={rootRef} className="mz-journey" id="spaces">
      {/* SCENE 01 — THE ARRIVAL (Reception) */}
      <section
        className="mz-scene mz-scene--arrival"
        data-journey-scene="arrival"
        data-contrast-surface="arrival"
        data-surface-color="#F6F2EA"
        data-surface-label="01 The Arrival (Warm Ivory)"
      >
        <div className="mz-scene-inner mz-arrival-grid">
          <div className="mz-arrival-copy">
            <div className="mz-scene-meta" data-journey-copy>
              <span className="mz-scene-num num-tabular">{s1.index}</span>
              <span className="mz-scene-rule" aria-hidden="true" />
              <span className="mz-scene-kicker">{s1.label[locale]}</span>
            </div>
            <h2 className="mz-scene-title" data-journey-copy>
              {s1.title[locale]}
            </h2>
            <p className="mz-scene-body" data-journey-copy>
              {s1.body[locale]}
            </p>
            <p className="mz-scene-detail" data-journey-copy>
              {s1.detail[locale]}
            </p>
          </div>

          <figure className="mz-arrival-media" data-journey-mask>
            <div className="mz-media-clip">
              {a1 ? (
                <div className="mz-media-parallax" data-journey-parallax>
                  <img
                    src={a1.src}
                    alt={a1.alt[locale]}
                    referrerPolicy="no-referrer"
                    style={{objectPosition: s1.primaryCrop}}
                    className="mz-media-img"
                  />
                </div>
              ) : null}
            </div>
            <figcaption className="mz-media-cap">{a1?.title[locale]}</figcaption>
          </figure>
        </div>
      </section>

      {/* SCENE 02 — THE ATMOSPHERE (Waiting Lounge) */}
      <section
        className="mz-scene mz-scene--atmosphere"
        data-journey-scene="atmosphere"
        data-contrast-surface="atmosphere"
        data-surface-color="#29231E"
        data-surface-label="02 The Atmosphere (Espresso)"
      >
        <div className="mz-scene-inner mz-atmosphere-grid">
          <figure className="mz-atmosphere-primary" data-journey-mask>
            <div className="mz-media-clip mz-media-clip--wide">
              {a2 ? (
                <div className="mz-media-parallax" data-journey-parallax>
                  <img
                    src={a2.src}
                    alt={a2.alt[locale]}
                    referrerPolicy="no-referrer"
                    style={{objectPosition: s2.primaryCrop}}
                    className="mz-media-img"
                  />
                </div>
              ) : null}
            </div>
            <figcaption className="mz-media-cap mz-media-cap--light">
              {a2?.title[locale]}
            </figcaption>
          </figure>

          <div className="mz-atmosphere-aside">
            <div className="mz-scene-meta mz-scene-meta--light" data-journey-copy>
              <span className="mz-scene-num num-tabular">{s2.index}</span>
              <span className="mz-scene-rule" aria-hidden="true" />
              <span className="mz-scene-kicker">{s2.label[locale]}</span>
            </div>
            <h2 className="mz-scene-title mz-scene-title--light" data-journey-copy>
              {s2.title[locale]}
            </h2>
            <p className="mz-scene-body mz-scene-body--light" data-journey-copy>
              {s2.body[locale]}
            </p>
            <p className="mz-scene-detail mz-scene-detail--light" data-journey-copy>
              {s2.detail[locale]}
            </p>

            {a2b ? (
              <figure className="mz-atmosphere-inset" data-journey-mask>
                <div className="mz-media-clip mz-media-clip--portrait">
                  <div className="mz-media-parallax" data-journey-parallax>
                    <img
                      src={a2b.src}
                      alt={a2b.alt[locale]}
                      referrerPolicy="no-referrer"
                      style={{objectPosition: s2.secondaryCrop}}
                      className="mz-media-img"
                    />
                  </div>
                </div>
              </figure>
            ) : null}
          </div>
        </div>
      </section>

      {/* SCENE 03 — THE JOURNEY (Corridors) */}
      <section
        className="mz-scene mz-scene--corridors"
        data-journey-scene="corridors"
        data-contrast-surface="corridors"
        data-surface-color="#EAE1D4"
        data-surface-label="03 The Journey (Soft Sand)"
      >
        <div className="mz-scene-inner">
          <header className="mz-corridors-head">
            <div className="mz-scene-meta" data-journey-copy>
              <span className="mz-scene-num num-tabular">{s3.index}</span>
              <span className="mz-scene-rule" aria-hidden="true" />
              <span className="mz-scene-kicker">{s3.label[locale]}</span>
            </div>
            <h2 className="mz-scene-title mz-corridors-title" data-journey-copy>
              {s3.title[locale]}
            </h2>
            <p className="mz-scene-body" data-journey-copy>
              {s3.body[locale]}
            </p>
          </header>

          <div className="mz-corridors-stage">
            <span className="mz-corridor-rail" aria-hidden="true">
              <span className="mz-corridor-rail-fill" data-journey-rail />
            </span>

            <figure className="mz-corridor-left" data-journey-mask>
              <div className="mz-media-clip mz-media-clip--tall">
                {a3 ? (
                  <div className="mz-media-parallax" data-journey-parallax>
                    <img
                      src={a3.src}
                      alt={a3.alt[locale]}
                      referrerPolicy="no-referrer"
                      style={{objectPosition: s3.primaryCrop}}
                      className="mz-media-img"
                    />
                  </div>
                ) : null}
              </div>
              <figcaption className="mz-media-cap">{a3?.title[locale]}</figcaption>
            </figure>

            <figure className="mz-corridor-right" data-journey-mask>
              <div className="mz-media-clip mz-media-clip--editorial">
                {a3b ? (
                  <div className="mz-media-parallax" data-journey-parallax>
                    <img
                      src={a3b.src}
                      alt={a3b.alt[locale]}
                      referrerPolicy="no-referrer"
                      style={{objectPosition: s3.secondaryCrop}}
                      className="mz-media-img"
                    />
                  </div>
                ) : null}
              </div>
              <figcaption className="mz-media-cap">{a3b?.title[locale]}</figcaption>
              <p className="mz-scene-detail mz-corridor-detail" data-journey-copy>
                {s3.detail[locale]}
              </p>
            </figure>
          </div>
        </div>
      </section>

      {/* SCENE 04 — THE DETAILS (Architectural Materials & Decorations) */}
      <section
        className="mz-scene mz-scene--details"
        data-journey-scene="details"
        data-contrast-surface="details"
        data-surface-color="#F6F2EA"
        data-surface-label="04 The Details (Warm Ivory)"
      >
        <div className="mz-scene-inner mz-details-grid">
          <div className="mz-details-copy">
            <div className="mz-scene-meta" data-journey-copy>
              <span className="mz-scene-num num-tabular">{s4.index}</span>
              <span className="mz-scene-rule" aria-hidden="true" />
              <span className="mz-scene-kicker">{s4.label[locale]}</span>
            </div>
            <h2 className="mz-scene-title" data-journey-copy>
              {s4.title[locale]}
            </h2>
            <p className="mz-scene-body" data-journey-copy>
              {s4.body[locale]}
            </p>

            <div className="mz-materials-list" data-journey-copy>
              {MATERIAL_SWATCHES.map((swatch) => (
                <div key={swatch.hex} className="mz-material-item">
                  <span
                    className="mz-material-swatch"
                    style={{backgroundColor: swatch.hex}}
                    aria-hidden="true"
                  />
                  <span className="mz-material-name">{swatch[locale]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mz-details-pair">
            <figure className="mz-detail-main" data-journey-mask>
              <div className="mz-media-clip mz-media-clip--portrait">
                {a4 ? (
                  <div className="mz-media-parallax" data-journey-parallax>
                    <img
                      src={a4.src}
                      alt={a4.alt[locale]}
                      referrerPolicy="no-referrer"
                      style={{objectPosition: s4.primaryCrop}}
                      className="mz-media-img"
                    />
                  </div>
                ) : null}
              </div>
              <figcaption className="mz-media-cap">{a4?.title[locale]}</figcaption>
            </figure>

            <figure className="mz-detail-sub" data-journey-mask>
              <div className="mz-media-clip mz-media-clip--square">
                {a4b ? (
                  <div className="mz-media-parallax" data-journey-parallax>
                    <img
                      src={a4b.src}
                      alt={a4b.alt[locale]}
                      referrerPolicy="no-referrer"
                      style={{objectPosition: s4.secondaryCrop}}
                      className="mz-media-img"
                    />
                  </div>
                ) : null}
              </div>
              <figcaption className="mz-media-cap">{a4b?.title[locale]}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SCENE 05 — THE CLINICAL SPACES (Treatment Rooms) */}
      <section
        className="mz-scene mz-scene--clinical"
        data-journey-scene="clinical"
        data-contrast-surface="clinical"
        data-surface-color="#FCFAF6"
        data-surface-label="05 The Clinical Spaces (Porcelain)"
      >
        <div className="mz-scene-inner mz-clinical-grid">
          <figure className="mz-clinical-media" data-journey-mask>
            <div className="mz-media-clip mz-media-clip--editorial">
              {a5 ? (
                <div className="mz-media-parallax" data-journey-parallax>
                  <img
                    src={a5.src}
                    alt={a5.alt[locale]}
                    referrerPolicy="no-referrer"
                    style={{objectPosition: s5.primaryCrop}}
                    className="mz-media-img"
                  />
                </div>
              ) : null}
            </div>
            <figcaption className="mz-media-cap">{s5.detail[locale]}</figcaption>
          </figure>

          <div className="mz-clinical-copy">
            <div className="mz-scene-meta" data-journey-copy>
              <span className="mz-scene-num num-tabular">{s5.index}</span>
              <span className="mz-scene-rule" aria-hidden="true" />
              <span className="mz-scene-kicker">{s5.label[locale]}</span>
            </div>
            <h2 className="mz-scene-title" data-journey-copy>
              {s5.title[locale]}
            </h2>
            <p className="mz-scene-body" data-journey-copy>
              {s5.body[locale]}
            </p>
            {s5.privacyNote ? (
              <p className="mz-clinical-note" data-journey-copy>
                {s5.privacyNote[locale]}
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  )
}
