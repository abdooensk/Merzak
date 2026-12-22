'use client'

import {useState} from 'react'
import {
  Check,
  Copy,
  Download,
  Monitor,
  RotateCcw,
  Smartphone,
  Upload,
} from 'lucide-react'
import {PROVISIONAL_HERO_ASSET} from '@/lib/assets/clinic-media'
import {
  BRAND_ALIGNMENT_OPTIONS,
  BRAND_LAYOUT_OPTIONS,
  BRAND_THEME_OPTIONS,
  DEFAULT_BRAND_CONFIG_HORIZONTAL,
  DEFAULT_BRAND_CONFIG_VERTICAL,
  parseBrandConfig,
  type BrandAlignment,
  type BrandLayout,
  type BrandTheme,
  type MerzakBrandConfig,
} from '@/lib/brand/config'
import {MerzakLogo} from './merzak-logo'

type Locale = 'ar' | 'fr' | 'en'
type PreviewSurface = 'photo' | 'checkerboard' | 'ivory' | 'espresso'
type PreviewViewport = 'desktop' | 'mobile'

const COPY = {
  en: {
    composition: 'Composition',
    theme: 'Color Theme',
    original: 'Original (Dark Ink)',
    light: 'Light (Reverse)',
    symbolSize: 'Symbol Scale',
    wordmarkSize: 'Wordmark Scale',
    gap: 'Symbol–Wordmark Gap',
    alignment: 'Alignment',
    subtitle: 'Show Subtitle & Rules',
    surface: 'Preview Surface',
    photo: 'Clinic Photo',
    checkerboard: 'Transparent',
    ivory: 'Warm Ivory',
    espresso: 'Espresso',
    desktop: 'Desktop',
    mobile: 'Mobile',
    exportJson: 'Export JSON',
    downloadJson: 'Download .json',
    importJson: 'Import JSON',
    applyJson: 'Apply JSON',
    cancel: 'Cancel',
    copied: 'Copied',
    reset: 'Reset Defaults',
    importPlaceholder: 'Paste a MerzakBrandConfig JSON payload…',
    importError: 'Invalid brand JSON configuration.',
    importSuccess: 'Brand configuration applied.',
    staticFiles: 'Generated Transparent Assets',
  },
  fr: {
    composition: 'Composition',
    theme: 'Thème de couleur',
    original: 'Original (encre sombre)',
    light: 'Clair (inversé)',
    symbolSize: 'Échelle du symbole',
    wordmarkSize: 'Échelle du mot-symbole',
    gap: 'Espacement',
    alignment: 'Alignement',
    subtitle: 'Afficher le sous-titre',
    surface: 'Fond d’aperçu',
    photo: 'Photo clinique',
    checkerboard: 'Transparent',
    ivory: 'Ivoire chaud',
    espresso: 'Espresso',
    desktop: 'Bureau',
    mobile: 'Mobile',
    exportJson: 'Exporter JSON',
    downloadJson: 'Télécharger .json',
    importJson: 'Importer JSON',
    applyJson: 'Appliquer JSON',
    cancel: 'Annuler',
    copied: 'Copié',
    reset: 'Réinitialiser',
    importPlaceholder: 'Collez une configuration MerzakBrandConfig JSON…',
    importError: 'JSON de marque invalide.',
    importSuccess: 'Configuration de marque appliquée.',
    staticFiles: 'Fichiers SVG transparents',
  },
  ar: {
    composition: 'التكوين',
    theme: 'سمة الألوان',
    original: 'الأصلي (داكن)',
    light: 'فاتح (معكوس)',
    symbolSize: 'حجم الرمز',
    wordmarkSize: 'حجم الشعار النصي',
    gap: 'المسافة بين الرمز والنص',
    alignment: 'المحاذاة',
    subtitle: 'إظهار العنوان الفرعي والخطوط',
    surface: 'خلفية المعاينة',
    photo: 'صورة العيادة',
    checkerboard: 'شفاف',
    ivory: 'عاجي دافئ',
    espresso: 'إسبريسو',
    desktop: 'سطح المكتب',
    mobile: 'الهاتف',
    exportJson: 'تصدير JSON',
    downloadJson: 'تنزيل .json',
    importJson: 'استيراد JSON',
    applyJson: 'تطبيق JSON',
    cancel: 'إلغاء',
    copied: 'تم النسخ',
    reset: 'استعادة الافتراضي',
    importPlaceholder: 'الصق إعدادات MerzakBrandConfig بصيغة JSON هنا…',
    importError: 'تنسيق JSON غير صالح.',
    importSuccess: 'تم تطبيق إعدادات الهوية البصرية.',
    staticFiles: 'ملفات SVG الشفافة',
  },
} as const

export function BrandLabPanel({
  locale,
  config,
  onChange,
}: {
  locale: Locale
  config: MerzakBrandConfig
  onChange: (next: MerzakBrandConfig) => void
}) {
  const copy = COPY[locale]
  const [surface, setSurface] = useState<PreviewSurface>('checkerboard')
  const [viewport, setViewport] = useState<PreviewViewport>('desktop')
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<{kind: 'ok' | 'err'; text: string} | null>(
    null
  )

  const handleLayoutChange = (layout: BrandLayout) => {
    const defaultGap =
      layout === 'vertical'
        ? DEFAULT_BRAND_CONFIG_VERTICAL.gap
        : DEFAULT_BRAND_CONFIG_HORIZONTAL.gap
    onChange({
      ...config,
      layout,
      gap: layout === 'symbol' ? config.gap : defaultGap,
    })
  }

  const handleReset = () => {
    onChange(
      config.layout === 'vertical'
        ? {...DEFAULT_BRAND_CONFIG_VERTICAL}
        : {...DEFAULT_BRAND_CONFIG_HORIZONTAL}
    )
    setStatus({kind: 'ok', text: copy.reset})
  }

  const handleCopy = async () => {
    const json = JSON.stringify(config, null, 2)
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
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `merzak-brand-${config.layout}-${config.theme}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importText)
      const valid = parseBrandConfig(parsed, config)
      if (!valid) {
        setStatus({kind: 'err', text: copy.importError})
        return
      }
      onChange(valid)
      setImportOpen(false)
      setImportText('')
      setStatus({kind: 'ok', text: copy.importSuccess})
    } catch {
      setStatus({kind: 'err', text: copy.importError})
    }
  }

  const surfaceClass =
    surface === 'checkerboard'
      ? 'mz-checkerboard'
      : surface === 'ivory'
        ? 'bg-[var(--warm-ivory)]'
        : surface === 'espresso'
          ? 'bg-[var(--espresso)]'
          : 'bg-[var(--espresso)]'

  const logoHeight =
    config.layout === 'vertical'
      ? viewport === 'mobile'
        ? 148
        : 220
      : config.layout === 'symbol'
        ? viewport === 'mobile'
          ? 96
          : 156
        : viewport === 'mobile'
          ? 44
          : 82

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="flex min-w-0 flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--porcelain)] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors ${
                viewport === 'desktop'
                  ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                  : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--espresso)]'
              }`}
            >
              <Monitor size={13} aria-hidden="true" />
              <span>{copy.desktop}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors ${
                viewport === 'mobile'
                  ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                  : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--espresso)]'
              }`}
            >
              <Smartphone size={13} aria-hidden="true" />
              <span>{copy.mobile}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] hover:border-[var(--champagne-gold)]"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? copy.copied : copy.exportJson}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] hover:border-[var(--champagne-gold)]"
            >
              <Download size={13} />
              <span>{copy.downloadJson}</span>
            </button>
            <button
              type="button"
              onClick={() => setImportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] hover:border-[var(--champagne-gold)]"
            >
              <Upload size={13} />
              <span>{copy.importJson}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--cognac-leather)] hover:border-[var(--cognac-leather)]"
            >
              <RotateCcw size={13} />
              <span>{copy.reset}</span>
            </button>
          </div>
        </div>

        {status ? (
          <div
            role="status"
            className={`border-s-2 px-4 py-2 text-xs ${
              status.kind === 'err'
                ? 'border-[var(--cognac-leather)] bg-[var(--surface-sand-soft)] text-[var(--cognac-leather)]'
                : 'border-[var(--botanical-green)] bg-[var(--porcelain)] text-[var(--espresso)]'
            }`}
          >
            {status.text}
          </div>
        ) : null}

        {importOpen ? (
          <div className="border border-[var(--border-hairline-strong)] bg-[var(--porcelain)] p-4">
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={5}
              placeholder={copy.importPlaceholder}
              className="w-full border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-3 font-mono text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--ink-secondary)]"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="bg-[var(--espresso)] px-3 py-1.5 text-xs text-[var(--porcelain)]"
              >
                {copy.applyJson}
              </button>
            </div>
          </div>
        ) : null}

        {/* Surface Switcher */}
        <div className="flex flex-wrap items-center gap-2 border border-[var(--border-hairline)] bg-[var(--porcelain)] px-4 py-2.5 text-xs">
          <span className="me-2 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            {copy.surface}
          </span>
          {(
            [
              ['checkerboard', copy.checkerboard],
              ['photo', copy.photo],
              ['ivory', copy.ivory],
              ['espresso', copy.espresso],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSurface(key)}
              className={`border px-2.5 py-1 transition-colors ${
                surface === key
                  ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                  : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Live Transparent Preview Stage */}
        <div className="flex justify-center border border-[var(--border-hairline)] bg-[var(--surface-sand-soft)] p-4 sm:p-6">
          <div
            className={`relative grid min-h-[380px] place-items-center overflow-hidden border border-[var(--border-hairline-strong)] p-8 transition-all ${surfaceClass} ${
              viewport === 'mobile' ? 'w-[375px] max-w-full' : 'w-full'
            }`}
          >
            {surface === 'photo' ? (
              <>
                <img
                  src={PROVISIONAL_HERO_ASSET.src}
                  alt={PROVISIONAL_HERO_ASSET.alt[locale]}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_68%]"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgb(41 35 30 / 68%) 0%, rgb(41 35 30 / 48%) 50%, rgb(41 35 30 / 66%) 100%)',
                  }}
                />
              </>
            ) : null}

            <div className="relative z-10 flex items-center justify-center">
              <MerzakLogo
                layout={config.layout}
                theme={config.theme}
                symbolScale={config.symbolScale}
                wordmarkScale={config.wordmarkScale}
                gap={config.gap}
                alignment={config.alignment}
                showSubtitle={config.showSubtitle}
                height={logoHeight}
              />
            </div>
          </div>
        </div>

        {/* Generated Static Asset Strip */}
        <div className="border border-[var(--border-hairline)] bg-[var(--porcelain)] p-4">
          <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            {copy.staticFiles}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {file: 'merzak-horizontal.svg', bg: 'mz-checkerboard', h: 'h-9'},
              {file: 'merzak-horizontal-light.svg', bg: 'bg-[var(--espresso)]', h: 'h-9'},
              {file: 'merzak-vertical.svg', bg: 'mz-checkerboard', h: 'h-16'},
              {file: 'merzak-symbol.svg', bg: 'mz-checkerboard', h: 'h-14'},
            ].map((item) => (
              <div
                key={item.file}
                className="border border-[var(--border-hairline)]"
              >
                <div
                  className={`grid h-24 place-items-center p-3 ${item.bg}`}
                >
                  <img
                    src={`/assets/brand/${item.file}`}
                    alt={item.file}
                    className={`${item.h} w-auto max-w-full`}
                  />
                </div>
                <p className="border-t border-[var(--border-hairline)] px-2.5 py-1.5 font-mono text-[10px] text-[var(--ink-secondary)]">
                  {item.file}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Controls Sidebar */}
      <aside className="flex flex-col gap-5 border border-[var(--border-hairline)] bg-[var(--porcelain)] p-5">
        {/* Composition */}
        <div>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            {copy.composition}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {BRAND_LAYOUT_OPTIONS.map((layout) => (
              <button
                key={layout}
                type="button"
                onClick={() => handleLayoutChange(layout)}
                className={`border py-2 text-xs capitalize transition-colors ${
                  config.layout === layout
                    ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
                }`}
              >
                {layout}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            {copy.theme}
          </span>
          <div className="grid grid-cols-2 gap-2">
            {BRAND_THEME_OPTIONS.map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => onChange({...config, theme: theme as BrandTheme})}
                className={`border px-2 py-2 text-xs transition-colors ${
                  config.theme === theme
                    ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
                }`}
              >
                {theme === 'original' ? copy.original : copy.light}
              </button>
            ))}
          </div>
        </div>

        <div className="arch-rule" />

        {/* Scales & Gap */}
        <BrandSlider
          label={copy.symbolSize}
          value={config.symbolScale}
          min={0.5}
          max={1.8}
          step={0.05}
          onChange={(v) => onChange({...config, symbolScale: v})}
        />

        {config.layout !== 'symbol' ? (
          <>
            <BrandSlider
              label={copy.wordmarkSize}
              value={config.wordmarkScale}
              min={0.5}
              max={1.8}
              step={0.05}
              onChange={(v) => onChange({...config, wordmarkScale: v})}
            />

            <BrandSlider
              label={copy.gap}
              value={config.gap}
              min={0}
              max={180}
              step={2}
              onChange={(v) => onChange({...config, gap: v})}
            />

            <div>
              <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {copy.alignment}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {BRAND_ALIGNMENT_OPTIONS.map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() =>
                      onChange({...config, alignment: align as BrandAlignment})
                    }
                    className={`border py-1.5 text-xs capitalize transition-colors ${
                      config.alignment === align
                        ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                        : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between border border-[var(--border-hairline)] px-3 py-2.5 text-xs text-[var(--espresso)]">
              <span>{copy.subtitle}</span>
              <input
                type="checkbox"
                checked={config.showSubtitle}
                onChange={(e) =>
                  onChange({...config, showSubtitle: e.target.checked})
                }
                className="h-4 w-4 accent-[var(--champagne-gold)]"
              />
            </label>
          </>
        ) : null}

        <div className="arch-rule" />

        <pre className="max-h-40 overflow-auto border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-2.5 font-mono text-[10px] leading-relaxed text-[var(--ink-secondary)]">
          {JSON.stringify(config, null, 2)}
        </pre>
      </aside>
    </div>
  )
}

function BrandSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs text-[var(--ink-secondary)]">
        <span>{label}</span>
        <span className="num-tabular font-medium text-[var(--espresso)]">
          {value}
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
