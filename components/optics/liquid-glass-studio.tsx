'use client'

import {useEffect, useMemo, useRef, useState, type PointerEventHandler} from 'react'
import {ArrowUpRight, Check, Copy, Download, Menu, RotateCcw, Upload} from 'lucide-react'
import {PROVISIONAL_HERO_ASSET} from '@/lib/assets/clinic-media'
import {
  DEFAULT_LIQUID_GLASS_CONFIG,
  LIQUID_EASE_OPTIONS,
  computeOpticalFilterParams,
  parseLiquidGlassConfig,
  type LiquidEase,
  type LiquidGlassConfig,
} from '@/lib/optics/config'
import {
  ADAPTIVE_EASE_OPTIONS,
  parseHexToRgb,
  resolveAdaptiveContrast,
  type AdaptiveContrastConfig,
  type AdaptiveEase,
  type AdaptiveOverride,
  type RgbColor,
} from '@/lib/optics/contrast'
import {supportsBackdropSvgFilter} from '@/lib/optics/displacement-map'
import {MERZAK_THEME_COLORS} from '@/lib/brand/merzak-paths'
import {useStudioConfig} from '@/lib/studio/config-context'
import {MerzakLogo} from '@/components/brand/merzak-logo'
import {LiquidGlass, LiquidGlassButton} from './liquid-glass'

type Locale = 'ar' | 'fr' | 'en'
type CalibrationSurface =
  | 'grid'
  | 'dark-photo'
  | 'light-photo'
  | 'ivory'
  | 'espresso'
  | 'beige'
  | 'mixed'
  | 'typography'
  | 'brass'

const SURFACE_META: Record<
  CalibrationSurface,
  {
    label: string
    sectionId: string
    sectionLabel: string
    backdropRgb: RgbColor
    zoneBackdrops?: {brand: RgbColor; nav: RgbColor; actions: RgbColor}
    isMixed?: boolean
    method: 'image-canvas' | 'section-metadata' | 'mixed-blend'
  }
> = {
  grid: {
    label: 'Optical Grid',
    sectionId: 'studio-grid',
    sectionLabel: 'Optical Calibration Grid',
    backdropRgb: parseHexToRgb('#F6F2EA'),
    method: 'section-metadata',
  },
  'dark-photo': {
    label: 'Dark Photo',
    sectionId: 'studio-dark-photo',
    sectionLabel: 'Dark Clinic Photography',
    backdropRgb: parseHexToRgb('#3D3025'),
    method: 'image-canvas',
  },
  'light-photo': {
    label: 'Light Photo',
    sectionId: 'studio-light-photo',
    sectionLabel: 'Bright Clinic Photography',
    backdropRgb: parseHexToRgb('#DED5C7'),
    method: 'image-canvas',
  },
  ivory: {
    label: 'Warm Ivory',
    sectionId: 'studio-ivory',
    sectionLabel: 'Warm Ivory (#F6F2EA)',
    backdropRgb: parseHexToRgb('#F6F2EA'),
    method: 'section-metadata',
  },
  espresso: {
    label: 'Espresso',
    sectionId: 'studio-espresso',
    sectionLabel: 'Espresso (#29231E)',
    backdropRgb: parseHexToRgb('#29231E'),
    method: 'section-metadata',
  },
  beige: {
    label: 'Soft Beige',
    sectionId: 'studio-beige',
    sectionLabel: 'Soft Sand Beige (#E8DFD2)',
    backdropRgb: parseHexToRgb('#E8DFD2'),
    method: 'section-metadata',
  },
  mixed: {
    label: 'Mixed Surface',
    sectionId: 'studio-mixed',
    sectionLabel: 'Mixed Dark Photo + Warm Ivory',
    backdropRgb: {r: 140, g: 128, b: 112},
    zoneBackdrops: {
      brand: parseHexToRgb('#3A2E23'),
      nav: {r: 140, g: 128, b: 112},
      actions: parseHexToRgb('#F6F2EA'),
    },
    isMixed: true,
    method: 'mixed-blend',
  },
  typography: {
    label: 'Typography',
    sectionId: 'studio-typo',
    sectionLabel: 'Typography Grid',
    backdropRgb: parseHexToRgb('#F4EFE6'),
    method: 'section-metadata',
  },
  brass: {
    label: 'Warm Brass',
    sectionId: 'studio-brass',
    sectionLabel: 'Warm Brass Lines',
    backdropRgb: parseHexToRgb('#E9DEC9'),
    method: 'section-metadata',
  },
}

export function LiquidGlassStudio({locale}: {locale: Locale}) {
  const {liquidGlass, setLiquidGlass, resetLiquidGlass, contrastSnapshot} =
    useStudioConfig()
  const [surface, setSurface] = useState<CalibrationSurface>('grid')
  const [svgSupported, setSvgSupported] = useState(false)
  const [probePos, setProbePos] = useState<{x: number; y: number}>({x: 50, y: 58})
  const [dragging, setDragging] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState<{kind: 'ok' | 'err'; text: string} | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSvgSupported(supportsBackdropSvgFilter())
  }, [])

  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(t)
  }, [notice])

  const adaptive = liquidGlass.adaptiveContrast
  const optical = computeOpticalFilterParams(liquidGlass)
  const meta = SURFACE_META[surface]

  const previewContrast = useMemo(
    () =>
      resolveAdaptiveContrast({
        sectionId: meta.sectionId,
        sectionLabel: meta.sectionLabel,
        backdropRgb: meta.backdropRgb,
        zoneBackdrops: meta.zoneBackdrops,
        previousTheme: 'light',
        config: adaptive,
        method: meta.method,
        isMixed: meta.isMixed,
      }),
    [adaptive, meta]
  )

  const isLightFg = previewContrast.activeTheme === 'light'
  const brandTheme = previewContrast.zoneThemes.brand
  const navFg =
    previewContrast.zoneThemes.nav === 'light'
      ? adaptive.lightForeground
      : adaptive.darkForeground
  const actionsTheme = previewContrast.zoneThemes.actions
  const actionsFg =
    actionsTheme === 'light' ? adaptive.lightForeground : adaptive.darkForeground

  const update = <K extends keyof LiquidGlassConfig>(
    key: K,
    value: LiquidGlassConfig[K]
  ) => {
    setLiquidGlass({
      ...liquidGlass,
      [key]: value,
    })
  }

  const updateAdaptive = <K extends keyof AdaptiveContrastConfig>(
    key: K,
    value: AdaptiveContrastConfig[K]
  ) => {
    setLiquidGlass({
      ...liquidGlass,
      adaptiveContrast: {
        ...liquidGlass.adaptiveContrast,
        [key]: value,
      },
    })
  }

  const moveProbe = (clientX: number, clientY: number) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const x = Math.max(14, Math.min(86, ((clientX - rect.left) / Math.max(1, rect.width)) * 100))
    const y = Math.max(24, Math.min(82, ((clientY - rect.top) / Math.max(1, rect.height)) * 100))
    setProbePos({x, y})
  }

  const onStagePointerDown: PointerEventHandler<HTMLDivElement> = (e) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    moveProbe(e.clientX, e.clientY)
  }

  const onStagePointerMove: PointerEventHandler<HTMLDivElement> = (e) => {
    if (!dragging) return
    moveProbe(e.clientX, e.clientY)
  }

  const onStagePointerUp: PointerEventHandler<HTMLDivElement> = () => {
    setDragging(false)
  }

  const handleCopyJson = async () => {
    const json = JSON.stringify(liquidGlass, null, 2)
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
    const json = JSON.stringify(liquidGlass, null, 2)
    const blob = new Blob([json], {type: 'application/json'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'merzak-liquid-glass.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    try {
      const parsed = parseLiquidGlassConfig(JSON.parse(importText), DEFAULT_LIQUID_GLASS_CONFIG)
      if (!parsed) {
        setNotice({kind: 'err', text: 'Invalid LiquidGlassConfig JSON payload.'})
        return
      }
      setLiquidGlass(parsed)
      setImportOpen(false)
      setImportText('')
      setNotice({kind: 'ok', text: 'Liquid optics & adaptive contrast applied live.'})
    } catch {
      setNotice({kind: 'err', text: 'Could not parse JSON. Verify syntax.'})
    }
  }

  const handleReset = () => {
    resetLiquidGlass()
    setProbePos({x: 50, y: 58})
    setNotice({kind: 'ok', text: 'Liquid optics and adaptive contrast reset to defaults.'})
  }

  const specimenNavStyle = {
    color: previewContrast.foregroundHex,
    '--mz-logo-wordmark':
      brandTheme === 'light'
        ? adaptive.lightForeground
        : MERZAK_THEME_COLORS.original.wordmark,
    '--mz-logo-subtitle':
      brandTheme === 'light'
        ? MERZAK_THEME_COLORS.light.subtitle
        : MERZAK_THEME_COLORS.original.subtitle,
    '--mz-logo-line':
      brandTheme === 'light'
        ? MERZAK_THEME_COLORS.light.lines
        : MERZAK_THEME_COLORS.original.lines,
    '--lg-adaptive-bg': `rgba(${previewContrast.tintRgb.r}, ${previewContrast.tintRgb.g}, ${previewContrast.tintRgb.b}, ${previewContrast.adaptiveTintAlpha.toFixed(3)})`,
    '--lg-adaptive-border': isLightFg
      ? 'rgba(252, 250, 246, 0.30)'
      : 'rgba(41, 35, 30, 0.16)',
    '--lg-adaptive-shadow': isLightFg
      ? '0 12px 38px rgba(41, 35, 30, 0.28)'
      : '0 12px 34px rgba(41, 35, 30, 0.14)',
    transition: `background-color ${adaptive.transitionDuration}s ease-out, border-color ${adaptive.transitionDuration}s ease-out, color ${adaptive.transitionDuration}s ease-out`,
  } as React.CSSProperties

  const surfaceButtons: CalibrationSurface[] = [
    'grid',
    'dark-photo',
    'light-photo',
    'ivory',
    'espresso',
    'beige',
    'mixed',
    'typography',
    'brass',
  ]

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
      {/* Calibration Stage Column */}
      <section className="flex min-w-0 flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--porcelain)] px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {surfaceButtons.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSurface(key)}
                className={`border px-2.5 py-1.5 text-[11px] transition-colors ${
                  surface === key
                    ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
                }`}
              >
                {SURFACE_META[key].label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] hover:border-[var(--champagne-gold)]"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'Copied' : 'Export JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] hover:border-[var(--champagne-gold)]"
            >
              <Download size={13} />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => setImportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] hover:border-[var(--champagne-gold)]"
            >
              <Upload size={13} />
              <span>Import</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--cognac-leather)] hover:border-[var(--cognac-leather)]"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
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
              placeholder="Paste LiquidGlassConfig JSON…"
              className="w-full border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-3 font-mono text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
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

        {/* Interactive Optical Calibration Stage */}
        <div
          ref={stageRef}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerUp}
          className={`mz-cal-stage mz-cal-stage--${surface} select-none`}
        >
          {surface === 'dark-photo' ? (
            <>
              <img
                src={PROVISIONAL_HERO_ASSET.src}
                alt={PROVISIONAL_HERO_ASSET.alt[locale]}
                referrerPolicy="no-referrer"
                className="mz-cal-photo mz-cal-photo--dark"
                draggable={false}
              />
              <div className="mz-cal-photo-scrim" aria-hidden="true" />
            </>
          ) : null}

          {surface === 'light-photo' ? (
            <>
              <img
                src="/assets/aistudio/IMG_3443_59e24e62.webp"
                alt="Bright reception desk architectural photograph"
                referrerPolicy="no-referrer"
                className="mz-cal-photo mz-cal-photo--light"
                draggable={false}
              />
              <div className="mz-cal-photo-wash" aria-hidden="true" />
            </>
          ) : null}

          {surface === 'ivory' ? <div className="mz-cal-solid-bg mz-cal-solid-bg--ivory" aria-hidden="true" /> : null}
          {surface === 'espresso' ? <div className="mz-cal-solid-bg mz-cal-solid-bg--espresso" aria-hidden="true" /> : null}
          {surface === 'beige' ? <div className="mz-cal-solid-bg mz-cal-solid-bg--beige" aria-hidden="true" /> : null}

          {surface === 'mixed' ? (
            <div className="mz-cal-mixed-bg" aria-hidden="true">
              <div className="mz-cal-mixed-half">
                <img
                  src={PROVISIONAL_HERO_ASSET.src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="mz-cal-photo mz-cal-photo--dark"
                  draggable={false}
                />
                <div className="mz-cal-photo-scrim" />
              </div>
              <div className="mz-cal-mixed-half mz-cal-mixed-half--ivory" />
            </div>
          ) : null}

          {surface === 'grid' ? <CalibrationGridPattern /> : null}
          {surface === 'typography' ? <TypographyCalibrationBackground /> : null}
          {surface === 'brass' ? <BrassArchitecturalLines /> : null}

          {/* Floating Adaptive Liquid Navigation Specimen */}
          <div className="mz-cal-nav-row">
            <LiquidGlass
              variant="nav-adaptive"
              radius={999}
              interactive
              className="mz-cal-nav"
              contentClassName="mz-cal-nav-content"
              style={specimenNavStyle}
            >
              <MerzakLogo
                layout="horizontal"
                theme={brandTheme === 'light' ? 'light' : 'original'}
                alt="Merzak Dental Clinic"
                className="mz-cal-logo"
              />
              <div className="mz-cal-nav-links">
                {(
                  [
                    ['Arrival', surface === 'mixed' ? adaptive.lightForeground : navFg],
                    ['Atmosphere', surface === 'mixed' ? adaptive.lightForeground : navFg],
                    ['Corridors', surface === 'mixed' ? adaptive.darkForeground : navFg],
                    ['Details', surface === 'mixed' ? adaptive.darkForeground : navFg],
                  ] as const
                ).map(([label, fg]) => (
                  <span
                    key={label}
                    style={{color: fg, transition: `color ${adaptive.transitionDuration}s ease-out`}}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <div
                className="mz-cal-nav-end"
                style={{color: actionsFg, transition: `color ${adaptive.transitionDuration}s ease-out`}}
              >
                <LiquidGlass
                  variant={actionsTheme === 'light' ? 'lang' : 'lang-scrolled'}
                  radius={999}
                  contentClassName="mz-cal-lang"
                >
                  <span className="is-on">AR</span>
                  <span>FR</span>
                  <span>EN</span>
                </LiquidGlass>
                <LiquidGlass
                  variant={actionsTheme === 'light' ? 'icon' : 'icon-scrolled'}
                  radius={999}
                  interactive
                  contentClassName="mz-cal-icon"
                >
                  <Menu size={15} strokeWidth={1.6} aria-hidden="true" />
                </LiquidGlass>
              </div>
            </LiquidGlass>
          </div>

          {/* Draggable Optical Lens Probe */}
          <div
            className="mz-cal-probe-wrap"
            style={{
              left: `${probePos.x}%`,
              top: `${probePos.y}%`,
            }}
          >
            <LiquidGlass
              variant="probe"
              radius={44}
              interactive
              className="mz-cal-probe"
              contentClassName="mz-cal-probe-content"
              style={{
                background:
                  surface === 'mixed'
                    ? 'rgba(252, 250, 246, 0.42)'
                    : undefined,
                color:
                  surface === 'mixed'
                    ? adaptive.darkForeground
                    : previewContrast.foregroundHex,
                transition: `color ${adaptive.transitionDuration}s ease-out, background-color ${adaptive.transitionDuration}s ease-out`,
              }}
            >
              <span className="mz-cal-probe-title" style={{color: 'inherit'}}>
                {locale === 'ar'
                  ? 'عدسة الانكسار البصري'
                  : locale === 'fr'
                    ? 'Prisme optique'
                    : 'Optical Lens Probe'}
              </span>
              <span
                className="mz-cal-probe-meta num-tabular"
                style={{color: 'inherit', opacity: 0.78}}
              >
                {optical.effectiveScale}px · r {Math.round(liquidGlass.curvature * 100)}%
              </span>
            </LiquidGlass>
          </div>

          {/* Live Hero Button Specimens */}
          <div className="mz-cal-btns">
            <LiquidGlassButton variant="cta-primary" radius={999}>
              <span>Get a ticket</span>
              <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </LiquidGlassButton>
            <LiquidGlassButton
              variant={isLightFg ? 'cta-secondary' : 'lang-scrolled'}
              radius={999}
            >
              <span>Discover the clinic</span>
            </LiquidGlassButton>
          </div>

          <p
            className={`mz-cal-hint ${isLightFg && surface !== 'mixed' ? 'is-light' : 'is-dark'}`}
          >
            Drag anywhere on the stage to slide the optical lens · Changes apply live to the homepage navigation
          </p>
        </div>

        {/* Live Adaptive Contrast Diagnostic Readout */}
        <div className="grid grid-cols-2 gap-3 border border-[var(--border-hairline)] bg-[var(--porcelain)] p-4 sm:grid-cols-3 lg:grid-cols-5">
          <DiagnosticCell label="Preview Section" value={previewContrast.sectionLabel} />
          <DiagnosticCell
            label="Surface Luminance"
            value={`${(previewContrast.surfaceLuminance * 100).toFixed(1)}%`}
            mono
          />
          <DiagnosticCell
            label="Active Theme"
            value={
              previewContrast.activeTheme === 'light'
                ? `Light (${adaptive.lightForeground})`
                : `Dark (${adaptive.darkForeground})`
            }
          />
          <DiagnosticCell
            label="Contrast Ratio"
            value={`${previewContrast.contrastRatio.toFixed(2)}:1 ${
              previewContrast.meetsWcagAa
                ? '· AA'
                : previewContrast.meetsWcagLarge
                  ? '· AA-L'
                  : '· LOW'
            }`}
            mono
            status={
              previewContrast.meetsTarget
                ? 'pass'
                : previewContrast.meetsWcagLarge
                  ? 'warn'
                  : 'fail'
            }
          />
          <DiagnosticCell label="Detection Method" value={previewContrast.method} mono />
        </div>

        {/* Localized Zone & Last Live Page Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--border-hairline)] bg-[var(--porcelain)] px-4 py-2.5 text-[11px] text-[var(--ink-secondary)]">
          <span>
            Engine:{' '}
            <strong className="font-medium text-[var(--espresso)]">
              {svgSupported
                ? 'Native SVG feDisplacementMap'
                : 'Optical fallback (rim + blur)'}
            </strong>{' '}
            · Disp R {optical.redScale}px / G {optical.greenScale}px / B {optical.blueScale}px
          </span>
          <span className="num-tabular text-[var(--ink-muted)]">
            Zones: Brand {previewContrast.zoneThemes.brand} · Nav {previewContrast.zoneThemes.nav} · Actions {previewContrast.zoneThemes.actions}
            {contrastSnapshot.sectionId !== 'hero'
              ? ` · Last page: ${contrastSnapshot.sectionLabel} (${contrastSnapshot.contrastRatio}:1)`
              : ''}
          </span>
        </div>
      </section>

      {/* Controls Sidebar */}
      <aside className="flex max-h-[820px] flex-col gap-4 overflow-y-auto border border-[var(--border-hairline)] bg-[var(--porcelain)] p-5">
        {/* Adaptive Foreground Contrast Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
              Adaptive Contrast
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--espresso)]">
              <input
                type="checkbox"
                checked={adaptive.enabled}
                onChange={(e) => updateAdaptive('enabled', e.target.checked)}
                className="accent-[var(--espresso)]"
              />
              <span>Auto</span>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {(['auto', 'light', 'dark'] as AdaptiveOverride[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => updateAdaptive('override', mode)}
                className={`border py-1 text-[10.5px] uppercase tracking-[0.06em] transition-colors ${
                  adaptive.override === mode
                    ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
                }`}
              >
                {mode === 'auto' ? 'Auto' : mode === 'light' ? 'Light FG' : 'Dark FG'}
              </button>
            ))}
          </div>

          <OpticsSlider
            label="Luminance Threshold"
            value={adaptive.luminanceThreshold}
            min={0.15}
            max={0.75}
            step={0.01}
            onChange={(v) => updateAdaptive('luminanceThreshold', v)}
          />
          <OpticsSlider
            label="Hysteresis Dead Zone"
            value={adaptive.hysteresis}
            min={0.02}
            max={0.22}
            step={0.01}
            onChange={(v) => updateAdaptive('hysteresis', v)}
          />
          <OpticsSlider
            label="Min Contrast Target"
            value={adaptive.minContrastTarget}
            min={3.0}
            max={7.0}
            step={0.1}
            unit=":1"
            onChange={(v) => updateAdaptive('minContrastTarget', v)}
          />
          <OpticsSlider
            label="Adaptive Material Tint"
            value={adaptive.adaptiveTint}
            min={0.04}
            max={0.65}
            step={0.01}
            onChange={(v) => updateAdaptive('adaptiveTint', v)}
          />
          <OpticsSlider
            label="Transition Duration"
            value={adaptive.transitionDuration}
            min={0.1}
            max={0.9}
            step={0.02}
            unit="s"
            onChange={(v) => updateAdaptive('transitionDuration', v)}
          />

          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Light Foreground
              </span>
              <div className="flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--warm-ivory)] px-2 py-1">
                <input
                  type="color"
                  value={adaptive.lightForeground}
                  onChange={(e) => updateAdaptive('lightForeground', e.target.value.toUpperCase())}
                  className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[10px] text-[var(--espresso)]">
                  {adaptive.lightForeground}
                </span>
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-[var(--ink-secondary)]">
                Dark Foreground
              </span>
              <div className="flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--warm-ivory)] px-2 py-1">
                <input
                  type="color"
                  value={adaptive.darkForeground}
                  onChange={(e) => updateAdaptive('darkForeground', e.target.value.toUpperCase())}
                  className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[10px] text-[var(--espresso)]">
                  {adaptive.darkForeground}
                </span>
              </div>
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--ink-secondary)]">
              Contrast Easing (GSAP)
            </span>
            <select
              value={adaptive.transitionEase}
              onChange={(e) => updateAdaptive('transitionEase', e.target.value as AdaptiveEase)}
              className="w-full border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)] px-2.5 py-1.5 text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
            >
              {ADAPTIVE_EASE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="arch-rule" />

        <div className="flex flex-col gap-3.5">
          <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
            Optical Refraction
          </h3>
          <OpticsSlider
            label="Refraction Strength"
            value={liquidGlass.refractionStrength}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => update('refractionStrength', v)}
          />
          <OpticsSlider
            label="Background Displacement"
            value={liquidGlass.displacementScale}
            min={0}
            max={64}
            step={1}
            unit="px"
            onChange={(v) => update('displacementScale', v)}
          />
          <OpticsSlider
            label="Surface Curvature"
            value={liquidGlass.curvature}
            min={0.15}
            max={1}
            step={0.01}
            onChange={(v) => update('curvature', v)}
          />
          <OpticsSlider
            label="Chromatic Edge Split"
            value={liquidGlass.chromaticSplit}
            min={0}
            max={1}
            step={0.02}
            onChange={(v) => update('chromaticSplit', v)}
          />
        </div>

        <div className="arch-rule" />

        <div className="flex flex-col gap-3.5">
          <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
            Material Surface
          </h3>
          <OpticsSlider
            label="Transparency / Tint"
            value={liquidGlass.transparency}
            min={0.04}
            max={0.65}
            step={0.01}
            onChange={(v) => update('transparency', v)}
          />
          <OpticsSlider
            label="Edge Highlights (Fresnel)"
            value={liquidGlass.edgeHighlight}
            min={0}
            max={1}
            step={0.02}
            onChange={(v) => update('edgeHighlight', v)}
          />
          <OpticsSlider
            label="Secondary Blur"
            value={liquidGlass.blurSecondary}
            min={0}
            max={14}
            step={0.5}
            unit="px"
            onChange={(v) => update('blurSecondary', v)}
          />
        </div>

        <div className="arch-rule" />

        <div className="flex flex-col gap-3.5">
          <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
            Liquid Interaction
          </h3>
          <OpticsSlider
            label="Liquid Deformation"
            value={liquidGlass.liquidDeformation}
            min={0}
            max={1}
            step={0.02}
            onChange={(v) => update('liquidDeformation', v)}
          />
          <OpticsSlider
            label="Hover Response"
            value={liquidGlass.hoverResponse}
            min={0}
            max={1.5}
            step={0.05}
            onChange={(v) => update('hoverResponse', v)}
          />
          <OpticsSlider
            label="Press Response"
            value={liquidGlass.pressResponse}
            min={0}
            max={1.5}
            step={0.05}
            onChange={(v) => update('pressResponse', v)}
          />
          <OpticsSlider
            label="Animation Duration"
            value={liquidGlass.animationDuration}
            min={80}
            max={650}
            step={10}
            unit="ms"
            onChange={(v) => update('animationDuration', v)}
          />
          <label className="block">
            <span className="mb-1.5 block text-xs text-[var(--ink-secondary)]">
              Easing Curve
            </span>
            <select
              value={liquidGlass.animationEase}
              onChange={(e) => update('animationEase', e.target.value as LiquidEase)}
              className="w-full border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)] px-2.5 py-1.5 text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
            >
              {LIQUID_EASE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="arch-rule" />

        <pre className="max-h-40 overflow-auto border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-2.5 font-mono text-[10px] leading-relaxed text-[var(--ink-secondary)]">
          {JSON.stringify(liquidGlass, null, 2)}
        </pre>
      </aside>
    </div>
  )
}

function DiagnosticCell({
  label,
  value,
  mono = false,
  status,
}: {
  label: string
  value: string
  mono?: boolean
  status?: 'pass' | 'warn' | 'fail'
}) {
  const color =
    status === 'pass'
      ? 'text-[var(--botanical-green)]'
      : status === 'warn'
        ? 'text-[var(--honey-oak)]'
        : status === 'fail'
          ? 'text-[var(--cognac-leather)]'
          : 'text-[var(--espresso)]'
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
        {label}
      </div>
      <div
        className={`mt-1 truncate text-xs font-medium ${color} ${
          mono ? 'font-mono num-tabular' : ''
        }`}
        title={value}
      >
        {value}
      </div>
    </div>
  )
}

function CalibrationGridPattern() {
  return (
    <svg
      aria-hidden="true"
      className="mz-cal-svg-bg"
      viewBox="0 0 960 540"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="calMinor" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#8C7E6D" strokeWidth="0.6" strokeOpacity="0.45" />
        </pattern>
        <pattern id="calMajor" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="url(#calMinor)" />
          <path d="M 96 0 L 0 0 0 96" fill="none" stroke="#29231E" strokeWidth="1.25" strokeOpacity="0.62" />
        </pattern>
      </defs>
      <rect width="960" height="540" fill="#F6F2EA" />
      <rect width="960" height="540" fill="url(#calMajor)" />
      <line x1="0" y1="180" x2="960" y2="180" stroke="#805333" strokeWidth="2.4" strokeOpacity="0.82" />
      <line x1="0" y1="270" x2="960" y2="270" stroke="#29231E" strokeWidth="2.8" strokeOpacity="0.85" />
      <line x1="0" y1="360" x2="960" y2="360" stroke="#35452C" strokeWidth="2.4" strokeOpacity="0.8" />
      <line x1="160" y1="0" x2="620" y2="540" stroke="#A88A54" strokeWidth="2" strokeOpacity="0.65" />
      <line x1="800" y1="0" x2="340" y2="540" stroke="#00BCF1" strokeWidth="1.6" strokeOpacity="0.45" />
      <circle cx="480" cy="270" r="140" fill="none" stroke="#29231E" strokeWidth="1.6" strokeOpacity="0.55" />
      <circle cx="480" cy="270" r="220" fill="none" stroke="#805333" strokeWidth="1.4" strokeOpacity="0.4" />
      <circle cx="480" cy="270" r="68" fill="none" stroke="#D0108B" strokeWidth="1.6" strokeOpacity="0.45" />
      <text x="480" y="218" textAnchor="middle" fill="#29231E" fontSize="22" fontFamily="serif" letterSpacing="4" opacity="0.82">
        OPTICAL REFRACTION 1.333
      </text>
      <text x="480" y="342" textAnchor="middle" fill="#805333" fontSize="14" fontFamily="monospace" letterSpacing="3" opacity="0.85">
        CALIBRATION AXIS · 96PX MAJOR / 24PX MINOR
      </text>
    </svg>
  )
}

function TypographyCalibrationBackground() {
  const rows = [
    'WARM IVORY · HONEY OAK · COGNAC LEATHER · BOTANICAL GREEN',
    'MERZAK DENTAL CLINIC · ARCHITECTURAL QUIET LUXURY',
    'REFRACTION · MENISCUS · FRESNEL · DISPLACEMENT · OPTICS',
    '01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18',
    'CASABLANCA · MOROCCO · ARRIVAL · ATMOSPHERE · CORRIDORS',
  ]
  return (
    <div className="mz-cal-typo-bg" aria-hidden="true">
      {[...rows, ...rows, ...rows].map((line, i) => (
        <div key={i} className="mz-cal-typo-line">
          {line}
        </div>
      ))}
    </div>
  )
}

function BrassArchitecturalLines() {
  return (
    <div className="mz-cal-brass-bg" aria-hidden="true">
      <div className="mz-cal-brass-bars" />
      <div className="mz-cal-brass-ring" />
    </div>
  )
}

function OpticsSlider({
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
