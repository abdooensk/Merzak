export type ClinicMediaCategory =
  | 'hero'
  | 'spaces'
  | 'details'
  | 'reception'
  | 'materials'
  | 'clinical'

export type ClinicMediaStatus =
  | 'provisional-hero'
  | 'approved'
  | 'review-needed'
  | 'unpublished'

export interface ClinicMediaAsset {
  id: string
  filename: string
  src: string
  privatePath?: string
  width: number
  height: number
  nativeAspect: string
  category: ClinicMediaCategory
  status: ClinicMediaStatus
  publicAllowed: boolean
  focalPoint: string
  title: {
    en: string
    fr: string
    ar: string
  }
  caption: {
    en: string
    fr: string
    ar: string
  }
  alt: {
    en: string
    fr: string
    ar: string
  }
  notes: string
}

export const CLINIC_MEDIA_ASSETS: readonly ClinicMediaAsset[] = [
  {
    id: 'img-3452',
    filename: 'IMG_3452_35e43120.webp',
    src: '/assets/aistudio/IMG_3452_35e43120.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'hero',
    status: 'provisional-hero',
    publicAllowed: true,
    focalPoint: 'center 56%',
    title: {
      en: 'Waiting Lounge — Cognac Leather & Daylight',
      fr: 'Salon d’attente — Cuir cognac et lumière naturelle',
      ar: 'صالة الانتظار — جلد كونياك وإضاءة طبيعية',
    },
    caption: {
      en: 'Symmetrical view of cognac leather seating, honey oak window framing, ambient cove light, and botanical greenery.',
      fr: 'Vue symétrique des assises en cuir cognac, encadrements en chêne miel, éclairage indirect et touches végétales.',
      ar: 'لقطة متماثلة لمقاعد الجلد الكونياك وإطارات البلوط العسلي والإضاءة المخفية والنباتات الداخلية.',
    },
    alt: {
      en: 'Merzak Dental Clinic waiting lounge with cognac leather chairs, warm ivory walls, oak-framed windows, and soft indirect ceiling lighting.',
      fr: 'Salon d’attente de Merzak Dental Clinic avec fauteuils en cuir cognac, murs ivoire chaud, fenêtres encadrées de chêne et éclairage indirect.',
      ar: 'صالة انتظار عيادة مرزاق لطب الأسنان بمقاعد جلد كونياك وجدران عاجية دافئة وإطارات خشب بلوط وإضاءة غير مباشرة.',
    },
    notes: 'Designated provisional future hero photograph. Strong symmetry, warm tonal alignment, and quiet architectural balance; consider subtle bottom/side scrim when typography sits over lower-third seating.',
  },
  {
    id: 'img-3386',
    filename: 'IMG_3386_b6eb4e9b.webp',
    src: '/assets/aistudio/IMG_3386_b6eb4e9b.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'spaces',
    status: 'approved',
    publicAllowed: true,
    focalPoint: 'center 50%',
    title: {
      en: 'Suite Corridor & Botanical Vista',
      fr: 'Couloir des salles et perspective végétale',
      ar: 'ممر الغرف والإطلالة النباتية',
    },
    caption: {
      en: 'Perspective along glass treatment suite partitions toward the oak door numbered 4, linear lighting, and slender black pendants.',
      fr: 'Perspective le long des cloisons vitrées vers la porte en chêne numérotée 4, éclairage linéaire et suspensions noires.',
      ar: 'منظور على طول الفواصل الزجاجية باتجاه الباب الخشبي رقم 4 مع إضاءة خطية ومصابيح معلقة داكنة.',
    },
    alt: {
      en: 'Interior corridor inside Merzak Dental Clinic leading toward oak door 4 beside glass partitions and greenery.',
      fr: 'Couloir intérieur de Merzak Dental Clinic menant vers la porte en chêne numéro 4 avec cloisons vitrées et plantes.',
      ar: 'ممر داخلي داخل عيادة مرزاق لطب الأسنان يؤدي إلى الباب الخشبي رقم 4 بجانب فواصل زجاجية ونباتات.',
    },
    notes: 'Strong vertical rhythm for architectural discovery split frames.',
  },
  {
    id: 'img-3388',
    filename: 'IMG_3388_b046848e.webp',
    src: '/assets/aistudio/IMG_3388_b046848e.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'spaces',
    status: 'approved',
    publicAllowed: true,
    focalPoint: 'center 48%',
    title: {
      en: 'Oak Suite Doors & Triptych Wall',
      fr: 'Portes en chêne et triptyque mural',
      ar: 'أبواب البلوط واللوحات الثلاثية',
    },
    caption: {
      en: 'Linear corridor sequence pairing warm oak framing, frosted glass privacy panels, cove lighting, and muted botanical prints.',
      fr: 'Séquence linéaire associant boiseries en chêne, verre dépoli, gorge lumineuse et triptyque botanique aux tons doux.',
      ar: 'تسلسل معماري يجمع بين أبواب البلوط والزجاج المصنفر والإضاءة المخفية واللوحات الفنية الهادئة.',
    },
    alt: {
      en: 'Merzak Dental Clinic hallway with honey oak doors, linear overhead lighting, and three framed artworks on warm ivory wall.',
      fr: 'Couloir de Merzak Dental Clinic avec portes en chêne miel, éclairage linéaire et trois cadres décoratifs sur mur ivoire.',
      ar: 'ممر عيادة مرزاق بأبواب البلوط العسلي وإضاءة خطية وثلاث لوحات مؤطرة على جدار عاجي دافئ.',
    },
    notes: 'Ideal for patient flow or architectural narrative transitions; slight background room door can be cropped gently on wide ratios.',
  },
  {
    id: 'img-3411',
    filename: 'IMG_3411_8c6635c8.webp',
    src: '/assets/aistudio/IMG_3411_8c6635c8.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'details',
    status: 'approved',
    publicAllowed: true,
    focalPoint: '65% 45%',
    title: {
      en: 'Carved Oak Signage — Suite 2',
      fr: 'Signalétique sculptée en chêne — Salle 2',
      ar: 'ترقيم محفور في البلوط — غرفة 2',
    },
    caption: {
      en: 'Close-up of recessed timber numeral 2 catching warm grazing downlight beside frosted glass partitions.',
      fr: 'Détail du chiffre 2 creusé dans le chêne sous une lumière rasante chaude près des parois en verre dépoli.',
      ar: 'تفصيل قريب للرقم 2 المحفور داخل خشب البلوط مع إضاءة دافئة موجهة بجانب الزجاج المصنفر.',
    },
    alt: {
      en: 'Close-up architectural detail of wooden numeral 2 recessed into honey oak trim inside Merzak Dental Clinic.',
      fr: 'Détail architectural du numéro 2 sculpté dans la boiserie en chêne à Merzak Dental Clinic.',
      ar: 'تفصيل معماري قريب للرقم 2 المحفور في خشب البلوط داخل عيادة مرزاق لطب الأسنان.',
    },
    notes: 'Signature craftsmanship frame for material detail callouts and editorial indices.',
  },
  {
    id: 'img-3414',
    filename: 'IMG_3414_41b2153f.webp',
    src: '/assets/aistudio/IMG_3414_41b2153f.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'details',
    status: 'approved',
    publicAllowed: true,
    focalPoint: '55% 48%',
    title: {
      en: 'Carved Oak Signage — Suite 4',
      fr: 'Signalétique sculptée en chêne — Salle 4',
      ar: 'ترقيم محفور في البلوط — غرفة 4',
    },
    caption: {
      en: 'Grain-matched honey oak numeral framed softly behind broad botanical green foliage.',
      fr: 'Chiffre en chêne miel veiné délicatement encadré par un feuillage vert botanique.',
      ar: 'تفصيل رقم 4 في خشب البلوط الطبيعي مؤطر بأوراق نباتية خضراء داكنة.',
    },
    alt: {
      en: 'Close-up of recessed oak numeral 4 framed by green indoor plant leaves at Merzak Dental Clinic.',
      fr: 'Gros plan du chiffre 4 en chêne encadré par des feuilles vertes à Merzak Dental Clinic.',
      ar: 'لقطة قريبة للرقم 4 الخشبي خلف أوراق نباتية خضراء داخل عيادة مرزاق لطب الأسنان.',
    },
    notes: 'Directly bridges Honey Oak (#B38A50) and Botanical Green (#35452C) palette tokens.',
  },
  {
    id: 'img-3440',
    filename: 'IMG_3440_864c98fa.webp',
    src: '/assets/aistudio/IMG_3440_864c98fa.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'materials',
    status: 'approved',
    publicAllowed: true,
    focalPoint: '72% 55%',
    title: {
      en: 'Amber Glass & Lounge Hospitality',
      fr: 'Verre ambré et douceur d’accueil',
      ar: 'الزجاج العنبري وتفاصيل الضيافة',
    },
    caption: {
      en: 'Faceted amber glass vessel with dried pampas set on a porcelain-and-oak divider ahead of cognac seating.',
      fr: 'Vase facetté en verre ambré et pampas posé sur une séparation en porcelaine et chêne devant les fauteuils cognac.',
      ar: 'مزهرية زجاجية عنبرية مع سنابل جافة على فاصل أبيض وخشبي أمام مقاعد الجلد الكونياك.',
    },
    alt: {
      en: 'Amber faceted glass vase with dried pampas grass on a porcelain counter with blurred cognac leather chairs behind.',
      fr: 'Vase en verre ambré avec herbes séchées sur un comptoir en porcelaine, fauteuils cognac floutés à l’arrière-plan.',
      ar: 'مزهرية زجاجية عنبرية على سطح فاتح مع خلفية ناعمة لمقاعد الجلد الكونياك.',
    },
    notes: 'Shallow depth-of-field hospitality still life echoing Ambient Light (#EBD5A7) and Cognac Leather (#805333).',
  },
  {
    id: 'img-3443',
    filename: 'IMG_3443_b152ba89.webp',
    src: '/assets/aistudio/IMG_3443_b152ba89.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'reception',
    status: 'approved',
    publicAllowed: true,
    focalPoint: '68% 58%',
    title: {
      en: 'Reception Desk & Clinic Emblem',
      fr: 'Comptoir d’accueil et emblème de la clinique',
      ar: 'مكتب الاستقبال وشعار العيادة',
    },
    caption: {
      en: 'Sculpted porcelain reception desk displaying the metallic Merzak Dental Clinic emblem beneath an oak-framed wall display.',
      fr: 'Comptoir d’accueil sculptural affichant l’emblème métallique Merzak Dental Clinic sous un écran encadré de chêne.',
      ar: 'مكتب استقبال منحوت يحمل شعار عيادة مرزاق المعدني أسفل شاشة مؤطرة بخشب البلوط.',
    },
    alt: {
      en: 'Reception counter at Merzak Dental Clinic featuring the brushed gold clinic emblem, orchid arrangement, and oak-framed screen.',
      fr: 'Accueil de Merzak Dental Clinic présentant l’emblème doré brossé, des orchidées et un cadre mural en chêne.',
      ar: 'مكتب استقبال عيادة مرزاق لطب الأسنان يظهر عليه الشعار الذهبي المصقول وتنسيق زهور الأوركيد وإطار خشبي.',
    },
    notes: 'Confirms official clinic wordmark on site. Recommend crop tightening toward right emblem or clean retouch of tiny top-left monitor corner.',
  },
  {
    id: 'img-3423',
    filename: 'IMG_3423_68ff2a55.webp',
    src: '/assets/aistudio/IMG_3423_68ff2a55.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'reception',
    status: 'review-needed',
    publicAllowed: true,
    focalPoint: '56% 52%',
    title: {
      en: 'Reception & Lounge Overview (Review)',
      fr: 'Vue d’ensemble accueil et salon (à revoir)',
      ar: 'نظرة شاملة للاستقبال والصالة (للمراجعة)',
    },
    caption: {
      en: 'Wide architectural view connecting reception counter, lounge seating, frosted treatment partition, and ceiling lighting.',
      fr: 'Vue large reliant l’accueil, le salon, les cloisons dépolies et les luminaires suspendus.',
      ar: 'لقطة واسعة تربط مكتب الاستقبال بصالة الانتظار والفواصل الزجاجية والإضاءة المعلقة.',
    },
    alt: {
      en: 'Wide interior view of Merzak Dental Clinic reception area and frosted treatment room glass doors.',
      fr: 'Vue large de la zone d’accueil de Merzak Dental Clinic et des portes en verre dépoli.',
      ar: 'منظر داخلي واسع لمنطقة الاستقبال في عيادة مرزاق والأبواب الزجاجية المصنفرة.',
    },
    notes: 'Visual review advised before public hero/feature use: water cooler bottle and wall software display compete with quiet-luxury framing.',
  },
  {
    id: 'img-3457',
    filename: 'IMG_3457_cd4902db.webp',
    src: '/assets/aistudio/IMG_3457_cd4902db.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'reception',
    status: 'review-needed',
    publicAllowed: true,
    focalPoint: '56% 56%',
    title: {
      en: 'Reception Counter & Orchid (Review)',
      fr: 'Comptoir d’accueil et orchidée (à revoir)',
      ar: 'مكتب الاستقبال وزهور الأوركيد (للمراجعة)',
    },
    caption: {
      en: 'Over-the-counter perspective featuring white orchids looking toward the cognac waiting lounge.',
      fr: 'Vue depuis le comptoir d’accueil avec orchidées blanches donnant sur le salon cognac.',
      ar: 'منظور من مكتب الاستقبال مع زهور الأوركيد البيضاء نحو صالة الانتظار.',
    },
    alt: {
      en: 'Orchid centerpiece on reception counter at Merzak Dental Clinic overlooking warm leather waiting chairs.',
      fr: 'Orchidées blanches sur le comptoir d’accueil de Merzak Dental Clinic donnant sur le salon d’attente.',
      ar: 'تنسيق زهور أوركيد بيضاء على مكتب الاستقبال المطل على مقاعد الانتظار الجلدية.',
    },
    notes: 'Visual review advised before publication: foreground security monitor edge and unrelated printed card visible on right side.',
  },
  {
    id: 'img-3448',
    filename: 'IMG_3448_27716999.webp',
    src: '',
    privatePath: 'private-assets/clinical-unpublished/IMG_3448_27716999.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'clinical',
    status: 'unpublished',
    publicAllowed: false,
    focalPoint: 'center 45%',
    title: {
      en: 'Clinical Workstation & Panoramic Display',
      fr: 'Poste clinique et radiographie panoramique',
      ar: 'محطة العمل السريرية وشاشة الأشعة البانورامية',
    },
    caption: {
      en: 'Moved outside /public and held from display pending radiographic privacy check and staff consent confirmation.',
      fr: 'Déplacée hors de /public et non publiée en attente de vérification de confidentialité radiographique et d’accord du praticien.',
      ar: 'تم نقلها خارج مجلد النشر العام وحجبها لحين استكمال فحص خصوصية الأشعة وموافقة الكادر الطبي.',
    },
    alt: {
      en: 'Unpublished clinical photograph held pending consent review.',
      fr: 'Photographie clinique non publiée en attente de validation.',
      ar: 'صورة سريرية غير منشورة بانتظار مراجعة الموافقات.',
    },
    notes: 'UNPUBLISHED & REMOVED FROM PUBLIC DIR — Stored outside /public in private-assets/clinical-unpublished/. Contains a clinician portrait and visible panoramic X-ray.',
  },
  {
    id: 'img-3478',
    filename: 'IMG_3478_949067e5.webp',
    src: '',
    privatePath: 'private-assets/clinical-unpublished/IMG_3478_949067e5.webp',
    width: 1920,
    height: 1536,
    nativeAspect: '5:4',
    category: 'clinical',
    status: 'unpublished',
    publicAllowed: false,
    focalPoint: 'center 50%',
    title: {
      en: 'Active Dental Procedure Close-Up',
      fr: 'Intervention clinique rapprochée',
      ar: 'لقطة قريبة لإجراء طبي سريري',
    },
    caption: {
      en: 'Moved outside /public and held from display pending explicit patient consent and clinical privacy clearance.',
      fr: 'Déplacée hors de /public et non publiée en attente du consentement explicite du patient et de la validation de confidentialité.',
      ar: 'تم نقلها خارج مجلد النشر العام وحجبها لحين الحصول على موافقة المريض الصريحة وفحص الخصوصية الطبية.',
    },
    alt: {
      en: 'Unpublished clinical photograph held pending patient consent review.',
      fr: 'Photographie clinique non publiée en attente du consentement du patient.',
      ar: 'صورة سريرية غير منشورة بانتظار موافقة المريض.',
    },
    notes: 'UNPUBLISHED & REMOVED FROM PUBLIC DIR — Stored outside /public in private-assets/clinical-unpublished/. Depicts active patient treatment close-up.',
  },
] as const

export const PROVISIONAL_HERO_ASSET: ClinicMediaAsset = CLINIC_MEDIA_ASSETS[0]

export const PUBLIC_MEDIA_ASSETS = CLINIC_MEDIA_ASSETS.filter(
  (asset) => asset.publicAllowed
)

export const UNPUBLISHED_CLINICAL_ASSETS = CLINIC_MEDIA_ASSETS.filter(
  (asset) => !asset.publicAllowed
)
