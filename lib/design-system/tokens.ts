export type ColorRole = 'canvas' | 'surface' | 'ink' | 'accent' | 'light'

export interface ColorToken {
  id: string
  name: string
  nameAr: string
  nameFr: string
  cssVar: string
  hex: string
  role: ColorRole
  usageEn: string
  usageFr: string
  usageAr: string
  allocation?: string
}

export const COLOR_TOKENS: readonly ColorToken[] = [
  {
    id: 'warm-ivory',
    name: 'Warm Ivory',
    nameAr: 'عاجي دافئ',
    nameFr: 'Ivoire chaud',
    cssVar: '--warm-ivory',
    hex: '#F6F2EA',
    role: 'canvas',
    allocation: 'Dominant canvas',
    usageEn: 'Primary page background and negative space across editorial sections.',
    usageFr: 'Arrière-plan principal et respirations éditoriales.',
    usageAr: 'الخلفية الأساسية والمساحات المفتوحة عبر جميع الأقسام.',
  },
  {
    id: 'porcelain',
    name: 'Porcelain',
    nameAr: 'خزف ناعم',
    nameFr: 'Porcelaine',
    cssVar: '--porcelain',
    hex: '#FCFAF6',
    role: 'surface',
    allocation: 'Elevated matte plane',
    usageEn: 'Subtle lifted planes, specimen panels, and light typography on espresso surfaces.',
    usageFr: 'Surfaces mates légèrement relevées et typographie claire sur espresso.',
    usageAr: 'أسطح فاتحة هادئة ونصوص واضحة على الخلفيات الداكنة.',
  },
  {
    id: 'soft-sand',
    name: 'Soft Sand',
    nameAr: 'رملي ناعم',
    nameFr: 'Sable doux',
    cssVar: '--soft-sand',
    hex: '#D8C9B6',
    role: 'surface',
    allocation: 'Secondary structural band',
    usageEn: 'Alternating editorial bands, restrained borders, and tonal rhythm shifts.',
    usageFr: 'Bandes éditoriales alternées, filets et variations tonales.',
    usageAr: 'فواصل ومساحات ثانوية لإيقاع بصري متزن بين الأقسام.',
  },
  {
    id: 'espresso',
    name: 'Espresso',
    nameAr: 'إسبريسو',
    nameFr: 'Espresso',
    cssVar: '--espresso',
    hex: '#29231E',
    role: 'ink',
    allocation: 'Typography & anchor dark',
    usageEn: 'Primary typography, primary buttons, footer ground, and architectural contrast.',
    usageFr: 'Typographie principale, boutons primaires et contrastes architecturaux.',
    usageAr: 'النصوص الأساسية والأزرار الرئيسية والتباين المعماري الداكن.',
  },
  {
    id: 'cognac-leather',
    name: 'Cognac Leather',
    nameAr: 'جلد كونياك',
    nameFr: 'Cuir cognac',
    cssVar: '--cognac-leather',
    hex: '#805333',
    role: 'accent',
    allocation: 'Restrained accent',
    usageEn: 'Drawn from lounge seating; reserved for interactive focus or select emphasis.',
    usageFr: 'Inspiré des fauteuils du salon ; réservé à des accents ponctuels.',
    usageAr: 'مستوحى من مقاعد الاستراحة؛ يُستخدم بلمسات محدودة ومدروسة.',
  },
  {
    id: 'honey-oak',
    name: 'Honey Oak',
    nameAr: 'بلوط عسلي',
    nameFr: 'Chêne miel',
    cssVar: '--honey-oak',
    hex: '#B38A50',
    role: 'accent',
    allocation: 'Warm timber accent',
    usageEn: 'Echoes carved oak doors and trim; used for subtle indicators and highlights.',
    usageFr: 'Écho aux portes en chêne sculpté ; utilisé en touches subtiles.',
    usageAr: 'مستلهم من أبواب البلوط الطبيعي؛ لإشارات ولمسات دافئة.',
  },
  {
    id: 'botanical-green',
    name: 'Botanical Green',
    nameAr: 'أخضر نباتي',
    nameFr: 'Vert botanique',
    cssVar: '--botanical-green',
    hex: '#35452C',
    role: 'accent',
    allocation: 'Organic accent',
    usageEn: 'Derived from clinic greenery; suited for calm positive states paired with text.',
    usageFr: 'Issu des végétaux de la clinique ; pour des états positifs accompagnés de texte.',
    usageAr: 'مشتق من النباتات الطبيعية؛ لحالات التأكيد المقترنة بنص واضح.',
  },
  {
    id: 'champagne-gold',
    name: 'Champagne Gold',
    nameAr: 'ذهبي شامبانيا',
    nameFr: 'Or champagne',
    cssVar: '--champagne-gold',
    hex: '#A88A54',
    role: 'accent',
    allocation: 'Hairline & focus ring',
    usageEn: 'Refined 1px hairline rules, active underlines, and focus-visible rings.',
    usageFr: 'Filets de 1px, soulignements actifs et contours de focus.',
    usageAr: 'خطوط فاصلة دقيقة 1px وتحديد حالات التركيز والتفاعل.',
  },
  {
    id: 'ambient-light',
    name: 'Ambient Light',
    nameAr: 'ضوء محيطي',
    nameFr: 'Lumière ambiante',
    cssVar: '--ambient-light',
    hex: '#EBD5A7',
    role: 'light',
    allocation: 'Luminous highlight',
    usageEn: 'Mirrors recessed cove lighting; subtle highlight on dark espresso grounds only.',
    usageFr: 'Rappelle l’éclairage indirect ; touche lumineuse sur fond espresso uniquement.',
    usageAr: 'يحاكي الإضاءة المخفية؛ لإبراز دقيق على الأسطح الداكنة فقط.',
  },
] as const

export interface TypeScaleToken {
  id: string
  label: string
  cssVar: string
  sizeFormula: string
  weight: string
  lineHeightLtr: string
  lineHeightRtl: string
  trackingLtr: string
  sampleEn: string
  sampleFr: string
  sampleAr: string
  isDisplay?: boolean
  isNumeric?: boolean
}

export const TYPE_SCALE_TOKENS: readonly TypeScaleToken[] = [
  {
    id: 'display',
    label: 'Display',
    cssVar: '--text-display',
    sizeFormula: 'clamp(2.75rem, 6.2vw, 5.5rem)',
    weight: '400',
    lineHeightLtr: '0.98',
    lineHeightRtl: '1.22',
    trackingLtr: '-0.03em',
    sampleEn: 'Quiet architectural care.',
    sampleFr: 'Une architecture du calme.',
    sampleAr: 'عناية هادئة بتفاصيل معمارية.',
    isDisplay: true,
  },
  {
    id: 'h1',
    label: 'Heading 1',
    cssVar: '--text-h1',
    sizeFormula: 'clamp(2.25rem, 4.4vw, 3.85rem)',
    weight: '400',
    lineHeightLtr: '1.06',
    lineHeightRtl: '1.28',
    trackingLtr: '-0.025em',
    sampleEn: 'Merzak Dental Clinic',
    sampleFr: 'Merzak Dental Clinic',
    sampleAr: 'عيادة مرزاق لطب الأسنان',
    isDisplay: true,
  },
  {
    id: 'h2',
    label: 'Heading 2',
    cssVar: '--text-h2',
    sizeFormula: 'clamp(1.75rem, 3vw, 2.75rem)',
    weight: '400',
    lineHeightLtr: '1.14',
    lineHeightRtl: '1.35',
    trackingLtr: '-0.015em',
    sampleEn: 'Materiality, light, and restraint.',
    sampleFr: 'Matière, lumière et retenue.',
    sampleAr: 'خامات دافئة وإضاءة متوازنة.',
    isDisplay: true,
  },
  {
    id: 'h3',
    label: 'Heading 3',
    cssVar: '--text-h3',
    sizeFormula: 'clamp(1.25rem, 1.8vw, 1.65rem)',
    weight: '500',
    lineHeightLtr: '1.28',
    lineHeightRtl: '1.45',
    trackingLtr: '-0.01em',
    sampleEn: 'Waiting Lounge & Acoustic Calm',
    sampleFr: 'Salon d’attente et sérénité',
    sampleAr: 'صالة الانتظار والهدوء الصوتي',
    isDisplay: true,
  },
  {
    id: 'lead',
    label: 'Lead Paragraph',
    cssVar: '--text-lead',
    sizeFormula: 'clamp(1.0625rem, 1.35vw, 1.25rem)',
    weight: '400',
    lineHeightLtr: '1.68',
    lineHeightRtl: '1.85',
    trackingLtr: '0em',
    sampleEn: 'Warm ivory plaster, honey oak joinery, and cognac seating define a composed clinical setting.',
    sampleFr: 'Enduits ivoire chaud, menuiserie en chêne miel et assises cognac composent un cadre apaisant.',
    sampleAr: 'الجدران العاجية الدافئة وخشب البلوط ومقاعد الكونياك تمنح المكان هدوءاً متزناً.',
  },
  {
    id: 'body',
    label: 'Body Copy',
    cssVar: '--text-body',
    sizeFormula: '0.9375rem (15px)',
    weight: '400',
    lineHeightLtr: '1.75',
    lineHeightRtl: '1.9',
    trackingLtr: '0em',
    sampleEn: 'Body prose holds a comfortable reading measure between 58 and 68 characters with generous leading.',
    sampleFr: 'Le texte courant maintient une longueur de ligne confortable entre 58 et 68 caractères.',
    sampleAr: 'يحافظ النص الأساسي على عرض قراءة مريح ومسافات أسطر متزنة لوضوح أفضل.',
  },
  {
    id: 'label',
    label: 'Editorial Label',
    cssVar: '--text-label',
    sizeFormula: '0.75rem (12px)',
    weight: '500',
    lineHeightLtr: '1.4',
    lineHeightRtl: '1.55',
    trackingLtr: '0.08em',
    sampleEn: 'Architecture · Interior Study',
    sampleFr: 'Architecture · Étude intérieure',
    sampleAr: 'العمارة · دراسة المساحات الداخلية',
  },
  {
    id: 'micro',
    label: 'Caption / Meta',
    cssVar: '--text-micro',
    sizeFormula: '0.6875rem (11px)',
    weight: '400',
    lineHeightLtr: '1.45',
    lineHeightRtl: '1.6',
    trackingLtr: '0.03em',
    sampleEn: 'Fig. 01 · Provisional hero plate · 1920 × 1536 px',
    sampleFr: 'Fig. 01 · Planche hero provisoire · 1920 × 1536 px',
    sampleAr: 'لوحة 01 · صورة الواجهة المبدئية · 1920 × 1536 بكسل',
  },
  {
    id: 'tabular',
    label: 'Tabular Numerals',
    cssVar: '--text-numeral',
    sizeFormula: 'clamp(1.75rem, 2.8vw, 2.5rem)',
    weight: '400',
    lineHeightLtr: '1.1',
    lineHeightRtl: '1.1',
    trackingLtr: '0.02em',
    sampleEn: 'A-014   ·   03   ·   ~25 min',
    sampleFr: 'A-014   ·   03   ·   ~25 min',
    sampleAr: 'A-014   ·   03   ·   ~25 د',
    isDisplay: true,
    isNumeric: true,
  },
] as const

export interface SpacingToken {
  id: string
  token: string
  cssVar: string
  value: string
  pxPreview: number
  purpose: string
}

export const SPACING_TOKENS: readonly SpacingToken[] = [
  { id: 's1', token: 'Space 1', cssVar: '--space-1', value: '0.25rem (4px)', pxPreview: 4, purpose: 'Optical micro-offsets and hairline pairings.' },
  { id: 's2', token: 'Space 2', cssVar: '--space-2', value: '0.5rem (8px)', pxPreview: 8, purpose: 'Compact label-to-value rhythm.' },
  { id: 's3', token: 'Space 3', cssVar: '--space-3', value: '0.75rem (12px)', pxPreview: 12, purpose: 'Inline button icon spacing and caption offset.' },
  { id: 's4', token: 'Space 4', cssVar: '--space-4', value: '1rem (16px)', pxPreview: 16, purpose: 'Minimum container edge padding on narrow mobile.' },
  { id: 's6', token: 'Space 6', cssVar: '--space-6', value: '1.5rem (24px)', pxPreview: 24, purpose: 'Default architectural grid gutter and form spacing.' },
  { id: 's8', token: 'Space 8', cssVar: '--space-8', value: '2rem (32px)', pxPreview: 32, purpose: 'Group separation inside panels and rows.' },
  { id: 's12', token: 'Space 12', cssVar: '--space-12', value: '3rem (48px)', pxPreview: 48, purpose: 'Major content block breathing room.' },
  { id: 's16', token: 'Space 16', cssVar: '--space-16', value: '4rem (64px)', pxPreview: 64, purpose: 'Split-section column separation on desktop.' },
  { id: 'section', token: 'Section Y', cssVar: '--space-section', value: 'clamp(4.5rem, 8vw, 7.5rem)', pxPreview: 96, purpose: 'Primary vertical editorial cadence between bands.' },
] as const

export interface GridPreset {
  id: string
  name: string
  ratio: string
  columns: readonly [number, number]
  usage: string
}

export const GRID_PRESETS: readonly GridPreset[] = [
  { id: 'asym-7-5', name: 'Architectural Split', ratio: '7 / 5', columns: [7, 5], usage: 'Dominant interior photography paired with quiet editorial copy.' },
  { id: 'asym-5-7', name: 'Reverse Narrative', ratio: '5 / 7', columns: [5, 7], usage: 'Section heading lead paired with hairline index or media stack.' },
  { id: 'balanced-6-6', name: 'Balanced Pair', ratio: '6 / 6', columns: [6, 6], usage: 'Dual specimen views, material pairings, or side-by-side detail plates.' },
  { id: 'margin-4-8', name: 'Index & Essay', ratio: '4 / 8', columns: [4, 8], usage: 'Chapter margin rail paired with wide primary documentation.' },
] as const

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const value = parseInt(clean, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex)
  const l2 = relativeLuminance(backgroundHex)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100
}

export function wcagGrade(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Decorative' {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA Large'
  return 'Decorative'
}
