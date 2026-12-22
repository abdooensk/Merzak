'use client'

import {useState} from 'react'
import {ArrowUpRight, Check, Copy, EyeOff, Grid2X2, Menu, X} from 'lucide-react'
import {Link} from '@/i18n/routing'
import {Button, buttonVariants} from '@/components/ui/button'
import {
  COLOR_TOKENS,
  GRID_PRESETS,
  SPACING_TOKENS,
  TYPE_SCALE_TOKENS,
  contrastRatio,
  wcagGrade,
} from '@/lib/design-system/tokens'
import {
  CLINIC_MEDIA_ASSETS,
  PROVISIONAL_HERO_ASSET,
  UNPUBLISHED_CLINICAL_ASSETS,
  type ClinicMediaAsset,
} from '@/lib/assets/clinic-media'

type Locale = 'ar' | 'fr' | 'en'
type PreviewSurface = 'warm-ivory' | 'porcelain' | 'soft-sand' | 'espresso'
type ViewportMode = 'fluid' | 'desktop' | 'tablet' | 'mobile'
type AspectMode = '16/9' | '21/9' | '5/4' | '4/5' | '3/4'
type FocalMode = 'top' | 'center' | 'bottom'
type MediaFilter = 'all' | 'hero' | 'spaces' | 'details' | 'materials' | 'reception' | 'review' | 'held'

const LABELS = {
  en: {
    brand: 'Merzak Design Lab',
    nav: {
      palette: 'Palette',
      typography: 'Typography',
      grid: 'Grid',
      buttons: 'Buttons',
      media: 'Media',
    },
    introEyebrow: 'Phase 1 · Warm Architectural Luxury',
    introTitle: 'Foundation tokens & visual calibration.',
    introBody:
      'Internal development preview for evaluating color harmony, Arabic/French/English typography, spacing rhythm, button states, and verified Merzak Dental Clinic photography prior to homepage implementation.',
    openHome: 'View Current Site',
    viewportLabel: 'Preview width',
    paletteTitle: 'Color Palette & Contrast',
    paletteBody:
      'Warm Ivory serves as the dominant field and Espresso carries primary ink. Cognac Leather, Honey Oak, Botanical Green, and Champagne Gold remain restrained accents derived directly from clinic materiality.',
    paletteAllocation:
      '60% Warm Ivory canvas · 30% Porcelain & Soft Sand surfaces · 10% Espresso ink & restrained accents',
    vsIvory: 'vs Ivory',
    vsEspresso: 'vs Espresso',
    copied: 'Copied',
    copyHex: 'Copy hex',
    typeTitle: 'Responsive Typography',
    typeBody:
      'Cormorant Garamond and DM Sans anchor Latin locales while Alexandria anchors Arabic RTL with calibrated leading and zero letter-spacing. Queue numerals render in tabular alignment.',
    showSpecs: 'Show CSS specs',
    hideSpecs: 'Hide CSS specs',
    gridTitle: 'Spacing & Architectural Grid',
    gridBody:
      'Consistent 12-column grid with fluid page gutters and hairline dividers. Outer container padding always equals or exceeds inner spacing.',
    showOverlay: 'Show 12-column overlay',
    hideOverlay: 'Hide 12-column overlay',
    buttonsTitle: 'Button System & States',
    buttonsBody:
      'Sharp 2px architectural geometry with calm compositor-only transitions, Champagne Gold focus-visible rings, and minimum 40–44px touch targets.',
    surfaceLabel: 'Surface context',
    sizeLabel: 'Button size',
    enabledLabel: 'Interactive',
    disabledLabel: 'Disabled',
    mediaTitle: 'Verified Clinic Photography',
    mediaBody:
      'All 11 uploaded Merzak Dental Clinic photographs are cataloged below at native 1920 × 1536 (5:4) resolution. Zero stock or AI-generated imagery is used.',
    heroStageTitle: 'Provisional Hero Framing Study (IMG_3452)',
    heroStageNote:
      'Framing study only — the full cinematic hero is scheduled for Phase 3.',
    aspectLabel: 'Aspect ratio',
    focalLabel: 'Focal position',
    thirdsOn: 'Hide rule of thirds',
    thirdsOff: 'Show rule of thirds',
    scrimOn: 'Hide contrast scrim',
    scrimOff: 'Show contrast scrim',
    filterAll: 'All (11)',
    filterHero: 'Hero',
    filterSpaces: 'Spaces',
    filterDetails: 'Details',
    filterMaterials: 'Materials',
    filterReception: 'Reception',
    filterReview: 'Review',
    filterHeld: 'Held',
    heldNotice: 'Held · Pending consent & privacy check',
    heldBody:
      'Clinical imagery is intentionally withheld from rendering until explicit patient consent and radiographic privacy clearance are completed.',
    statusText: {
      'provisional-hero': 'Provisional hero',
      approved: 'Approved interior',
      'review-needed': 'Needs visual review',
      unpublished: 'Held · Unpublished',
    },
    focalOptions: {top: 'Top', center: 'Center', bottom: 'Bottom'},
    mediaSummary: 'Public catalog: 9 · Held unpublished clinical: 2 · Provisional Hero: IMG_3452_35e43120.webp',
    responsiveTitle: 'Responsive Composition Check',
    responsiveBody:
      'Switch preview width above to inspect how a standard editorial split, hairline list, and media frame adapt cleanly across desktop, tablet, and mobile viewports.',
    footerNote: 'Development-only preview · Returns 404 in production builds',
  },
  fr: {
    brand: 'Merzak Design Lab',
    nav: {
      palette: 'Palette',
      typography: 'Typographie',
      grid: 'Grille',
      buttons: 'Boutons',
      media: 'Médias',
    },
    introEyebrow: 'Phase 1 · Luxe architectural chaleureux',
    introTitle: 'Tokens fondateurs et calibration visuelle.',
    introBody:
      'Aperçu interne de développement pour valider les couleurs, la typographie arabe/française/anglaise, le rythme des espacements, les boutons et les photographies vérifiées de Merzak Dental Clinic.',
    openHome: 'Voir le site actuel',
    viewportLabel: 'Largeur d’aperçu',
    paletteTitle: 'Palette & Contraste',
    paletteBody:
      'Ivoire chaud porte le fond dominant et Espresso assure la typographie principale. Cuir cognac, chêne miel, vert botanique et or champagne restent des accents mesurés.',
    paletteAllocation:
      '60 % Ivoire chaud · 30 % Porcelaine & Sable doux · 10 % Espresso & accents mesurés',
    vsIvory: 'sur Ivoire',
    vsEspresso: 'sur Espresso',
    copied: 'Copié',
    copyHex: 'Copier le hex',
    typeTitle: 'Typographie responsive',
    typeBody:
      'Cormorant Garamond et DM Sans structurent les langues latines tandis qu’Alexandria porte l’arabe RTL avec une interligne calibrée et sans espacement forcé.',
    showSpecs: 'Afficher les specs CSS',
    hideSpecs: 'Masquer les specs CSS',
    gridTitle: 'Espacements & Grille architecturale',
    gridBody:
      'Grille 12 colonnes avec marges fluides et filets fins de 1px. Les marges externes restent toujours supérieures ou égales aux gouttières internes.',
    showOverlay: 'Afficher la grille 12 col.',
    hideOverlay: 'Masquer la grille 12 col.',
    buttonsTitle: 'Système de boutons & états',
    buttonsBody:
      'Géométrie architecturale nette (2px), transitions fluides sans effet superflu, contour de focus Or champagne et cibles tactiles minimales de 40–44px.',
    surfaceLabel: 'Surface',
    sizeLabel: 'Taille',
    enabledLabel: 'Interactif',
    disabledLabel: 'Désactivé',
    mediaTitle: 'Photographies vérifiées de la clinique',
    mediaBody:
      'Les 11 photographies réelles de Merzak Dental Clinic sont cataloguées en 1920 × 1536 (5:4). Aucune image de stock ou générée par IA n’est utilisée.',
    heroStageTitle: 'Étude de cadrage Hero provisoire (IMG_3452)',
    heroStageNote:
      'Étude de cadrage uniquement — le hero cinématique complet sera réalisé en Phase 3.',
    aspectLabel: 'Format',
    focalLabel: 'Point focal',
    thirdsOn: 'Masquer les tiers',
    thirdsOff: 'Afficher les tiers',
    scrimOn: 'Masquer le voile',
    scrimOff: 'Afficher le voile',
    filterAll: 'Tout (11)',
    filterHero: 'Hero',
    filterSpaces: 'Espaces',
    filterDetails: 'Détails',
    filterMaterials: 'Matières',
    filterReception: 'Accueil',
    filterReview: 'À revoir',
    filterHeld: 'Retenues',
    heldNotice: 'Retenue · Consentement & confidentialité requis',
    heldBody:
      'Ces photographies cliniques ne sont pas affichées tant que le consentement patient et la vérification radiographique ne sont pas validés.',
    statusText: {
      'provisional-hero': 'Hero provisoire',
      approved: 'Intérieur validé',
      'review-needed': 'Révision visuelle',
      unpublished: 'Retenue · Non publiée',
    },
    focalOptions: {top: 'Haut', center: 'Centre', bottom: 'Bas'},
    mediaSummary: 'Catalogue public : 9 · Cliniques retenues : 2 · Hero provisoire : IMG_3452_35e43120.webp',
    responsiveTitle: 'Vérification responsive',
    responsiveBody:
      'Changez la largeur d’aperçu ci-dessus pour observer l’adaptation d’une grille asymétrique, des filets et des cadrages photo sur desktop, tablette et mobile.',
    footerNote: 'Aperçu de développement uniquement · Retourne 404 en production',
  },
  ar: {
    brand: 'مختبر تصميم مرزاق',
    nav: {
      palette: 'الألوان',
      typography: 'الخطوط',
      grid: 'الشبكة',
      buttons: 'الأزرار',
      media: 'الصور',
    },
    introEyebrow: 'المرحلة 1 · الفخامة المعمارية الدافئة',
    introTitle: 'أسس الهوية البصرية والمعايرة الأولية.',
    introBody:
      'صفحة معاينة مخصصة لبيئة التطوير فقط لاختبار الألوان والخطوط العربية والفرنسية والإنجليزية والمسافات والأزرار والصور الحقيقية لعيادة مرزاق لطب الأسنان قبل إعادة تصميم الواجهة.',
    openHome: 'عرض الموقع الحالي',
    viewportLabel: 'عرض المعاينة',
    paletteTitle: 'لوحة الألوان والتباين',
    paletteBody:
      'العاجي الدافئ يشكل الخلفية الأساسية، والإسبريسو يحمل النصوص الرئيسية، بينما تُستخدم ألوان الكونياك والبلوط والأخضر النباتي والذهبي كإضافات متزنة مستوحاة من مواد العيادة.',
    paletteAllocation:
      '60% خلفية عاجية دافئة · 30% أسطح خزفية ورملية · 10% نصوص إسبريسو ولمسات هادئة',
    vsIvory: 'مقابل العاجي',
    vsEspresso: 'مقابل الإسبريسو',
    copied: 'تم النسخ',
    copyHex: 'نسخ الكود',
    typeTitle: 'النظام الطباعي المتجاوب',
    typeBody:
      'يعتمد العرض العربي على خط Alexandria بمسافات أسطر مريحة ودون تباعد حروف، بينما تعتمد اللغتان الفرنسية والإنجليزية على Cormorant Garamond و DM Sans مع أرقام جدولية دقيقة.',
    showSpecs: 'إظهار خصائص CSS',
    hideSpecs: 'إخفاء خصائص CSS',
    gridTitle: 'المسافات والشبكة المعمارية',
    gridBody:
      'شبكة معمارية من 12 عموداً بهوامش مرنة وخطوط فاصلة دقيقة بسمك 1px مع احترام توازن المساحات الخارجية والداخلية.',
    showOverlay: 'إظهار شبكة 12 عموداً',
    hideOverlay: 'إخفاء شبكة 12 عموداً',
    buttonsTitle: 'نظام الأزرار وحالات التفاعل',
    buttonsBody:
      'حواف معمارية دقيقة (2px) واستجابة سلسة دون مبالغة، مع إطار تركيز بلون الذهبي الشامبانيا ومساحات لمس مناسبة للهاتف.',
    surfaceLabel: 'لون الخلفية',
    sizeLabel: 'الحجم',
    enabledLabel: 'نشط',
    disabledLabel: 'معطل',
    mediaTitle: 'أرشيف الصور الحقيقية للعيادة',
    mediaBody:
      'تم توثيق جميع الصور الـ 11 المرفوعة لعيادة مرزاق لطب الأسنان بدقتها الأصلية 1920 × 1536 (5:4) دون أي صور بديلة أو مولدة بالذكاء الاصطناعي.',
    heroStageTitle: 'دراسة تأطير صورة الواجهة المبدئية (IMG_3452)',
    heroStageNote: 'معاينة لتأطير الصورة فقط — تصميم الواجهة السينمائية مقرر في المرحلة 3.',
    aspectLabel: 'نسبة العرض',
    focalLabel: 'نقطة التركيز',
    thirdsOn: 'إخفاء خطوط التثليث',
    thirdsOff: 'إظهار خطوط التثليث',
    scrimOn: 'إخفاء طبقة التعتيم',
    scrimOff: 'إظهار طبقة التعتيم',
    filterAll: 'الكل (11)',
    filterHero: 'الواجهة',
    filterSpaces: 'المساحات',
    filterDetails: 'التفاصيل',
    filterMaterials: 'الخامات',
    filterReception: 'الاستقبال',
    filterReview: 'للمراجعة',
    filterHeld: 'محجوبة',
    heldNotice: 'محجوبة · بانتظار موافقة المريض وفحص الخصوصية',
    heldBody:
      'يُمتنع عن عرض الصور السريرية لحين استكمال موافقات المرضى الصريحة وفحص خصوصية الأشعة والمحتوى الطبي.',
    statusText: {
      'provisional-hero': 'واجهة مبدئية',
      approved: 'معتمدة داخلياً',
      'review-needed': 'تحتاج مراجعة',
      unpublished: 'محجوبة · غير منشورة',
    },
    focalOptions: {top: 'أعلى', center: 'وسط', bottom: 'أسفل'},
    mediaSummary: 'الصور العامة: 9 · السريرية المحجوبة: 2 · الواجهة المبدئية: IMG_3452_35e43120.webp',
    responsiveTitle: 'معاينة التجاوب المعماري',
    responsiveBody:
      'يمكنك تغيير عرض المعاينة من الأعلى للتحقق من توازن الشبكة والنصوص والصور عبر الشاشات الكبيرة واللوحية والهواتف.',
    footerNote: 'صفحة تطوير داخلية فقط · ترجع خطأ 404 في نسخة الإنتاج',
  },
} as const

const SURFACE_STYLES: Record<
  PreviewSurface,
  {label: string; bg: string; text: string; muted: string; border: string; isDark: boolean}
> = {
  'warm-ivory': {
    label: 'Warm Ivory',
    bg: 'var(--warm-ivory)',
    text: 'var(--espresso)',
    muted: 'var(--ink-muted)',
    border: 'var(--border-hairline)',
    isDark: false,
  },
  porcelain: {
    label: 'Porcelain',
    bg: 'var(--porcelain)',
    text: 'var(--espresso)',
    muted: 'var(--ink-muted)',
    border: 'var(--border-hairline)',
    isDark: false,
  },
  'soft-sand': {
    label: 'Soft Sand',
    bg: 'var(--soft-sand)',
    text: 'var(--espresso)',
    muted: 'var(--ink-secondary)',
    border: 'var(--border-hairline-strong)',
    isDark: false,
  },
  espresso: {
    label: 'Espresso',
    bg: 'var(--espresso)',
    text: 'var(--porcelain)',
    muted: 'var(--ink-on-dark-muted)',
    border: 'var(--border-hairline-dark)',
    isDark: true,
  },
}

const VIEWPORT_MAX_WIDTH: Record<ViewportMode, string> = {
  fluid: '100%',
  desktop: '1440px',
  tablet: '768px',
  mobile: '390px',
}

const FOCAL_MAP: Record<FocalMode, string> = {
  top: 'center 25%',
  center: 'center 68%',
  bottom: 'center 88%',
}

const ASPECT_STYLE_MAP: Record<AspectMode, string> = {
  '16/9': '16 / 9',
  '21/9': '21 / 9',
  '5/4': '5 / 4',
  '4/5': '4 / 5',
  '3/4': '3 / 4',
}

export function DesignLabView({locale}: {locale: Locale}) {
  const copy = LABELS[locale]
  const isRtl = locale === 'ar'

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showTypeSpecs, setShowTypeSpecs] = useState(true)
  const [showGridOverlay, setShowGridOverlay] = useState(true)
  const [surface, setSurface] = useState<PreviewSurface>('warm-ivory')
  const [buttonSize, setButtonSize] = useState<'sm' | 'default' | 'lg'>('default')
  const [viewport, setViewport] = useState<ViewportMode>('fluid')
  const [heroAspect, setHeroAspect] = useState<AspectMode>('16/9')
  const [heroFocal, setHeroFocal] = useState<FocalMode>('center')
  const [showThirds, setShowThirds] = useState(false)
  const [showScrim, setShowScrim] = useState(true)
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all')

  async function handleCopy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedId(id)
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current))
      }, 1500)
    } catch {
      // Clipboard API may be blocked in restricted iframes
    }
  }

  const activeSurface = SURFACE_STYLES[surface]

  const filteredAssets: ClinicMediaAsset[] = CLINIC_MEDIA_ASSETS.filter((asset) => {
    if (mediaFilter === 'all') return true
    if (mediaFilter === 'review') return asset.status === 'review-needed'
    if (mediaFilter === 'held') return asset.status === 'unpublished'
    return asset.category === mediaFilter
  })

  const navItems = [
    ['#palette', copy.nav.palette],
    ['#typography', copy.nav.typography],
    ['#grid', copy.nav.grid],
    ['#buttons', copy.nav.buttons],
    ['#media', copy.nav.media],
  ] as const

  const filterButtons: {id: MediaFilter; label: string}[] = [
    {id: 'all', label: copy.filterAll},
    {id: 'hero', label: copy.filterHero},
    {id: 'spaces', label: copy.filterSpaces},
    {id: 'details', label: copy.filterDetails},
    {id: 'materials', label: copy.filterMaterials},
    {id: 'reception', label: copy.filterReception},
    {id: 'review', label: copy.filterReview},
    {id: 'held', label: copy.filterHeld},
  ]

  return (
    <div
      className={`min-h-screen bg-[var(--warm-ivory)] text-[var(--espresso)] locale-${locale}`}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Top Bar Contract: Brand title | 5 single-line nav links | single locale switcher action */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--warm-ivory)]/95 backdrop-blur-sm">
        <div className="arch-container flex min-h-[68px] items-center justify-between gap-8">
          <Link
            href="/design-lab"
            locale={locale}
            className="whitespace-nowrap shrink-0 text-[16px] font-medium tracking-[0.01em] text-[var(--espresso)]"
            style={{fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)'}}
          >
            {copy.brand}
          </Link>

          <nav
            aria-label="Design Lab sections"
            className="hidden md:flex items-center gap-7 text-[12px] text-[var(--ink-secondary)]"
          >
            {navItems.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[var(--champagne-gold)] hover:text-[var(--espresso)]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 text-[11px]" aria-label="Language">
              {([
                ['ar', 'عربي'],
                ['fr', 'FR'],
                ['en', 'EN'],
              ] as const).map(([code, label]) => (
                <Link
                  key={code}
                  href="/design-lab"
                  locale={code}
                  aria-current={locale === code ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                    locale === code
                      ? 'border-b border-[var(--champagne-gold)] text-[var(--espresso)] font-medium'
                      : 'text-[var(--ink-muted)] hover:text-[var(--espresso)]'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>

            <button
              type="button"
              className="md:hidden inline-flex size-10 items-center justify-center text-[var(--espresso)]"
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Design Lab navigation"
            className="md:hidden border-t border-[var(--border-hairline)] bg-[var(--porcelain)] px-5 py-4 flex flex-col"
          >
            {navItems.map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[var(--border-hairline)] py-3 text-[13px] text-[var(--espresso)] last:border-b-0"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto transition-[max-width] duration-300" style={{maxWidth: VIEWPORT_MAX_WIDTH[viewport]}}>
        {/* Opening Masthead */}
        <section className="arch-container pt-14 pb-16 md:pt-20 md:pb-24 border-b border-[var(--border-hairline)]">
          <p className="text-[12px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-5">
            {copy.introEyebrow}
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <h1
                className="m-0 font-normal text-[var(--espresso)]"
                style={{
                  fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                  fontSize: 'var(--text-h1)',
                  lineHeight: isRtl ? 1.28 : 1.06,
                  letterSpacing: isRtl ? '0' : '-0.025em',
                  textWrap: 'balance',
                }}
              >
                {copy.introTitle}
              </h1>
            </div>
            <div className="lg:col-span-5 flex flex-col items-start gap-6">
              <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)] prose-measure">
                {copy.introBody}
              </p>
              <Link
                href="/"
                locale={locale}
                className={buttonVariants({variant: 'link', size: 'link'})}
              >
                <span>{copy.openHome}</span>
                <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Viewport Simulator Bar */}
          <div className="mt-12 pt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
            <span className="text-[11px] tracking-[0.08em] text-[var(--ink-muted)] rtl:tracking-normal">
              {copy.viewportLabel} · <span className="num-tabular">{VIEWPORT_MAX_WIDTH[viewport]}</span>
            </span>
            <div className="flex flex-wrap items-center gap-1 bg-[var(--surface-sand-soft)] p-1 border border-[var(--border-hairline)]">
              {([
                ['fluid', 'Fluid'],
                ['desktop', '1440px'],
                ['tablet', '768px'],
                ['mobile', '390px'],
              ] as const).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewport(mode)}
                  className={`px-3.5 py-1.5 text-[12px] num-tabular whitespace-nowrap shrink-0 transition-colors ${
                    viewport === mode
                      ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--espresso)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 1. COLOR PALETTE & CONTRAST */}
        <section id="palette" className="arch-container scroll-mt-20 py-16 md:py-24 border-b border-[var(--border-hairline)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-3">
                01
              </p>
              <h2
                className="m-0 font-normal text-[var(--espresso)]"
                style={{
                  fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                  fontSize: 'var(--text-h2)',
                  lineHeight: isRtl ? 1.32 : 1.12,
                }}
              >
                {copy.paletteTitle}
              </h2>
            </div>
            <div className="lg:col-span-8 flex items-end">
              <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)] prose-measure">
                {copy.paletteBody}
              </p>
            </div>
          </div>

          {/* 60 / 30 / 10 Proportional Band */}
          <div className="mb-12">
            <div className="flex h-10 w-full border border-[var(--border-hairline)] overflow-hidden">
              <div className="w-[60%] bg-[var(--warm-ivory)]" title="60% Warm Ivory" />
              <div className="w-[20%] bg-[var(--porcelain)] border-s border-[var(--border-hairline)]" title="Porcelain" />
              <div className="w-[10%] bg-[var(--soft-sand)]" title="Soft Sand" />
              <div className="w-[5%] bg-[var(--espresso)]" title="Espresso" />
              <div className="w-[2%] bg-[var(--cognac-leather)]" title="Cognac" />
              <div className="w-[1.5%] bg-[var(--honey-oak)]" title="Honey Oak" />
              <div className="w-[0.8%] bg-[var(--botanical-green)]" title="Botanical" />
              <div className="w-[0.7%] bg-[var(--champagne-gold)]" title="Champagne" />
            </div>
            <p className="mt-3 text-[11px] text-[var(--ink-muted)] num-tabular">
              {copy.paletteAllocation}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {COLOR_TOKENS.map((token) => {
              const onIvory = contrastRatio(token.hex, '#F6F2EA')
              const onEspresso = contrastRatio(token.hex, '#29231E')
              const labelName =
                locale === 'ar' ? token.nameAr : locale === 'fr' ? token.nameFr : token.name
              const usage =
                locale === 'ar' ? token.usageAr : locale === 'fr' ? token.usageFr : token.usageEn
              const isCopied = copiedId === token.id

              return (
                <article key={token.id} className="flex flex-col border-b border-[var(--border-hairline)] pb-6">
                  <div
                    className="h-28 w-full border border-[var(--border-hairline)] mb-4"
                    style={{backgroundColor: token.hex}}
                    aria-label={`${token.name} swatch ${token.hex}`}
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="m-0 text-[16px] font-medium text-[var(--espresso)]">
                        {labelName}
                      </h3>
                      <p className="m-0 mt-1 text-[12px] text-[var(--ink-muted)] num-tabular">
                        {token.hex} · {token.cssVar}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(token.id, token.hex)}
                      aria-label={`${copy.copyHex} ${token.hex}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 px-2.5 text-[11px] text-[var(--ink-secondary)] border border-[var(--border-hairline)] hover:border-[var(--champagne-gold)] hover:text-[var(--espresso)] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{isCopied ? copy.copied : token.hex}</span>
                    </button>
                  </div>
                  <p className="m-0 mt-3 text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                    {usage}
                  </p>
                  <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)] num-tabular">
                    <span>
                      {copy.vsIvory}: {onIvory}:1 ({wcagGrade(onIvory)})
                    </span>
                    <span>
                      {copy.vsEspresso}: {onEspresso}:1
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* 2. RESPONSIVE TYPOGRAPHY */}
        <section id="typography" className="arch-container scroll-mt-20 py-16 md:py-24 border-b border-[var(--border-hairline)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-[11px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-3">
                02
              </p>
              <h2
                className="m-0 font-normal text-[var(--espresso)] mb-4"
                style={{
                  fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                  fontSize: 'var(--text-h2)',
                  lineHeight: isRtl ? 1.32 : 1.12,
                }}
              >
                {copy.typeTitle}
              </h2>
              <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)] prose-measure">
                {copy.typeBody}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTypeSpecs((prev) => !prev)}
              className="self-start md:self-auto"
            >
              {showTypeSpecs ? copy.hideSpecs : copy.showSpecs}
            </Button>
          </div>

          <div className="border-t border-[var(--border-hairline)]">
            {TYPE_SCALE_TOKENS.map((item) => {
              const sample =
                locale === 'ar' ? item.sampleAr : locale === 'fr' ? item.sampleFr : item.sampleEn
              const lineHeight = isRtl ? item.lineHeightRtl : item.lineHeightLtr
              const tracking = isRtl ? '0' : item.trackingLtr

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 py-8 border-b border-[var(--border-hairline)] items-baseline"
                >
                  <div className="lg:col-span-3">
                    <p className="m-0 text-[13px] font-medium text-[var(--espresso)]">
                      {item.label}
                    </p>
                    {showTypeSpecs && (
                      <p className="m-0 mt-1.5 text-[11px] leading-[1.6] text-[var(--ink-muted)] num-tabular">
                        {item.cssVar}
                        <br />
                        {item.sizeFormula}
                        <br />
                        wt {item.weight} · lh {lineHeight} · ls {tracking}
                      </p>
                    )}
                  </div>
                  <div className="lg:col-span-9 min-w-0">
                    <p
                      className={`m-0 text-[var(--espresso)] ${item.isNumeric ? 'num-tabular' : ''} ${
                        item.id === 'body' || item.id === 'lead' ? 'prose-measure' : ''
                      }`}
                      style={{
                        fontFamily:
                          item.isDisplay && !isRtl
                            ? 'var(--font-editorial)'
                            : isRtl
                              ? 'var(--font-alex)'
                              : 'var(--font-latin)',
                        fontSize: `var(${item.cssVar})`,
                        fontWeight: item.weight,
                        lineHeight,
                        letterSpacing: tracking,
                        textWrap: item.isDisplay ? 'balance' : 'pretty',
                      }}
                    >
                      {sample}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 3. SPACING & ARCHITECTURAL GRID */}
        <section id="grid" className="arch-container scroll-mt-20 py-16 md:py-24 border-b border-[var(--border-hairline)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-[11px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-3">
                03
              </p>
              <h2
                className="m-0 font-normal text-[var(--espresso)] mb-4"
                style={{
                  fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                  fontSize: 'var(--text-h2)',
                  lineHeight: isRtl ? 1.32 : 1.12,
                }}
              >
                {copy.gridTitle}
              </h2>
              <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)] prose-measure">
                {copy.gridBody}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowGridOverlay((prev) => !prev)}
              className="self-start md:self-auto"
            >
              <Grid2X2 size={14} aria-hidden="true" />
              <span>{showGridOverlay ? copy.hideOverlay : copy.showOverlay}</span>
            </Button>
          </div>

          {/* 12-Column Live Grid Visualization */}
          <div className="relative mb-14 border border-[var(--border-hairline)] bg-[var(--porcelain)] p-5 md:p-8 overflow-hidden">
            {showGridOverlay && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 px-5 md:px-8 grid grid-cols-12 gap-[var(--grid-gap)]"
              >
                {Array.from({length: 12}).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-full border-x border-[var(--champagne-gold)]/20 bg-[var(--soft-sand)]/15"
                  />
                ))}
              </div>
            )}

            <div className="relative z-10 flex flex-col gap-6">
              {GRID_PRESETS.map((preset) => (
                <div key={preset.id} className="grid grid-cols-12 gap-[var(--grid-gap)] items-stretch">
                  <div
                    style={{gridColumn: `span ${preset.columns[0]} / span ${preset.columns[0]}`}}
                    className="min-h-[58px] border border-[var(--border-hairline-strong)] bg-[var(--warm-ivory)]/90 px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <span className="text-[12px] font-medium text-[var(--espresso)] truncate">
                      {preset.name}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)] num-tabular shrink-0">
                      {preset.columns[0]} col
                    </span>
                  </div>
                  <div
                    style={{gridColumn: `span ${preset.columns[1]} / span ${preset.columns[1]}`}}
                    className="min-h-[58px] border border-[var(--border-hairline)] bg-[var(--surface-sand-soft)]/80 px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <span className="text-[11px] text-[var(--ink-secondary)] truncate hidden sm:inline">
                      {preset.usage}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)] num-tabular shrink-0">
                      {preset.columns[1]} col
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Spacing Token Scale */}
          <div className="border-t border-[var(--border-hairline)]">
            {SPACING_TOKENS.map((space) => (
              <div
                key={space.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 py-4 border-b border-[var(--border-hairline)] items-center"
              >
                <div className="sm:col-span-3 text-[12px] font-medium text-[var(--espresso)]">
                  {space.token} · <span className="text-[var(--ink-muted)] font-normal num-tabular">{space.cssVar}</span>
                </div>
                <div className="sm:col-span-3">
                  <div
                    className="h-2.5 bg-[var(--cognac-leather)]"
                    style={{width: `${Math.min(space.pxPreview * 2, 192)}px`, maxWidth: '100%'}}
                  />
                </div>
                <div className="sm:col-span-2 text-[12px] text-[var(--ink-secondary)] num-tabular">
                  {space.value}
                </div>
                <div className="sm:col-span-4 text-[12px] text-[var(--ink-muted)]">
                  {space.purpose}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. BUTTON SYSTEM & INTERACTION STATES */}
        <section id="buttons" className="arch-container scroll-mt-20 py-16 md:py-24 border-b border-[var(--border-hairline)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            <div className="lg:col-span-4">
              <p className="text-[11px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-3">
                04
              </p>
              <h2
                className="m-0 font-normal text-[var(--espresso)]"
                style={{
                  fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                  fontSize: 'var(--text-h2)',
                  lineHeight: isRtl ? 1.32 : 1.12,
                }}
              >
                {copy.buttonsTitle}
              </h2>
            </div>
            <div className="lg:col-span-8 flex items-end">
              <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)] prose-measure">
                {copy.buttonsBody}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-[var(--ink-muted)] me-2">{copy.surfaceLabel}</span>
              <div className="flex flex-wrap items-center gap-1 bg-[var(--surface-sand-soft)] p-1 border border-[var(--border-hairline)]">
                {(Object.keys(SURFACE_STYLES) as PreviewSurface[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSurface(key)}
                    className={`px-3 py-1.5 text-[12px] whitespace-nowrap shrink-0 transition-colors ${
                      surface === key
                        ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--espresso)]'
                    }`}
                  >
                    {SURFACE_STYLES[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[var(--ink-muted)] me-2">{copy.sizeLabel}</span>
              <div className="flex items-center gap-1 bg-[var(--surface-sand-soft)] p-1 border border-[var(--border-hairline)]">
                {(['sm', 'default', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setButtonSize(sz)}
                    className={`px-3 py-1.5 text-[12px] uppercase whitespace-nowrap shrink-0 transition-colors ${
                      buttonSize === sz
                        ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--espresso)]'
                    }`}
                  >
                    {sz === 'default' ? 'md' : sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            className="border p-6 md:p-10 transition-colors duration-200"
            style={{
              backgroundColor: activeSurface.bg,
              color: activeSurface.text,
              borderColor: activeSurface.border,
            }}
          >
            <div className="mb-8">
              <p className="m-0 mb-5 text-[11px] tracking-[0.08em]" style={{color: activeSurface.muted}}>
                {copy.enabledLabel}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                {activeSurface.isDark ? (
                  <>
                    <Button variant="onDarkSolid" size={buttonSize}>
                      <span>{isRtl ? 'حجز تذكرة' : locale === 'fr' ? 'Demander un ticket' : 'Request ticket'}</span>
                      <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
                    </Button>
                    <Button variant="onDark" size={buttonSize}>
                      {isRtl ? 'اكتشف العيادة' : locale === 'fr' ? 'Découvrir la clinique' : 'Discover clinic'}
                    </Button>
                    <Button variant="champagne" size={buttonSize}>
                      {isRtl ? 'تأكيد الموعد' : locale === 'fr' ? 'Confirmer' : 'Confirm action'}
                    </Button>
                    <Button variant="linkOnDark" size="link">
                      <span>{isRtl ? 'عرض المساحات' : locale === 'fr' ? 'Voir les espaces' : 'Explore spaces'}</span>
                      <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="default" size={buttonSize}>
                      <span>{isRtl ? 'حجز تذكرة' : locale === 'fr' ? 'Demander un ticket' : 'Request ticket'}</span>
                      <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
                    </Button>
                    <Button variant="secondary" size={buttonSize}>
                      {isRtl ? 'تتبع الدور' : locale === 'fr' ? 'Suivre la file' : 'Track queue'}
                    </Button>
                    <Button variant="outline" size={buttonSize}>
                      {isRtl ? 'اكتشف العيادة' : locale === 'fr' ? 'Découvrir la clinique' : 'Discover clinic'}
                    </Button>
                    <Button variant="champagne" size={buttonSize}>
                      {isRtl ? 'تأكيد' : locale === 'fr' ? 'Valider' : 'Champagne CTA'}
                    </Button>
                    <Button variant="botanical" size={buttonSize}>
                      {isRtl ? 'متاح الآن' : locale === 'fr' ? 'Disponible' : 'Botanical accent'}
                    </Button>
                    <Button variant="ghost" size={buttonSize}>
                      {isRtl ? 'إلغاء' : locale === 'fr' ? 'Annuler' : 'Cancel'}
                    </Button>
                    <Button variant="link" size="link">
                      <span>{isRtl ? 'عرض التفاصيل' : locale === 'fr' ? 'Voir les détails' : 'View details'}</span>
                      <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="pt-8 border-t" style={{borderColor: activeSurface.border}}>
              <p className="m-0 mb-5 text-[11px] tracking-[0.08em]" style={{color: activeSurface.muted}}>
                {copy.disabledLabel}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant={activeSurface.isDark ? 'onDarkSolid' : 'default'} size={buttonSize} disabled>
                  {isRtl ? 'الطلب متوقف' : locale === 'fr' ? 'Indisponible' : 'Unavailable'}
                </Button>
                <Button variant={activeSurface.isDark ? 'onDark' : 'outline'} size={buttonSize} disabled>
                  {isRtl ? 'إجراء غير متاح' : locale === 'fr' ? 'Action désactivée' : 'Disabled outline'}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 5. REAL CLINIC PHOTOGRAPHY & FRAMING */}
        <section id="media" className="arch-container scroll-mt-20 py-16 md:py-24 border-b border-[var(--border-hairline)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-3">
                05
              </p>
              <h2
                className="m-0 font-normal text-[var(--espresso)]"
                style={{
                  fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                  fontSize: 'var(--text-h2)',
                  lineHeight: isRtl ? 1.32 : 1.12,
                }}
              >
                {copy.mediaTitle}
              </h2>
            </div>
            <div className="lg:col-span-8 flex items-end">
              <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)] prose-measure">
                {copy.mediaBody}
              </p>
            </div>
          </div>

          {/* Provisional Hero Framing Preview — IMG_3452 */}
          <div className="mb-16 border border-[var(--border-hairline)] bg-[var(--porcelain)] p-5 md:p-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
              <div>
                <h3 className="m-0 text-[18px] font-medium text-[var(--espresso)]">
                  {copy.heroStageTitle}
                </h3>
                <p className="m-0 mt-1 text-[12px] text-[var(--ink-muted)]">
                  {PROVISIONAL_HERO_ASSET.filename} · {PROVISIONAL_HERO_ASSET.width} × {PROVISIONAL_HERO_ASSET.height} · {copy.heroStageNote}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="xs" onClick={() => setShowThirds((p) => !p)}>
                  {showThirds ? copy.thirdsOn : copy.thirdsOff}
                </Button>
                <Button variant="outline" size="xs" onClick={() => setShowScrim((p) => !p)}>
                  {showScrim ? copy.scrimOn : copy.scrimOff}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 mb-6 pb-5 border-b border-[var(--border-hairline)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[var(--ink-muted)]">{copy.aspectLabel}</span>
                <div className="flex flex-wrap items-center gap-1 bg-[var(--surface-sand-soft)] p-1 border border-[var(--border-hairline)]">
                  {(['16/9', '21/9', '5/4', '4/5', '3/4'] as AspectMode[]).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setHeroAspect(ratio)}
                      className={`px-2.5 py-1 text-[11px] num-tabular whitespace-nowrap shrink-0 transition-colors ${
                        heroAspect === ratio
                          ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--espresso)]'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[var(--ink-muted)]">{copy.focalLabel}</span>
                <div className="flex items-center gap-1 bg-[var(--surface-sand-soft)] p-1 border border-[var(--border-hairline)]">
                  {(['top', 'center', 'bottom'] as FocalMode[]).map((focal) => (
                    <button
                      key={focal}
                      type="button"
                      onClick={() => setHeroFocal(focal)}
                      className={`px-2.5 py-1 text-[11px] whitespace-nowrap shrink-0 transition-colors ${
                        heroFocal === focal
                          ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--espresso)]'
                      }`}
                    >
                      {copy.focalOptions[focal]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mx-auto transition-[max-width] duration-300" style={{maxWidth: heroAspect === '4/5' || heroAspect === '3/4' ? '460px' : '100%'}}>
              <div
                className="relative w-full overflow-hidden bg-[var(--soft-sand)] border border-[var(--border-hairline)]"
                style={{aspectRatio: ASPECT_STYLE_MAP[heroAspect]}}
              >
                <img
                  src={PROVISIONAL_HERO_ASSET.src}
                  alt={PROVISIONAL_HERO_ASSET.alt[locale]}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-[object-position] duration-300"
                  style={{objectPosition: FOCAL_MAP[heroFocal]}}
                />
                {showScrim && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: isRtl
                        ? 'linear-gradient(270deg, rgba(41,35,30,0.68) 0%, rgba(41,35,30,0.34) 45%, rgba(41,35,30,0.08) 100%), linear-gradient(0deg, rgba(41,35,30,0.42) 0%, transparent 45%)'
                        : 'linear-gradient(90deg, rgba(41,35,30,0.68) 0%, rgba(41,35,30,0.34) 45%, rgba(41,35,30,0.08) 100%), linear-gradient(0deg, rgba(41,35,30,0.42) 0%, transparent 45%)',
                    }}
                  />
                )}
                {showThirds && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({length: 9}).map((_, i) => (
                      <div key={i} className="border border-[var(--porcelain)]/35" />
                    ))}
                  </div>
                )}
              </div>
              <p className="m-0 mt-3 text-[12px] text-[var(--ink-secondary)]">
                {PROVISIONAL_HERO_ASSET.caption[locale]}
              </p>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 bg-[var(--surface-sand-soft)] p-1 border border-[var(--border-hairline)] mb-8 w-fit">
            {filterButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setMediaFilter(btn.id)}
                className={`px-3 py-1.5 text-[12px] whitespace-nowrap shrink-0 transition-colors ${
                  mediaFilter === btn.id
                    ? 'bg-[var(--espresso)] text-[var(--porcelain)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--espresso)]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Complete Asset Catalog */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {filteredAssets.map((asset) => {
              const statusLabel = copy.statusText[asset.status]
              return (
                <article key={asset.id} className="flex flex-col border-b border-[var(--border-hairline)] pb-6">
                  {asset.publicAllowed ? (
                    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[var(--soft-sand)] border border-[var(--border-hairline)] mb-4">
                      <img
                        src={asset.src}
                        alt={asset.alt[locale]}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02]"
                        style={{objectPosition: asset.focalPoint}}
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-[5/4] w-full bg-[var(--surface-sand-soft)] border border-[var(--border-hairline-strong)] mb-4 p-6 flex flex-col justify-between">
                      <div className="flex items-center gap-2 text-[11px] text-[var(--cognac-leather)]">
                        <EyeOff size={15} aria-hidden="true" />
                        <span>{copy.heldNotice}</span>
                      </div>
                      <div>
                        <p className="m-0 text-[13px] font-medium text-[var(--espresso)] num-tabular">
                          {asset.filename}
                        </p>
                        <p className="m-0 mt-2 text-[12px] leading-[1.6] text-[var(--ink-secondary)]">
                          {copy.heldBody}
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="m-0 text-[11px] text-[var(--ink-muted)] num-tabular">
                    {statusLabel} · {asset.width} × {asset.height} · {asset.nativeAspect}
                  </p>
                  <h3 className="m-0 mt-1.5 text-[16px] font-medium text-[var(--espresso)]">
                    {asset.title[locale]}
                  </h3>
                  <p className="m-0 mt-2 text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                    {asset.caption[locale]}
                  </p>
                  <p className="m-0 mt-3 text-[11px] leading-[1.55] text-[var(--ink-muted)]">
                    {asset.notes}
                  </p>
                </article>
              )
            })}
          </div>

          {/* Explicit Privacy Summary Footer */}
          <div className="mt-12 border-t border-[var(--border-hairline-strong)] pt-6 text-[12px] text-[var(--ink-muted)] num-tabular">
            {copy.mediaSummary}
          </div>
        </section>

        {/* 6. RESPONSIVE COMPOSITION CHECK */}
        <section className="arch-container py-16 md:py-24">
          <div className="mb-10 max-w-2xl">
            <p className="text-[11px] tracking-[0.12em] text-[var(--champagne-gold)] rtl:tracking-normal mb-3">
              06
            </p>
            <h2
              className="m-0 font-normal text-[var(--espresso)] mb-3"
              style={{
                fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                fontSize: 'var(--text-h2)',
                lineHeight: isRtl ? 1.32 : 1.12,
              }}
            >
              {copy.responsiveTitle}
            </h2>
            <p className="m-0 text-[15px] leading-[1.78] text-[var(--ink-secondary)]">
              {copy.responsiveBody}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[var(--border-hairline)] bg-[var(--porcelain)]">
            <div className="lg:col-span-7 relative min-h-[260px] lg:min-h-[380px] overflow-hidden">
              <img
                src="/assets/aistudio/IMG_3386_b6eb4e9b.webp"
                alt="Merzak Dental Clinic interior corridor vista"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-between gap-8 bg-[var(--porcelain)]">
              <div>
                <p className="m-0 text-[11px] tracking-[0.1em] text-[var(--champagne-gold)] rtl:tracking-normal">
                  {isRtl ? 'مثال تخطيط' : locale === 'fr' ? 'Modèle éditorial' : 'Split Blueprint'}
                </p>
                <h3
                  className="m-0 mt-3 font-normal text-[var(--espresso)]"
                  style={{
                    fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)',
                    fontSize: 'var(--text-h3)',
                    lineHeight: isRtl ? 1.4 : 1.24,
                  }}
                >
                  {isRtl ? 'توازن الصورة والمساحة البيضاء.' : locale === 'fr' ? 'Équilibre entre image et respiration.' : 'Balancing photography and quiet space.'}
                </h3>
                <p className="m-0 mt-4 text-[14px] leading-[1.75] text-[var(--ink-secondary)]">
                  {isRtl
                    ? 'في الشاشات الكبيرة يظهر المحتوى بتوزيع 7/5 مع تساوي ارتفاع الأعمدة، وفي الهواتف يتراص عمودياً بهوامش مريحة.'
                    : locale === 'fr'
                      ? 'Sur grand écran, la grille adopte une proportion 7/5 à hauteur égale ; sur mobile, elle s’empile verticalement avec des marges nettes.'
                      : 'Desktop aligns a 7/5 editorial split with stretched heights; mobile stacks cleanly with generous horizontal gutters and zero clipping.'}
                </p>
              </div>
              <div className="pt-5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                <span className="text-[11px] text-[var(--ink-muted)] num-tabular">
                  7 / 5 · {isRtl ? 'متجاوب RTL' : locale === 'fr' ? 'Responsive LTR' : 'Responsive LTR'}
                </span>
                <Button variant="link" size="link" onClick={() => setViewport(viewport === 'mobile' ? 'fluid' : 'mobile')}>
                  <span>{viewport === 'mobile' ? 'Full' : '390px'}</span>
                  <ArrowUpRight size={14} className="rtl-flip" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--espresso)] text-[var(--porcelain)]">
        <div className="arch-container py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px]">
          <span style={{fontFamily: isRtl ? 'var(--font-alex)' : 'var(--font-editorial)', fontSize: '15px', color: 'var(--ambient-light)'}}>
            {copy.brand}
          </span>
          <span className="text-[var(--ink-on-dark-muted)]">{copy.footerNote}</span>
        </div>
      </footer>
    </div>
  )
}
