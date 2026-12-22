'use client'

import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Upload,
} from 'lucide-react'
import {Link} from '@/i18n/routing'
import {PROVISIONAL_HERO_ASSET} from '@/lib/assets/clinic-media'
import {
  DEFAULT_HERO_MOTION_DESKTOP,
  DEFAULT_HERO_MOTION_MOBILE,
  MASK_DIRECTION_OPTIONS,
  MOTION_EASE_OPTIONS,
  cloneHeroMotionConfig,
  computeTimelineDuration,
  parseHeroMotionConfig,
  type HeroMotionConfig,
  type HeroMotionTargetKey,
  type MaskDirection,
  type MotionEase,
} from '@/lib/motion/config'
import {buildHeroTimeline} from '@/lib/motion/primitives'
import {DEFAULT_BRAND_CONFIG_HORIZONTAL, type MerzakBrandConfig} from '@/lib/brand/config'
import {MerzakLogo} from '@/components/brand/merzak-logo'
import {BrandLabPanel} from '@/components/brand/brand-lab-panel'
import {LiquidGlassStudio} from '@/components/optics/liquid-glass-studio'
import {ClinicJourneyLab} from '@/components/clinic/clinic-journey-lab'
import {messages} from '@/messages'

type Locale = 'ar' | 'fr' | 'en'
type PresetMode = 'desktop' | 'mobile'

const TARGET_KEYS: readonly HeroMotionTargetKey[] = [
  'imageMask',
  'logo',
  'nav',
  'eyebrow',
  'headline',
  'supporting',
  'ctas',
  'scrollCue',
] as const

const TARGET_LABELS: Record<Locale, Record<HeroMotionTargetKey, string>> = {
  en: {
    imageMask: 'Image Mask & Zoom',
    logo: 'Logo Mark',
    nav: 'Navigation Items',
    eyebrow: 'Eyebrow',
    headline: 'Headline Lines',
    supporting: 'Supporting Text',
    ctas: 'Primary & Secondary CTAs',
    scrollCue: 'Scroll Indicator',
  },
  fr: {
    imageMask: 'Masque & Zoom Image',
    logo: 'Logo',
    nav: 'Navigation',
    eyebrow: 'Surtitre',
    headline: 'Lignes du titre',
    supporting: 'Texte d’appui',
    ctas: 'Boutons d’action',
    scrollCue: 'Indicateur de défilement',
  },
  ar: {
    imageMask: 'قناع الصورة والتكبير',
    logo: 'الشعار',
    nav: 'عناصر التنقل',
    eyebrow: 'العنوان الفرعي',
    headline: 'سطور العنوان الرئيسي',
    supporting: 'النص الداعم',
    ctas: 'أزرار الإجراء',
    scrollCue: 'مؤشر التمرير',
  },
}

const UI_COPY = {
  en: {
    labTitle: 'Motion Lab',
    devBadge: 'Dev Only',
    designLab: 'Design Lab',
    homepage: 'View Live Homepage',
    desktop: 'Desktop',
    mobile: 'Mobile',
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    reset: 'Reset Defaults',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    copied: 'Copied',
    downloadJson: 'Download .json',
    applyJson: 'Apply JSON',
    cancel: 'Cancel',
    importPlaceholder: 'Paste a HeroMotionConfig JSON payload here…',
    importError: 'Invalid JSON configuration. Check the syntax and try again.',
    importSuccess: 'Configuration imported and applied.',
    targetLabel: 'Animated Element',
    timingHeading: 'Timing & Easing',
    startLabel: 'Start Delay (s)',
    durationLabel: 'Duration (s)',
    easeLabel: 'Easing Curve',
    staggerLabel: 'Stagger (s)',
    translateXLabel: 'Translate X (px)',
    translateYLabel: 'Translate Y (px)',
    scaleFromLabel: 'Initial Zoom (scale)',
    maskDirLabel: 'Mask Direction',
    parallaxHeading: 'Scroll Parallax',
    parallaxIntensity: 'Intensity (yPercent)',
    parallaxPreview: 'Simulated Scroll Offset',
    timelineHeading: 'Timeline Scrubber',
    focalNote: 'Hero photo focal point: center 68% (desktop) · center 74% (mobile)',
  },
  fr: {
    labTitle: 'Motion Lab',
    devBadge: 'Dev uniquement',
    designLab: 'Design Lab',
    homepage: 'Voir l’accueil',
    desktop: 'Bureau',
    mobile: 'Mobile',
    play: 'Lire',
    pause: 'Pause',
    replay: 'Rejouer',
    reset: 'Réinitialiser',
    exportJson: 'Exporter JSON',
    importJson: 'Importer JSON',
    copied: 'Copié',
    downloadJson: 'Télécharger .json',
    applyJson: 'Appliquer JSON',
    cancel: 'Annuler',
    importPlaceholder: 'Collez une configuration JSON HeroMotionConfig…',
    importError: 'JSON invalide. Vérifiez la syntaxe et réessayez.',
    importSuccess: 'Configuration importée et appliquée.',
    targetLabel: 'Élément animé',
    timingHeading: 'Minutage et courbe',
    startLabel: 'Délai (s)',
    durationLabel: 'Durée (s)',
    easeLabel: 'Courbe d’accélération',
    staggerLabel: 'Décalage (s)',
    translateXLabel: 'Translation X (px)',
    translateYLabel: 'Translation Y (px)',
    scaleFromLabel: 'Zoom initial (scale)',
    maskDirLabel: 'Direction du masque',
    parallaxHeading: 'Parallaxe au défilement',
    parallaxIntensity: 'Intensité (yPercent)',
    parallaxPreview: 'Aperçu du défilement',
    timelineHeading: 'Contrôle temporel',
    focalNote: 'Point focal hero : center 68% (bureau) · center 74% (mobile)',
  },
  ar: {
    labTitle: 'مختبر الحركة',
    devBadge: 'بيئة التطوير',
    designLab: 'مختبر التصميم',
    homepage: 'عرض الصفحة الرئيسية',
    desktop: 'سطح المكتب',
    mobile: 'الهاتف',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    replay: 'إعادة التشغيل',
    reset: 'استعادة الافتراضي',
    exportJson: 'تصدير JSON',
    importJson: 'استيراد JSON',
    copied: 'تم النسخ',
    downloadJson: 'تنزيل .json',
    applyJson: 'تطبيق JSON',
    cancel: 'إلغاء',
    importPlaceholder: 'الصق إعدادات HeroMotionConfig بصيغة JSON هنا…',
    importError: 'تنسيق JSON غير صالح. يرجى التحقق والمحاولة مرة أخرى.',
    importSuccess: 'تم استيراد الإعدادات وتطبيقها بنجاح.',
    targetLabel: 'العنصر المتحرك',
    timingHeading: 'التوقيت ومنحنى الحركة',
    startLabel: 'تأخير البدء (ث)',
    durationLabel: 'المدة (ث)',
    easeLabel: 'منحنى التسارع',
    staggerLabel: 'التتابع (ث)',
    translateXLabel: 'الإزاحة X (px)',
    translateYLabel: 'الإزاحة Y (px)',
    scaleFromLabel: 'التكبير المبدئي (scale)',
    maskDirLabel: 'اتجاه القناع',
    parallaxHeading: 'تأثير التمرير (Parallax)',
    parallaxIntensity: 'الشدة (yPercent)',
    parallaxPreview: 'معاينة إزاحة التمرير',
    timelineHeading: 'شريط الجدول الزمني',
    focalNote: 'نقطة تركيز صورة الواجهة: center 68% (سطح المكتب) · center 74% (الهاتف)',
  },
} as const

export function MotionLabView({locale}: {locale: Locale}) {
  const isRtl = locale === 'ar'
  const copy = UI_COPY[locale]
  const siteMsg = messages[locale]
  const heroLines = siteMsg.hero.title.split('\n')
  const stageRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  const [preset, setPreset] = useState<PresetMode>('desktop')
  const [config, setConfig] = useState<HeroMotionConfig>(() =>
    cloneHeroMotionConfig(DEFAULT_HERO_MOTION_DESKTOP)
  )
  const [selectedTarget, setSelectedTarget] = useState<HeroMotionTargetKey>('headline')
  const [progress, setProgress] = useState(1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [parallaxOffset, setParallaxOffset] = useState(0)
  const [activeTab, setActiveTab] = useState<'motion' | 'liquid' | 'journey' | 'brand'>('motion')
  const [brandConfig, setBrandConfig] = useState<MerzakBrandConfig>({
    ...DEFAULT_BRAND_CONFIG_HORIZONTAL,
  })

  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'error' | 'success'
    text: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const totalDuration = useMemo(() => computeTimelineDuration(config), [config])

  const buildAndBindTimeline = useCallback(
    (autoPlay: boolean) => {
      const root = stageRef.current
      if (!root) return

      timelineRef.current?.kill()
      const tl = buildHeroTimeline({
        root,
        config,
        isRtl,
        paused: !autoPlay,
        onUpdate: (activeTl) => {
          setProgress(activeTl.progress())
        },
        onComplete: () => {
          setIsPlaying(false)
          setProgress(1)
        },
      })

      timelineRef.current = tl
      if (autoPlay) {
        setProgress(0)
        setIsPlaying(true)
        tl.play(0)
      } else {
        tl.progress(1)
        setProgress(1)
        setIsPlaying(false)
      }
    },
    [config, isRtl]
  )

  useEffect(() => {
    if (activeTab !== 'motion') return
    buildAndBindTimeline(true)
    return () => {
      timelineRef.current?.kill()
    }
  }, [activeTab, buildAndBindTimeline])

  useEffect(() => {
    if (!statusMessage) return
    const timer = window.setTimeout(() => setStatusMessage(null), 3500)
    return () => window.clearTimeout(timer)
  }, [statusMessage])

  const handlePresetChange = (nextPreset: PresetMode) => {
    setPreset(nextPreset)
    setConfig(
      cloneHeroMotionConfig(
        nextPreset === 'mobile'
          ? DEFAULT_HERO_MOTION_MOBILE
          : DEFAULT_HERO_MOTION_DESKTOP
      )
    )
    setParallaxOffset(0)
  }

  const handlePlayPause = () => {
    const tl = timelineRef.current
    if (!tl) return
    if (isPlaying) {
      tl.pause()
      setIsPlaying(false)
    } else {
      if (tl.progress() >= 0.995) {
        tl.restart()
      } else {
        tl.play()
      }
      setIsPlaying(true)
    }
  }

  const handleReplay = () => {
    const tl = timelineRef.current
    if (!tl) {
      buildAndBindTimeline(true)
      return
    }
    setProgress(0)
    setIsPlaying(true)
    tl.restart(true)
  }

  const handleScrub = (nextProgress: number) => {
    const tl = timelineRef.current
    if (!tl) return
    tl.pause()
    setIsPlaying(false)
    setProgress(nextProgress)
    tl.progress(nextProgress)
  }

  const handleReset = () => {
    setConfig(
      cloneHeroMotionConfig(
        preset === 'mobile'
          ? DEFAULT_HERO_MOTION_MOBILE
          : DEFAULT_HERO_MOTION_DESKTOP
      )
    )
    setParallaxOffset(0)
    setStatusMessage({kind: 'success', text: copy.reset})
  }

  const handleCopyJson = async () => {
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

  const handleDownloadJson = () => {
    const json = JSON.stringify(config, null, 2)
    const blob = new Blob([json], {type: 'application/json'})
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `merzak-hero-motion-${preset}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const handleImportSubmit = () => {
    try {
      const parsed = JSON.parse(importText)
      const validated = parseHeroMotionConfig(
        parsed,
        preset === 'mobile'
          ? DEFAULT_HERO_MOTION_MOBILE
          : DEFAULT_HERO_MOTION_DESKTOP
      )
      if (!validated) {
        setStatusMessage({kind: 'error', text: copy.importError})
        return
      }
      setConfig(validated)
      setImportOpen(false)
      setImportText('')
      setStatusMessage({kind: 'success', text: copy.importSuccess})
    } catch {
      setStatusMessage({kind: 'error', text: copy.importError})
    }
  }

  const updateImageField = <K extends keyof HeroMotionConfig['imageMask']>(
    field: K,
    value: HeroMotionConfig['imageMask'][K]
  ) => {
    setConfig((prev) => ({
      ...prev,
      imageMask: {
        ...prev.imageMask,
        [field]: value,
      },
    }))
  }

  const updateElementField = <
    K extends keyof HeroMotionConfig['headline'],
  >(
    target: Exclude<HeroMotionTargetKey, 'imageMask'>,
    field: K,
    value: HeroMotionConfig['headline'][K]
  ) => {
    setConfig((prev) => ({
      ...prev,
      [target]: {
        ...prev[target],
        [field]: value,
      },
    }))
  }

  const effectiveParallaxY =
    ((preset === 'mobile'
      ? config.parallax.intensity * config.parallax.mobileFactor
      : config.parallax.intensity) *
      parallaxOffset) /
    100

  const navLabels = [
    siteMsg.navigation.philosophy,
    siteMsg.navigation.spaces,
    siteMsg.navigation.care,
    siteMsg.navigation.team,
    siteMsg.navigation.contact,
  ]

  const elapsedSec = (progress * totalDuration).toFixed(2)
  const totalSec = totalDuration.toFixed(2)

  return (
    <div
      className={`min-h-screen bg-[var(--warm-ivory)] text-[var(--espresso)] locale-${locale}`}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--warm-ivory)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
          <div className="flex items-center gap-3">
            <MerzakLogo
              layout="horizontal"
              theme="original"
              alt={siteMsg.navigation.brandFull}
              className="mz-lab-topbar-logo"
            />
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium tracking-wide">
                {copy.labTitle}
              </span>
              <span className="border border-[var(--border-hairline-gold)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
                {copy.devBadge}
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2 border-e border-[var(--border-hairline)] pe-4">
              {(['ar', 'fr', 'en'] as const).map((loc) => (
                <Link
                  key={loc}
                  href="/motion-lab"
                  locale={loc}
                  className={
                    locale === loc
                      ? 'border-b border-[var(--champagne-gold)] pb-0.5 font-medium text-[var(--espresso)]'
                      : 'text-[var(--ink-muted)] transition-colors hover:text-[var(--espresso)]'
                  }
                >
                  {loc === 'ar' ? 'عربي' : loc.toUpperCase()}
                </Link>
              ))}
            </div>

            <Link
              href="/design-lab"
              locale={locale}
              className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--espresso)]"
            >
              {copy.designLab}
            </Link>

            <Link
              href="/"
              locale={locale}
              className="inline-flex items-center gap-1 border-b border-[var(--champagne-gold)] pb-0.5 text-[var(--espresso)] transition-colors hover:text-[var(--cognac-leather)]"
            >
              <span>{copy.homepage}</span>
              <ArrowUpRight size={13} className="rtl-flip" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-6 lg:px-8">
        {statusMessage ? (
          <div
            role="status"
            className={`mb-4 border-s-2 px-4 py-2 text-xs ${
              statusMessage.kind === 'error'
                ? 'border-[var(--cognac-leather)] bg-[var(--surface-sand-soft)] text-[var(--cognac-leather)]'
                : 'border-[var(--botanical-green)] bg-[var(--surface-elevated)] text-[var(--espresso)]'
            }`}
          >
            {statusMessage.text}
          </div>
        ) : null}

        {/* Lab Mode Switcher */}
        <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('motion')}
            className={`border px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              activeTab === 'motion'
                ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                : 'border-[var(--border-hairline)] bg-[var(--porcelain)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
            }`}
          >
            {locale === 'ar' ? 'الجدول الزمني للحركة' : locale === 'fr' ? 'Chronologie Motion' : 'Motion Timeline'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('liquid')}
            className={`border px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              activeTab === 'liquid'
                ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                : 'border-[var(--border-hairline)] bg-[var(--porcelain)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
            }`}
          >
            {locale === 'ar' ? 'استوديو الزجاج السائل' : locale === 'fr' ? 'Studio Liquid Glass' : 'Liquid Glass Studio'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journey')}
            className={`border px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              activeTab === 'journey'
                ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                : 'border-[var(--border-hairline)] bg-[var(--porcelain)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
            }`}
          >
            {locale === 'ar' ? 'رحلة العيادة المعمارية' : locale === 'fr' ? 'Parcours Clinique' : 'Clinic Journey'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('brand')}
            className={`border px-4 py-1.5 text-xs transition-colors whitespace-nowrap ${
              activeTab === 'brand'
                ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                : 'border-[var(--border-hairline)] bg-[var(--porcelain)] text-[var(--ink-secondary)] hover:border-[var(--champagne-gold)]'
            }`}
          >
            {locale === 'ar' ? 'مختبر الشعار والهوية' : locale === 'fr' ? 'Brand Lab (SVG)' : 'Brand Lab (SVG)'}
          </button>
        </div>

        {activeTab === 'brand' ? (
          <BrandLabPanel
            locale={locale}
            config={brandConfig}
            onChange={setBrandConfig}
          />
        ) : activeTab === 'liquid' ? (
          <LiquidGlassStudio locale={locale} />
        ) : activeTab === 'journey' ? (
          <ClinicJourneyLab locale={locale} />
        ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Preview Column */}
          <section className="flex min-w-0 flex-col gap-4">
            {/* Stage Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--porcelain)] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePresetChange('desktop')}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors ${
                    preset === 'desktop'
                      ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--espresso)]'
                  }`}
                >
                  <Monitor size={13} aria-hidden="true" />
                  <span>{copy.desktop}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetChange('mobile')}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors ${
                    preset === 'mobile'
                      ? 'border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--espresso)]'
                  }`}
                >
                  <Smartphone size={13} aria-hidden="true" />
                  <span>{copy.mobile}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] transition-colors hover:border-[var(--champagne-gold)]"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? copy.copied : copy.exportJson}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] transition-colors hover:border-[var(--champagne-gold)]"
                >
                  <Download size={13} />
                  <span>{copy.downloadJson}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImportOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--espresso)] transition-colors hover:border-[var(--champagne-gold)]"
                >
                  <Upload size={13} />
                  <span>{copy.importJson}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--cognac-leather)] transition-colors hover:border-[var(--cognac-leather)]"
                >
                  <RotateCcw size={13} />
                  <span>{copy.reset}</span>
                </button>
              </div>
            </div>

            {importOpen ? (
              <div className="border border-[var(--border-hairline-strong)] bg-[var(--porcelain)] p-4">
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={6}
                  placeholder={copy.importPlaceholder}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-3 font-mono text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
                />
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setImportOpen(false)}
                    className="border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--ink-secondary)]"
                  >
                    {copy.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={handleImportSubmit}
                    className="bg-[var(--espresso)] px-3 py-1.5 text-xs text-[var(--porcelain)]"
                  >
                    {copy.applyJson}
                  </button>
                </div>
              </div>
            ) : null}

            {/* Animated Hero Preview Stage */}
            <div className="flex justify-center border border-[var(--border-hairline)] bg-[var(--surface-sand-soft)] p-3 sm:p-5">
              <div
                ref={stageRef}
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`mz-lab-stage ${preset === 'mobile' ? 'is-mobile' : 'is-desktop'}`}
              >
                {/* Layer 1: Image Mask & Parallax */}
                <div className="mz-hero-media-frame" data-hero-mask>
                  <div
                    className="mz-hero-parallax"
                    style={{transform: `translate3d(0, ${effectiveParallaxY}%, 0)`}}
                  >
                    <img
                      src={PROVISIONAL_HERO_ASSET.src}
                      alt={PROVISIONAL_HERO_ASSET.alt[locale]}
                      data-hero-image
                      className="mz-hero-photo"
                    />
                  </div>
                </div>

                {/* Layer 2: Scrim & Framing Lines */}
                <div className="mz-hero-scrim" aria-hidden="true" />
                <div className="mz-hero-frame-lines" aria-hidden="true" />

                {/* Preview Header */}
                <div className="mz-lab-header">
                  <div data-hero-logo className="mz-brand">
                    <MerzakLogo
                      layout="horizontal"
                      theme="light"
                      symbolScale={brandConfig.symbolScale}
                      wordmarkScale={brandConfig.wordmarkScale}
                      gap={brandConfig.gap}
                      alignment={brandConfig.alignment}
                      showSubtitle={brandConfig.showSubtitle}
                      alt={siteMsg.navigation.brandFull}
                      className="mz-lab-stage-logo"
                      animated
                    />
                  </div>

                  {preset === 'desktop' ? (
                    <div className="mz-lab-nav">
                      {navLabels.map((label) => (
                        <span key={label} data-hero-nav className="mz-nav-link">
                          {label}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className="mz-lab-actions">
                    <span data-hero-nav className="mz-header-cta">
                      <span>{siteMsg.navigation.book}</span>
                      <ArrowUpRight size={13} className="rtl-flip" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                {/* Layer 3 & 4: Editorial Content */}
                <div className="mz-lab-content">
                  <p className="mz-hero-eyebrow" data-hero-eyebrow>
                    <span className="mz-eyebrow-rule" aria-hidden="true" />
                    <span>{siteMsg.hero.eyebrow}</span>
                  </p>

                  <h2 className="mz-lab-title">
                    {heroLines.map((line, i) => (
                      <span key={i} className="mz-hero-line-mask">
                        <span className="mz-hero-line-inner" data-hero-line>
                          {line}
                        </span>
                      </span>
                    ))}
                  </h2>

                  <p className="mz-lab-body" data-hero-supporting>
                    {siteMsg.hero.body}
                  </p>

                  <div className="mz-lab-ctas">
                    <span data-hero-cta className="mz-hero-btn-primary">
                      <span>{siteMsg.hero.cta}</span>
                      <ArrowUpRight size={14} className="rtl-flip" aria-hidden="true" />
                    </span>
                    <span data-hero-cta className="mz-hero-btn-secondary">
                      <span>{siteMsg.hero.secondaryCta}</span>
                    </span>
                    <span data-hero-cta className="mz-hero-track-link">
                      <span>{siteMsg.hero.track}</span>
                      <ArrowUpRight size={13} className="rtl-flip" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                {/* Layer 5: Scroll Indicator */}
                <div className="mz-lab-foot" data-hero-scroll>
                  <span className="mz-hero-note">{siteMsg.hero.note}</span>
                  <span className="mz-hero-scroll">
                    <span>{siteMsg.hero.scroll}</span>
                    <ArrowDown size={13} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>

            {/* Playback & Scrubber Bar */}
            <div className="border border-[var(--border-hairline)] bg-[var(--porcelain)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePlayPause}
                    className="inline-flex items-center gap-1.5 bg-[var(--espresso)] px-3.5 py-2 text-xs text-[var(--porcelain)] transition-colors hover:bg-[var(--cognac-leather)]"
                  >
                    {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                    <span>{isPlaying ? copy.pause : copy.play}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 border border-[var(--border-hairline-strong)] px-3 py-2 text-xs text-[var(--espresso)] transition-colors hover:border-[var(--champagne-gold)]"
                  >
                    <RotateCcw size={13} />
                    <span>{copy.replay}</span>
                  </button>
                </div>

                <div className="num-tabular text-xs text-[var(--ink-secondary)]">
                  <span>{copy.timelineHeading}</span>
                  <span className="mx-2 text-[var(--border-hairline-strong)]">|</span>
                  <span className="font-medium text-[var(--espresso)]">
                    {elapsedSec}s
                  </span>
                  <span className="text-[var(--ink-muted)]"> / {totalSec}s</span>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={1}
                step={0.002}
                value={progress}
                aria-label={copy.timelineHeading}
                onChange={(e) => handleScrub(parseFloat(e.target.value))}
                className="mt-4 w-full cursor-pointer accent-[var(--champagne-gold)]"
              />
              <p className="mt-2 text-[11px] text-[var(--ink-muted)]">{copy.focalNote}</p>
            </div>
          </section>

          {/* Controls Sidebar */}
          <aside className="flex flex-col gap-5 border border-[var(--border-hairline)] bg-[var(--porcelain)] p-5">
            {/* Target Selector */}
            <div>
              <label
                htmlFor="motion-target-select"
                className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]"
              >
                {copy.targetLabel}
              </label>
              <select
                id="motion-target-select"
                value={selectedTarget}
                onChange={(e) =>
                  setSelectedTarget(e.target.value as HeroMotionTargetKey)
                }
                className="w-full border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)] px-3 py-2 text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
              >
                {TARGET_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {TARGET_LABELS[locale][key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="arch-rule" />

            {/* Timing Controls */}
            <div className="flex flex-col gap-4">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
                {copy.timingHeading}
              </h3>

              {selectedTarget === 'imageMask' ? (
                <>
                  <SliderField
                    label={copy.startLabel}
                    value={config.imageMask.start}
                    min={0}
                    max={2.5}
                    step={0.05}
                    onChange={(v) => updateImageField('start', v)}
                  />
                  <SliderField
                    label={copy.durationLabel}
                    value={config.imageMask.duration}
                    min={0.2}
                    max={2.5}
                    step={0.05}
                    onChange={(v) => updateImageField('duration', v)}
                  />
                  <SelectField
                    label={copy.easeLabel}
                    value={config.imageMask.ease}
                    options={MOTION_EASE_OPTIONS}
                    onChange={(v) => updateImageField('ease', v as MotionEase)}
                  />
                  <SliderField
                    label={copy.scaleFromLabel}
                    value={config.imageMask.scaleFrom}
                    min={1}
                    max={1.25}
                    step={0.01}
                    onChange={(v) => updateImageField('scaleFrom', v)}
                  />
                  <SelectField
                    label={copy.maskDirLabel}
                    value={config.imageMask.maskDirection}
                    options={MASK_DIRECTION_OPTIONS}
                    onChange={(v) =>
                      updateImageField('maskDirection', v as MaskDirection)
                    }
                  />
                </>
              ) : (
                <>
                  <SliderField
                    label={copy.startLabel}
                    value={config[selectedTarget].start}
                    min={0}
                    max={2.5}
                    step={0.05}
                    onChange={(v) =>
                      updateElementField(selectedTarget, 'start', v)
                    }
                  />
                  <SliderField
                    label={copy.durationLabel}
                    value={config[selectedTarget].duration}
                    min={0.15}
                    max={2.2}
                    step={0.05}
                    onChange={(v) =>
                      updateElementField(selectedTarget, 'duration', v)
                    }
                  />
                  <SelectField
                    label={copy.easeLabel}
                    value={config[selectedTarget].ease}
                    options={MOTION_EASE_OPTIONS}
                    onChange={(v) =>
                      updateElementField(selectedTarget, 'ease', v as MotionEase)
                    }
                  />
                  <SliderField
                    label={copy.staggerLabel}
                    value={config[selectedTarget].stagger}
                    min={0}
                    max={0.4}
                    step={0.01}
                    onChange={(v) =>
                      updateElementField(selectedTarget, 'stagger', v)
                    }
                  />
                  <SliderField
                    label={copy.translateXLabel}
                    value={config[selectedTarget].x}
                    min={-80}
                    max={80}
                    step={2}
                    onChange={(v) => updateElementField(selectedTarget, 'x', v)}
                  />
                  <SliderField
                    label={copy.translateYLabel}
                    value={config[selectedTarget].y}
                    min={-80}
                    max={80}
                    step={2}
                    onChange={(v) => updateElementField(selectedTarget, 'y', v)}
                  />
                </>
              )}
            </div>

            <div className="arch-rule" />

            {/* Parallax Controls */}
            <div className="flex flex-col gap-4">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-[var(--cognac-leather)]">
                {copy.parallaxHeading}
              </h3>

              <SliderField
                label={copy.parallaxIntensity}
                value={config.parallax.intensity}
                min={0}
                max={30}
                step={1}
                onChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    parallax: {...prev.parallax, intensity: v},
                  }))
                }
              />

              <SliderField
                label={`${copy.parallaxPreview} (%)`}
                value={parallaxOffset}
                min={0}
                max={100}
                step={1}
                onChange={setParallaxOffset}
              />
            </div>

            <div className="arch-rule" />

            {/* Live JSON Snapshot */}
            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                HeroMotionConfig ({preset})
              </p>
              <pre className="max-h-44 overflow-auto border border-[var(--border-hairline)] bg-[var(--warm-ivory)] p-2.5 font-mono text-[10px] leading-relaxed text-[var(--ink-secondary)]">
                {JSON.stringify(
                  selectedTarget === 'imageMask'
                    ? config.imageMask
                    : config[selectedTarget],
                  null,
                  2
                )}
              </pre>
            </div>
          </aside>
        </div>
        )}
      </main>
    </div>
  )
}

function SliderField({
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

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs text-[var(--ink-secondary)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)] px-2.5 py-1.5 text-xs text-[var(--espresso)] outline-none focus:border-[var(--champagne-gold)]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}
