import {
  CLINIC_MEDIA_ASSETS,
  type ClinicMediaAsset,
} from '@/lib/assets/clinic-media'
import {
  MASK_DIRECTION_OPTIONS,
  MOTION_EASE_OPTIONS,
  type MaskDirection,
  type MotionEase,
} from '@/lib/motion/config'

export type Locale = 'ar' | 'fr' | 'en'

export interface ClinicJourneyConfig {
  /** Editorial copy entrance duration (seconds) */
  sceneTransitionDuration: number
  /** GSAP easing curve for scene copy & mask transitions */
  sceneEase: MotionEase
  /** Scroll-scrubbed parallax vertical shift intensity (yPercent, 0–24) */
  parallaxIntensity: number
  /** Direction for image reveal mask */
  maskDirection: MaskDirection
  /** Clip-path mask reveal duration (seconds) */
  maskDuration: number
  /** Stagger interval between elements within a scene (seconds) */
  stagger: number
}

export const DEFAULT_CLINIC_JOURNEY_CONFIG: ClinicJourneyConfig = {
  sceneTransitionDuration: 0.9,
  sceneEase: 'power3.out',
  parallaxIntensity: 10,
  maskDirection: 'bottom',
  maskDuration: 1.05,
  stagger: 0.1,
}

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

export function parseClinicJourneyConfig(
  input: unknown,
  fallback: ClinicJourneyConfig = DEFAULT_CLINIC_JOURNEY_CONFIG
): ClinicJourneyConfig | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const obj = input as Record<string, unknown>

  const sceneEase =
    typeof obj.sceneEase === 'string' &&
    (MOTION_EASE_OPTIONS as readonly string[]).includes(obj.sceneEase)
      ? (obj.sceneEase as MotionEase)
      : fallback.sceneEase

  const maskDirection =
    typeof obj.maskDirection === 'string' &&
    (MASK_DIRECTION_OPTIONS as readonly string[]).includes(obj.maskDirection)
      ? (obj.maskDirection as MaskDirection)
      : fallback.maskDirection

  return {
    sceneTransitionDuration: clamp(
      obj.sceneTransitionDuration,
      fallback.sceneTransitionDuration,
      0.25,
      2.2
    ),
    sceneEase,
    parallaxIntensity: clamp(obj.parallaxIntensity, fallback.parallaxIntensity, 0, 24),
    maskDirection,
    maskDuration: clamp(obj.maskDuration, fallback.maskDuration, 0.3, 2.5),
    stagger: clamp(obj.stagger, fallback.stagger, 0, 0.4),
  }
}

export type JourneySceneId =
  | 'arrival'
  | 'atmosphere'
  | 'corridors'
  | 'details'
  | 'clinical'

export interface JourneySceneMeta {
  id: JourneySceneId
  index: string
  /** Strictly approved public asset IDs (never private unpublished clinical photos) */
  primaryAssetId: string
  secondaryAssetId?: string
  primaryCrop: string
  secondaryCrop?: string
  surface: 'ivory' | 'espresso' | 'sand' | 'porcelain'
  label: Record<Locale, string>
  title: Record<Locale, string>
  body: Record<Locale, string>
  detail: Record<Locale, string>
  privacyNote?: Record<Locale, string>
}

export const CLINIC_JOURNEY_SCENES: readonly JourneySceneMeta[] = [
  {
    id: 'arrival',
    index: '01',
    primaryAssetId: 'img-3443',
    primaryCrop: '86% 66%',
    surface: 'ivory',
    label: {
      en: 'The Arrival',
      fr: 'L’Arrivée',
      ar: 'لحظة الوصول',
    },
    title: {
      en: 'A sculptural welcome in porcelain and oak.',
      fr: 'Un accueil sculptural en porcelaine et chêne.',
      ar: 'استقبال منحوت بالبورسلان وخشب البلوط.',
    },
    body: {
      en: 'Stepping inside shifts the pace immediately. The curved reception counter carries the brushed Merzak emblem beneath warm indirect lighting, framing your first moment with quiet hospitality rather than clinical urgency.',
      fr: 'Dès le seuil franchi, le rythme s’apaise. Le comptoir sculpté porte l’emblème brossé de Merzak sous une lumière indirecte chaleureuse, privilégiant l’hospitalité sereine à toute tension clinique.',
      ar: 'من اللحظة الأولى يتغيّر إيقاع المكان. يبرز مكتب الاستقبال المنحوت متوّجاً بشعار عيادة مرزاق المعدني تحت إضاءة دافئة غير مباشرة، ليمنحك ترحيباً هادئاً يسبق كل موعد.',
    },
    detail: {
      en: 'Reception desk · Brushed emblem · Honey oak framing',
      fr: 'Comptoir d’accueil · Emblème brossé · Chêne miel',
      ar: 'مكتب الاستقبال · الشعار المعدني · إطار بلوط عسلي',
    },
  },
  {
    id: 'atmosphere',
    index: '02',
    primaryAssetId: 'img-3452',
    secondaryAssetId: 'img-3440',
    primaryCrop: 'center 64%',
    secondaryCrop: '72% 55%',
    surface: 'espresso',
    label: {
      en: 'The Atmosphere',
      fr: 'L’Atmosphère',
      ar: 'أجواء الصالة',
    },
    title: {
      en: 'Composed for stillness before your consultation.',
      fr: 'Pensée pour le calme avant chaque consultation.',
      ar: 'مساحة صُممت للسكينة قبل موعدك.',
    },
    body: {
      en: 'Deep cognac leather seating lines warm ivory plaster and oak-framed daylight. Amber glass vessels and dried pampas soften the room, creating the tactile quiet of a private architectural lounge.',
      fr: 'Des assises en cuir cognac ponctuent des murs ivoire chaud baignés de lumière naturelle. Verre ambré et pampas adoucissent l’espace, évoquant la sérénité d’un salon privé.',
      ar: 'تصطف مقاعد الجلد الكونياك أمام الجدران العاجية الدافئة وإطارات البلوط العسلي، فيما تضفي تفاصيل الزجاج العنبري والنباتات الجافة هدوء صالة ضيافة خاصة.',
    },
    detail: {
      en: 'Waiting lounge · Cognac leather · Indirect cove light',
      fr: 'Salon d’attente · Cuir cognac · Gorge lumineuse indirecte',
      ar: 'صالة الانتظار · جلد كونياك · إضاءة مخفية دافئة',
    },
  },
  {
    id: 'corridors',
    index: '03',
    primaryAssetId: 'img-3386',
    secondaryAssetId: 'img-3388',
    primaryCrop: 'center 52%',
    secondaryCrop: 'center 48%',
    surface: 'sand',
    label: {
      en: 'The Journey',
      fr: 'Le Parcours',
      ar: 'مسار الحركة',
    },
    title: {
      en: 'Linear light guiding you toward quiet privacy.',
      fr: 'Une lumière linéaire qui mène vers l’intimité.',
      ar: 'خطوط ضوئية تقودك نحو خصوصية هادئة.',
    },
    body: {
      en: 'Moving deeper into the clinic reveals a measured rhythm of frosted glass partitions, slender black linear tracks, oak suite portals, and a calm botanical triptych wall.',
      fr: 'La progression au cœur de la clinique suit un rythme maîtrisé de verres dépolis, rails lumineux fins, portes en chêne et œuvres botaniques apaisantes.',
      ar: 'يمتد الممر بإيقاع معماري متزن يجمع بين الفواصل الزجاجية المصنفرة والإضاءة الخطية الدقيقة وأبواب البلوط واللوحات الفنية الهادئة.',
    },
    detail: {
      en: 'Corridor sequence · Frosted glass · Botanical triptych',
      fr: 'Séquence de couloir · Verre dépoli · Triptyque mural',
      ar: 'الممر الداخلي · زجاج مصنفر · ثلاثية لوحات نباتية',
    },
  },
  {
    id: 'details',
    index: '04',
    primaryAssetId: 'img-3411',
    secondaryAssetId: 'img-3414',
    primaryCrop: '100% 46%',
    secondaryCrop: '55% 48%',
    surface: 'ivory',
    label: {
      en: 'The Details',
      fr: 'Les Détails',
      ar: 'التفاصيل والخامات',
    },
    title: {
      en: 'Craftsmanship felt at close range.',
      fr: 'Le soin du geste jusque dans la matière.',
      ar: 'حرفية معمارية تُلمس عن قرب.',
    },
    body: {
      en: 'Suite numerals are recessed directly into grain-matched honey oak and grazed by warm downlights. Beside indoor botanical foliage and porcelain edges, every touchpoint speaks to deliberate restraint.',
      fr: 'Les numéros de salles sont directement sculptés dans le chêne miel veiné sous une lumière rasante chaude. Entre feuillage vert et porcelaine mate, chaque détail exprime une sobriété maîtrisée.',
      ar: 'حُفرت أرقام الغرف مباشرة داخل خشب البلوط الطبيعي تحت إضاءة دافئة موجهة. بين أوراق النباتات الخضراء وحواف البورسلان الهادئة، يعكس كل تفصيل دقة العناية.',
    },
    detail: {
      en: 'Carved oak numerals · Warm grazing light · Living greenery',
      fr: 'Chiffres sculptés · Lumière rasante · Verdure intérieure',
      ar: 'أرقام محفورة بالبلوط · إضاءة موجهة · نباتات داخلية',
    },
  },
  {
    id: 'clinical',
    index: '05',
    primaryAssetId: 'img-3414',
    primaryCrop: '52% 46%',
    surface: 'porcelain',
    label: {
      en: 'The Clinical Spaces',
      fr: 'Les Salles de Soins',
      ar: 'غرف العلاج',
    },
    title: {
      en: 'Discreet glass thresholds protecting calm and privacy.',
      fr: 'Des seuils vitrés discrets au service du calme et de la confidentialité.',
      ar: 'عتبات زجاجية مصنفرة تحفظ الهدوء والخصوصية.',
    },
    body: {
      en: 'Each suite sits behind acoustic frosted glass and solid oak framing—designed to balance medical precision with emotional ease. Dedicated clinical interiors and equipment specifications will be shared once formally reviewed and approved.',
      fr: 'Chaque salle s’efface derrière un verre dépoli acoustique et un bâti en chêne massif, alliant exigence médicale et sérénité. Les vues cliniques intérieures et fiches d’équipements seront publiées après validation complète.',
      ar: 'تقع كل غرفة علاج خلف زجاج مصنفر وإطارات بلوط متينة، في توازن بين الدقة الطبية والراحة النفسية. ستُضاف صور الغرف السريرية الداخلية وتفاصيل التجهيزات بعد اعتمادها ومراجعة الخصوصية.',
    },
    detail: {
      en: 'Treatment suites · Frosted acoustic thresholds · Privacy first',
      fr: 'Salles numérotées · Cloisons acoustiques · Confidentialité d’abord',
      ar: 'أجنحة العلاج · فواصل زجاجية عازلة · الخصوصية أولاً',
    },
    privacyNote: {
      en: 'Private clinical photographs remain unpublished pending consent and privacy review.',
      fr: 'Les photographies cliniques privées restent non publiées dans l’attente de validation de confidentialité.',
      ar: 'الصور السريرية الخاصة غير منشورة حالياً بانتظار استكمال مراجعة الخصوصية والموافقات.',
    },
  },
] as const

export function getApprovedAssetById(id: string): ClinicMediaAsset | null {
  const asset = CLINIC_MEDIA_ASSETS.find((item) => item.id === id)
  if (!asset || !asset.publicAllowed || !asset.src) return null
  return asset
}
