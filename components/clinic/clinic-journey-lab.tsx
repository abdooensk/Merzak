'use client'

import {useEffect, useRef, useState} from 'react'
import gsap from 'gsap'
import {Check, Copy, Download, RotateCcw, Upload} from 'lucide-react'
import {
  CLINIC_JOURNEY_SCENES,
  DEFAULT_CLINIC_JOURNEY_CONFIG,
  getApprovedAssetById,
  parseClinicJourneyConfig,
  type ClinicJourneyConfig,
  type Locale,
} from '@/lib/journey/config'
import {
  MASK_DIRECTION_OPTIONS,
  MOTION_EASE_OPTIONS,
  type MaskDirection,
  type MotionEase,
} from '@/lib/motion/config'
import {getMaskClipFrom, getMaskClipTo} from '@/lib/motion/primitives'
import {useStudioConfig} from '@/lib/studio/config-context'

export function ClinicJourneyLab({locale}: {locale: Locale}) {
  const {clinicJourney, setClinicJourney, resetClinicJourney} = useStudioConfig()
  const isRtl = locale === 'ar'
  const [activeSceneIndex, setActiveSceneIndex] = useState(0)
  const [parallaxPreview, setParallaxPreview] = useState(50)
  const [replayKey, setReplayKey] = useState(0)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState<{kind: 'ok' | 'err'; text: string} | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  const scene = CLINIC_JOURNEY_SCENES[activeSceneIndex]
  const primaryAsset = getApprovedAssetById(scene.primaryAssetId)
  const secondaryAsset = scene.secondaryAssetId
    ? getApprovedAssetById(scene.secondaryAssetId)
    : null

  useEffect(() => {
    const root = previewRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const masks = root.querySelectorAll<HTMLElement>('[data-jlab-mask]')
      const copies = root.querySelectorAll<HTMLElement>('[data-jlab-copy]')

      gsap.fromTo(
        masks,
        {clipPath: getMaskClipFrom(clinicJourney.maskDirection, isRtl)},
        {
          clipPath: getMaskClipTo(),
          duration: clinicJourney.maskDuration,
          ease: clinicJourney.sceneEase,
          stagger: clinicJourney.stagger,
          clearProps: 'clipPath',
        }
      )

      gsap.fromTo(
        copies,
        {opacity: 0, y: 24},
        {
          opacity: 1,
          y: 0,
          duration: clinicJourney.sceneTransitionDuration,
          ease: clinicJourney.sceneEase,
          stagger: clinicJourney.stagger,
          clearProps: 'transform,opacity',
        }
      )
    }, root)

    return () => ctx.revert()
  }, [activeSceneIndex, replayKey, clinicJourney, isRtl])

  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(t)
  }, [notice])

  const update = <K extends keyof ClinicJourneyConfig>(
    key: K,
    value: ClinicJourneyConfig[K]
  ) => {
    setClinicJourney({...clinicJourney, [key]: value})
  }

  const handleCopyJson = async () => {
    const json = JSON.stringify(clinicJourney, null, 2)
    try {
      await navigator.clipboard.writeText(json)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setImportText(json)
      setImportOpen(true)
    }
  }

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(clinicJourney, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'merzak-clinic-journey.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    try {
      const parsed = parseClinicJourneyConfig(
        JSON.parse(importText),
        DEFAULT_CLINIC_JOURNEY_CONFIG
      )
      if (!parsed) {
        setNotice({kind: 'err', text: 'Invalid ClinicJourneyConfig JSON payload.'})
        return
      }
      setClinicJourney(parsed)
      setImportOpen(false)
      setImportText('')
      setNotice({kind: 'ok', text: 'Scene transition settings applied live to homepage.'})
    } catch {
      setNotice({kind: 'err', text: 'Could not parse JSON. Verify syntax.'})
    }
  }

  const handleReset = () => {
    resetClinicJourney()
    setParallaxPreview(50)
    setNotice({kind: 'ok', text: 'Journey motion reset to defaults.'})
  }

  const shiftY = ((parallaxPreview - 50) / 50) * clinicJourney.parallaxIntensity

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="flex min-w-0 flex-col gap-4">
        {/* Scene Selector Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border border-[var(--border-hairline)] bg-[var(--porcelain)] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {CLINIC_JOURNEY_SCENES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSceneIndex(idx)}
                className={`border px-2.5 py-1.5 text-[11.5px] whitespace-nowrap transition-colors ${
                  idx === activeSceneIndex
                    ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
                }`}
              >
                <span className="num-tabular opacity-70">{item.index}</span>{' '}
                {item.label[locale]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="border border-[var(--espresso)] bg-[var(--espresso)] px-2.5 py-1.5 text-[11.5px] whitespace-nowrap text-[var(--porcelain)] hover:bg-[var(--cognac-leather)]"
            >
              Replay
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'Copied' : 'Export'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
            >
              <Download size={13} />
            </button>
            <button
              type="button"
              onClick={() => setImportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
            >
              <Upload size={13} />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--cognac-leather)]"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>

        {notice ? (
          <div
            role="status"
            className={`border-s-2 px-4 py-2 text-xs ${
              notice.kind === 'err'
                ? 'border-[var(--cognac-leather)] bg-[var(--surface-sand-soft)] text-[var(--cognac-leather)]'
                : 'border-[var(--botanical-green)] bg-[var(--porcelain)] text-[var(--espresso)]'
            }`}
          >
            {notice.text}
          </div>
        ) : null}

        {importOpen ? (
          <div className="border border-[var(--border-hairline-strong)] bg-[var(--porcelain)] p-4">
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={5}
              placeholder="Paste ClinicJourneyConfig JSON…"
              className="w-full border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-3 font-mono text-xs text-[var(--espresso)]"
            />
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="border border-[var(--border-hairline)] px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="bg-[var(--espresso)] px-3 py-1.5 text-xs text-[var(--porcelain)]"
              >
                Apply JSON
              </button>
            </div>
          </div>
        ) : null}

        {/* Live Scene Preview Frame */}
        <div
          ref={previewRef}
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`grid min-h-[430px] grid-cols-1 gap-8 border border-[var(--border-hairline-strong)] p-7 md:grid-cols-12 md:items-center ${
            scene.surface === 'espresso'
              ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
              : scene.surface === 'sand'
                ? 'bg-[var(--surface-sand-soft)] text-[var(--espresso)]'
                : scene.surface === 'porcelain'
                  ? 'bg-[var(--porcelain)] text-[var(--espresso)]'
                  : 'bg-[var(--warm-ivory)] text-[var(--espresso)]'
          }`}
        >
          <div className="flex flex-col gap-4 md:col-span-5">
            <div className="flex items-center gap-3" data-jlab-copy>
              <span className="num-tabular text-xs text-[var(--champagne-gold)]">
                {scene.index}
              </span>
              <span className="h-px w-8 bg-[var(--champagne-gold)]" />
              <span className="text-[11px] uppercase tracking-[0.14em] opacity-80">
                {scene.label[locale]}
              </span>
            </div>
            <h3 data-jlab-copy className="mz-jlab-title">
              {scene.title[locale]}
            </h3>
            <p data-jlab-copy className="m-0 text-xs leading-relaxed opacity-80">
              {scene.body[locale]}
            </p>
            <p
              data-jlab-copy
              className="m-0 border-t border-current/15 pt-3 text-[11px] opacity-65"
            >
              {scene.detail[locale]}
            </p>
            {scene.privacyNote ? (
              <p
                data-jlab-copy
                className="m-0 border-s border-[var(--champagne-gold)] ps-3 text-[11px] text-[var(--cognac-leather)]"
              >
                {scene.privacyNote[locale]}
              </p>
            ) : null}
          </div>

          <div
            className={`grid gap-4 md:col-span-7 ${
              secondaryAsset ? 'grid-cols-12 items-end' : 'grid-cols-1'
            }`}
          >
            {primaryAsset ? (
              <div
                data-jlab-mask
                className={`overflow-hidden ${
                  secondaryAsset ? 'col-span-7' : 'col-span-1'
                }`}
              >
                <div className="aspect-[5/4] w-full overflow-hidden">
                  <img
                    src={primaryAsset.src}
                    alt={primaryAsset.alt[locale]}
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: scene.primaryCrop,
                      transform: `scale(1.12) translate3d(0, ${shiftY}%, 0)`,
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            ) : null}

            {secondaryAsset ? (
              <div data-jlab-mask className="col-span-5 overflow-hidden">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={secondaryAsset.src}
                    alt={secondaryAsset.alt[locale]}
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: scene.secondaryCrop ?? 'center',
                      transform: `scale(1.12) translate3d(0, ${-shiftY * 0.7}%, 0)`,
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Simulated Scroll Scrub Strip */}
        <div className="border border-[var(--border-hairline)] bg-[var(--porcelain)] p-4">
          <label className="block">
            <span className="mb-1.5 flex items-center justify-between text-xs text-[var(--ink-secondary)]">
              <span>Simulated Scroll Parallax Position</span>
              <span className="num-tabular font-medium text-[var(--espresso)]">
                {parallaxPreview}%
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={parallaxPreview}
              onChange={(e) => setParallaxPreview(parseFloat(e.target.value))}
              className="w-full cursor-pointer accent-[var(--champagne-gold)]"
            />
          </label>
        </div>
      </section>

      {/* Controls Sidebar */}
      <aside className="flex flex-col gap-4 border border-[var(--border-hairline)] bg-[var(--porcelain)] p-5">
        <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
          Scene Transitions & Masking
        </h3>
        <JourneySlider
          label="Copy Transition Duration"
          value={clinicJourney.sceneTransitionDuration}
          min={0.25}
          max={2.2}
          step={0.05}
          unit="s"
          onChange={(v) => update('sceneTransitionDuration', v)}
        />
        <JourneySlider
          label="Mask Reveal Duration"
          value={clinicJourney.maskDuration}
          min={0.3}
          max={2.5}
          step={0.05}
          unit="s"
          onChange={(v) => update('maskDuration', v)}
        />
        <JourneySlider
          label="Stagger Delay"
          value={clinicJourney.stagger}
          min={0}
          max={0.4}
          step={0.02}
          unit="s"
          onChange={(v) => update('stagger', v)}
        />
        <JourneySlider
          label="Scroll Parallax Intensity"
          value={clinicJourney.parallaxIntensity}
          min={0}
          max={24}
          step={1}
          unit="%"
          onChange={(v) => update('parallaxIntensity', v)}
        />

        <label className="block">
          <span className="mb-1.5 block text-xs text-[var(--ink-secondary)]">
            Mask Direction
          </span>
          <select
            value={clinicJourney.maskDirection}
            onChange={(e) => update('maskDirection', e.target.value as MaskDirection)}
            className="w-full border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)] px-2.5 py-1.5 text-xs text-[var(--espresso)]"
          >
            {MASK_DIRECTION_OPTIONS.map((dir) => (
              <option key={dir} value={dir}>
                {dir}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs text-[var(--ink-secondary)]">
            Easing Curve
          </span>
          <select
            value={clinicJourney.sceneEase}
            onChange={(e) => update('sceneEase', e.target.value as MotionEase)}
            className="w-full border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)] px-2.5 py-1.5 text-xs text-[var(--espresso)]"
          >
            {MOTION_EASE_OPTIONS.map((ease) => (
              <option key={ease} value={ease}>
                {ease}
              </option>
            ))}
          </select>
        </label>

        <div className="arch-rule" />

        <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
          All five scenes use approved public clinic photographs only. Private clinical photographs remain unpublished.
        </p>

        <pre className="max-h-40 overflow-auto border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-2.5 font-mono text-[10px] leading-relaxed text-[var(--ink-secondary)]">
          {JSON.stringify(clinicJourney, null, 2)}
        </pre>
      </aside>
    </div>
  )
}

function JourneySlider({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  onChange: (value: number) => void
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-xs text-[var(--ink-secondary)]">
        <span>{label}</span>
        <span className="num-tabular font-medium text-[var(--espresso)]">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full cursor-pointer accent-[var(--champagne-gold)]"
      />
    </label>
  )
}
