export interface PriceRow {
  id: number;
  brand: string;
  type: string;
  country: string;
  store: string;
  market: string;
  product: string;
  g: number | null;
  cur: string | null;
  usd: number;
  status: string;
  link?: string;
  isAddedInLatestCycle?: boolean;
  addedDate?: string;
}

export interface BrandColorSwatch {
  hex: string;
  name: string;
}

export interface SocialLinkItem {
  platform: 'website' | 'instagram' | 'linkedin' | 'facebook' | 'other';
  label: string;
  url: string;
}

export interface PackagingGalleryItem {
  id: string;
  title: string;
  caption?: string;
  imageUrl: string;
}

export interface BrandTimelineItem {
  period: string;
  title: string;
  details: string;
  sourceUrl?: string;
}

export interface PackagingTypeItem {
  name: string;
  weightRange?: string;
  description: string;
  imageUrl?: string;
}

export interface PackagingTechItem {
  name: string;
  description: string;
}

export interface ProductCutItem {
  cutType: string;
  details?: string;
}

export interface CompetitorBrandProfile {
  totalSkus?: number;
  skuCountLabel?: string;
  skuCountNote?: string;
  species?: string[];
  productCuts?: ProductCutItem[];
  onlineStores?: string[];
  hasOwnOnlineStore?: boolean;
  ownStoreNote?: string;
}

export interface CompetitorVisualIdentity {
  website: string;
  socialMedia: string;
  socialLinks?: SocialLinkItem[];
  logoMark?: string;
  logoUrl?: string;
  brandColors: string;
  swatches?: BrandColorSwatch[];
  logoNotes: string;
  identityChanges?: BrandTimelineItem[];
}

export interface CompetitorPackaging {
  format: string;
  designNotes: string;
  weightRange: string;
  gallery?: PackagingGalleryItem[];
  packagingTypes?: PackagingTypeItem[];
  labelSpecs?: string[];
}

export interface CompetitorPackagingTech {
  technology: string;
  shelfLife: string;
  chilledShelfLife?: string;
  frozenShelfLife?: string;
  storageCondition: string;
  trayMaterial?: string;
  traceability?: string;
  notes: string;
  technologies?: PackagingTechItem[];
  techChanges?: BrandTimelineItem[];
}

export interface CompetitorNewProduct {
  id: string;
  name: string;
  category: string;
  launchDate: string;
  notes: string;
  imageUrl?: string;
  monitoringCycle?: string;
  isAddedInLatestCycle?: boolean;
  market?: string;
}

export interface CompetitorSwot {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface CompetitorSalesRatio {
  retailVapPercentage: string;
  wholesaleBulkPercentage: string;
  retailPercent?: number;
  wholesalePercent?: number;
  details: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface CompetitorExportDomesticRatio {
  exportPercentage: string;
  domesticPercentage: string;
  exportPercent?: number;
  domesticPercent?: number;
  details: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface CompetitorMarketPosition {
  annualVolume: string;
  marketShare: string;
  farmingOrigins: string;
  targetMarkets: string;
  channels: string[];
  salesRatio?: CompetitorSalesRatio;
  exportDomesticRatio?: CompetitorExportDomesticRatio;
  certifications: string[];
  swot: CompetitorSwot;
}

export const MOWI_SALES_RATIO: CompetitorSalesRatio = {
  retailVapPercentage: '۵۵٪ تا ۶۰٪ (خرده‌فروشی و محصولات ارزش‌افزوده VAP)',
  wholesaleBulkPercentage: '۴۰٪ تا ۴۵٪ (عمده، فله H&G و شبکه HoReCa)',
  retailPercent: 58,
  wholesalePercent: 42,
  details:
    'بر اساس گزارش سالانه رسمی Mowi ASA، حدود ۵۵٪ تا ۶۰٪ از کل حجم برداشت سالانه هولدینگ به بخش محصولات مصرفی ارزش‌افزوده (VAP)، اسکین‌پک‌ها و بسته‌های خرده‌فروشی سوپرمارکت‌ها اختصاص دارد و ۴۰٪ تا ۴۵٪ باقیمانده به صورت سالمون کامل تازه یا منجمد (H&G) به بازار عمده، کارخانجات فرآوری و شبکه هورکا عرضه می‌شود.',
  sourceLabel: 'گزارش سالانه Mowi ASA',
  sourceUrl: 'https://mowi.com/investors/reports/',
};

export const MOWI_EXPORT_DOMESTIC_RATIO: CompetitorExportDomesticRatio = {
  exportPercentage: 'حدود ۹۹٪ فروش بین‌المللی در بیش از ۷۰ کشور (~۷۰٪ اروپا، ~۲۰٪ آمریکا، ~۹٪ آسیا؛ سهم دقیق نروژ جدا نیست)',
  domesticPercentage: 'گزارش عددی مجزا برای بازار داخلی نروژ در یادداشت‌های مالی تفکیک نشده است',
  details:
    'مووی در ۷ کشور پرورش دارد و فروش خود را در بیش از ۷۰ کشور بر اساس مناطق جغرافیایی گزارش می‌کند (~۷۰٪ اروپا، ~۲۰٪ قاره آمریکا، ~۹٪ آسیا و ~۱٪ سایر مناطق؛ بخش Consumer Products شامل ۷۳.۵٪ اروپا، ۱۴.۵٪ آسیا و ۱۲٪ آمریکا). به دلیل چندملیتی بودن تولید، نسبت دقیق «فروش داخلی نروژ در برابر صادرات» به‌صورت جداگانه منتشر نشده، اما اکثریت مطلق محصول نروژ صادر می‌شود.',
  sourceLabel: 'گزارش سالانه Mowi ASA',
  sourceUrl: 'https://mowi.com/investors/reports/',
};

export const CROMARIS_SALES_RATIO: CompetitorSalesRatio = {
  retailVapPercentage: '۴۶٪ محصولات متمایز و ارزش‌افزوده (Differentiated / VAP / فیله و بسته‌بندی)',
  wholesaleBulkPercentage: '۵۴٪ فروش متعارف، فله EPS و هورکا (Conventional / Bulk / Foodservice)',
  retailPercent: 46,
  wholesalePercent: 54,
  details:
    'بر اساس گزارش رسمی پایداری ۲۰۲۵ کروماریس و گزارش سالانه گروه آدریس (Adris Grupa)، دقیقاً ۴۶٪ از حجم کل فروش به محصولات متمایز و با ارزش افزوده بالا (شامل سینی‌های اتمسفر اصلاح‌شده MAP، اسکین‌پک‌های وکیوم SKIN، فیله‌های تازه پاک‌شده، خط ارگانیک BIO و میگر) اختصاص دارد و ۵۴٪ باقیمانده به صورت ماهی کامل متعارف در جعبه‌های یونولیتی (EPS) به بازارهای ماهی، عمده‌فروشی و شبکه رستورانی (HoReCa) عرضه می‌شود.',
  sourceLabel: 'گزارش پایداری ۲۰۲۵ کروماریس',
  sourceUrl: 'https://cromaris.com/wp-content/uploads/2026/04/sustainability-report-2025-spreads.pdf',
};

export const CROMARIS_EXPORT_DOMESTIC_RATIO: CompetitorExportDomesticRatio = {
  exportPercentage: '۸۵٪ صادرات به ۱۶ کشور خارجی (ایتالیا، آلمان، اتریش، فرانسه، سوئیس و...)',
  domesticPercentage: '۱۵٪ فروش داخلی در بازار کرواسی',
  exportPercent: 85,
  domesticPercent: 15,
  details:
    'بر اساس گزارش پایداری ۲۰۲۵ کروماریس (Stream 55) و گزارش سالانه گروه آدریس، حدود ۸۴٪ تا ۸۵٪ از کل فروش حجمی و ارزشی شرکت به ۱۶ بازار صادراتی (با محوریت ایتالیا از طریق شرکت تابعه Cromaris Italia S.r.l.) صادر می‌شود و حدود ۱۵٪ در بازار داخلی کرواسی (سوپرمارکت‌ها و شبکه HoReCa ساحلی) به فروش می‌رسد.',
  sourceLabel: 'گزارش پایداری ۲۰۲۵ کروماریس',
  sourceUrl: 'https://cromaris.com/wp-content/uploads/2026/04/sustainability-report-2025-spreads.pdf',
};

export const BRAND_MARKET_RATIOS: Record<
  number,
  {
    salesRatio: CompetitorSalesRatio;
    exportDomesticRatio: CompetitorExportDomesticRatio;
  }
> = {
  1: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (بخش مصرفی با برند Kühlbarra و بسته‌های خرده‌فروشی)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عرضه عمده، فودسرویس و HoReCa در سنگاپور و برونئی)',
      details:
        'پس از واگذاری مزرعه Cone Bay استرالیا و بازساختار عملیاتی روی مزارع برونئی و کارخانه فرآوری سنگاپور (Kühlbarra)، تفکیک درصدی رسمی بین فروش خرده‌فروشی و عمده منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Barramundi Group',
      sourceUrl: 'https://barramundi.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات محصول برونئی به سنگاپور و بازارهای منطقه‌ای)',
      domesticPercentage: 'گزارش عددی منتشر نشده (توزیع در بازار داخلی سنگاپور و برونئی)',
      details:
        'ساختار زنجیره تأمین بر پرورش دریایی در برونئی و فرآوری/فروش در سنگاپور و بازارهای همجوار استوار است؛ نسبت عددی دقیق صادرات به فروش داخلی پس از بازساختار اعلام نشده است.',
      sourceLabel: 'وب‌سایت رسمی Barramundi Group',
      sourceUrl: 'https://barramundi.com/',
    },
  },
  2: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (توزیع گسترده در سوپرمارکت‌های Woolworths و Costco)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمده‌فروشی ملی PFD Foods، خطوط هوایی و شبکه HoReCa)',
      details:
        'بزرگ‌ترین تولیدکننده باراماندی استرالیا (حدود ۵۰٪ تا ۵۳٪ سهم تولید ملی؛ ~۱۳۰ تن در هفته) که هر دو کانال سوپرمارکتی و فودسرویس را پوشش می‌دهد؛ سهم دقیق عددی بین دو کانال به‌عنوان شرکت خصوصی افشا نشده است.',
      sourceLabel: 'وب‌سایت رسمی Humpty Doo Barramundi',
      sourceUrl: 'https://www.humptydoobarramundi.com.au/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات پریمیوم روبه‌رشد به سنگاپور، هنگ‌کنگ، امارات، آمریکا و ژاپن)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تمرکز اصلی و بخش غالب فروش در بازار داخلی استرالیا)',
      details:
        'اکثریت تولید همچنان در بازار داخلی استرالیا عرضه می‌شود، در حالی که صادرات هوایی محصول تازه و لوکس به هاب‌های آسیایی و خاورمیانه با سرعت بالا در حال رشد است؛ درصد دقیق محرمانه است.',
      sourceLabel: 'وب‌سایت رسمی Humpty Doo Barramundi',
      sourceUrl: 'https://www.humptydoobarramundi.com.au/',
    },
  },
  3: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (بسته‌بندی Infinity Blue در Harris Farm و خرده‌فروشی تخصصی)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عرضه B2B به رستوران‌های لوکس، فودسرویس و فروش بچه ماهی)',
      details:
        'مدل کسب‌وکار ترکیبی شامل فروش بچه ماهی تجاری، ماهی کامل/فیله رستورانی گرید ساشیمی و عرضه خرده‌فروشی تحت برند Infinity Blue است؛ نسبت درصدی افشا نشده است.',
      sourceLabel: 'وب‌سایت رسمی MainStream Aquaculture',
      sourceUrl: 'https://mainstreamaquaculture.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات ماهی به آسیا/اروپا + صادرات بچه ماهی به ده‌ها کشور)',
      domesticPercentage: 'گزارش عددی منتشر نشده (توزیع محلی در استرالیا و مزرعه آریزونا در آمریکا)',
      details:
        'بزرگ‌ترین مرکز تکثیر جهانی باراماندی با صادرات گسترده بچه ماهی به ده‌ها کشور و صادرات تدریجی ماهی خوراکی در کنار بازارهای داخلی استرالیا و آمریکا؛ آمار تفکیکی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی MainStream Aquaculture',
      sourceUrl: 'https://mainstreamaquaculture.com/',
    },
  },
  4: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (فیله و برش‌های لیزری بسته‌بندی‌شده محدود)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمدتاً ماهی زنده، تازه کامل و فیله فودسرویس)',
      details:
        'شرکت خصوصی استرالیایی متمرکز بر پرورش در آب چاه آرتزین؛ عمده تمرکز روی سرآشپزها، رستوران‌ها و عمده‌فروشان است و درصد تفکیکی منتشر نکرده است.',
      sourceLabel: 'وب‌سایت رسمی Robarra',
      sourceUrl: 'https://www.robarra.com.au/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات هدفمند به بازارهای آسیا و اقیانوسیه)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تمرکز اصلی در استرالیای جنوبی و ایالت‌های شرقی)',
      details:
        'هم بازار داخلی استرالیا و هم مسیرهای صادراتی آسیا را پوشش می‌دهد؛ سهم عددی هر یک از سوی شرکت منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Robarra',
      sourceUrl: 'https://www.robarra.com.au/',
    },
  },
  5: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (بسته‌های منجمد خرده ۳۴۰ و ۶۸۰ گرمی The Better Fish)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عرضه فودسرویس و رستورانی در آمریکا و خاورمیانه)',
      details:
        'برند The Better Fish حضور پررنگی در خرده‌فروشی‌های زنجیره‌ای آمریکا (Costco, H-E-B, Target) و خاورمیانه/سنگاپور در کنار بخش فودسرویس دارد؛ سهم دقیق عددی افشا نشده است.',
      sourceLabel: 'وب‌سایت رسمی The Better Fish',
      sourceUrl: 'https://www.thebetterfish.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (اکثریت مطلق تولید مزارع ویتنام به آمریکا، خاورمیانه و سنگاپور صادر می‌شود)',
      domesticPercentage: 'گزارش عددی منتشر نشده (سهم محدود در بازار داخلی ویتنام)',
      details:
        'مزارع دریایی شرکت در مرکز ویتنام عمدتاً با هدف صادرات فیله‌های منجمد IQF به بازار آمریکا و بازارهای بین‌المللی فعالیت می‌کنند؛ درصد دقیق سالانه منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی The Better Fish',
      sourceUrl: 'https://www.thebetterfish.com/',
    },
  },
  6: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (عرضه در هایپرمارکت‌های Panda و Carrefour عربستان)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (فروش عمده ماهی تازه در بازارهای ماهی و HoReCa)',
      details:
        'تولیدکننده عربستانی با تمرکز بر ماهی کامل و پاک‌شده در زنجیره‌های هایپرمارکتی و بازار عمده؛ نسبت عددی کانال‌ها منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Tabuk Fisheries',
      sourceUrl: 'https://tabuk-fish.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات منطقه‌ای به امارات، اردن و بحرین)',
      domesticPercentage: 'گزارش عددی منتشر نشده (اولویت اصلی با تأمین بازار داخلی عربستان و امنیت غذایی ۲۰۳۰)',
      details:
        'بخش اصلی تولید در بازار داخلی عربستان مصرف می‌شود و بخشی نیز به کشورهای همسایه (امارات، اردن و بحرین) صادر می‌گردد؛ آمار دقیق درصدی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Tabuk Fisheries',
      sourceUrl: 'https://tabuk-fish.com/',
    },
  },
  7: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (بسته‌های ۴۰۰ گرمی فیله باراماندی در Carrefour، Spinneys و Lulu)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (حجم بالای فروش عمده، یخچالی/منجمد و صادرات B2B)',
      details:
        'علاوه بر عرضه بسته‌های مصرفی ۴۰۰ گرمی در خرده‌فروشی‌های خلیج فارس، بخش بزرگی از ظرفیت مگامزرعه دریای سرخ به فروش عمده و صنعتی اختصاص دارد؛ درصد دقیق محرمانه است.',
      sourceLabel: 'وب‌سایت رسمی NAQUA',
      sourceUrl: 'https://www.naqua.com.sa/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات به بیش از ۳۲ کشور در اروپا، ژاپن، کره جنوبی و آمریکای شمالی)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تأمین‌کننده پیشرو بازار داخلی عربستان و شورای همکاری خلیج فارس)',
      details:
        'نقوه همزمان رهبر بازار داخلی عربستان است و هم به بیش از ۳۲ کشور صادرات دارد (عمدتاً میگو و محصولات دریایی)؛ تفکیک درصدی داخلی در برابر صادرات به‌صورت عمومی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی NAQUA',
      sourceUrl: 'https://www.naqua.com.sa/',
    },
  },
  8: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (بسته‌بندی مصرفی و MAP برای سوپرمارکت‌های اروپایی)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمدتاً ماهی کامل تازه فله برای عمده‌فروشان و پردازشگران)',
      details:
        'شرکت تابعه گروه خصوصی Cooke در یونان؛ نسبت دقیق فروش خرده‌فروشی به فله در گزارش‌های عمومی تفکیک نشده است.',
      sourceLabel: 'وب‌سایت رسمی Cooke',
      sourceUrl: 'https://www.cookeseafood.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات گسترده به اتحادیه اروپا؛ ایتالیا، فرانسه، اسپانیا و آلمان)',
      domesticPercentage: 'گزارش عددی منتشر نشده (عرضه بخشی از تولید در بازار داخلی یونان)',
      details:
        'صنعت پرورش آبزیان یونان شدیداً صادرات‌محور است، اما گروه سهامی خاص Cooke تفکیک درصدی شرکت تابعه یونان را منتشر نمی‌کند.',
      sourceLabel: 'وب‌سایت رسمی Cooke',
      sourceUrl: 'https://www.cookeseafood.com/',
    },
  },
  9: {
    salesRatio: CROMARIS_SALES_RATIO,
    exportDomesticRatio: CROMARIS_EXPORT_DOMESTIC_RATIO,
  },
  10: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (فیله، دودی، کنسرو و همکاری خرده‌فروشی Metro و زنجیره‌ها)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (بخش غالب: ماهی کامل تازه و منجمد در جعبه‌های فله EPS برای عمده‌فروشان و Private Label)',
      details:
        'بزرگ‌ترین پرورش‌دهنده ماهی در ترکیه؛ اگرچه خطوط محصولات ارزش‌افزوده و بسته‌بندی مصرفی فعال است، بدنه اصلی تجارت بر صادرات فله تازه/منجمد به واردکنندگان و خرده‌فروشان اروپایی استوار است و درصد دقیق کانال خصوصی است.',
      sourceLabel: 'وب‌سایت رسمی Kılıç Deniz',
      sourceUrl: 'https://www.kilicdeniz.com.tr/',
    },
    exportDomesticRatio: {
      exportPercentage: 'حدود ۷۰٪ صادرات به بیش از ۶۰ کشور (اتحادیه اروپا، آمریکا، روسیه، آسیا و خاورمیانه)',
      domesticPercentage: 'حدود ۳۰٪ فروش در بازار داخلی ترکیه',
      exportPercent: 70,
      domesticPercent: 30,
      details:
        'بر اساس گزارش‌های رسمی و تجاری شرکت کیلیچ دنیز، حدود ۷۰٪ از کل تولید شرکت به بیش از ۶۰ کشور (با محوریت اروپا، آمریکا، روسیه و خاورمیانه) صادر می‌شود و حدود ۳۰٪ در بازار داخلی ترکیه به فروش می‌رسد.',
      sourceLabel: 'وب‌سایت رسمی و گزارش‌های تجاری Kılıç Deniz',
      sourceUrl: 'https://www.kilicdeniz.com.tr/',
    },
  },
  11: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (فیله تازه/منجمد و بسته‌بندی برند و Private Label)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمده‌فروشی بین‌المللی ماهی کامل سرزده، تازه و یخچالی)',
      details:
        'شرکت یکپارچه عمودی (خوراک تا فرآوری) در ترکیه که حجم اصلی فروش آن به شکل تجاری/عمده به خریداران بین‌المللی و خرده‌فروشان انجام می‌شود؛ درصد دقیق کانال افشا نشده است.',
      sourceLabel: 'وب‌سایت رسمی Gümüşdoğa',
      sourceUrl: 'https://www.gumusdoga.com.tr/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (تمرکز سنگین صادراتی به ۴۵ تا ۵۰ کشور؛ روسیه، اتحادیه اروپا، سنگاپور و مالزی)',
      domesticPercentage: 'گزارش عددی منتشر نشده (توزیع داخلی در ترکیه؛ سهم دقیق منتشر نشده)',
      details:
        'یکپارچه‌ساز بزرگ صادرات‌محور ترکیه با صادرات به ۴۵ تا ۵۰ کشور (روسیه بزرگ‌ترین مقصد منفرد در کنار اروپا و شرق آسیا)؛ نسبت درصدی دقیق به‌عنوان شرکت خصوصی اعلام نشده است.',
      sourceLabel: 'وب‌سایت رسمی Gümüşdoğa',
      sourceUrl: 'https://www.gumusdoga.com.tr/',
    },
  },
  12: {
    salesRatio: MOWI_SALES_RATIO,
    exportDomesticRatio: MOWI_EXPORT_DOMESTIC_RATIO,
  },
  13: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (فرآوری ارزش‌افزوده در کارخانه‌های InnovaMar، InnovaNor و Vikenco)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (فروش عمده سالمون کامل تخلیه‌شده HOG و عرضه به پردازشگران)',
      details:
        'سالمار بخش عمده تولید خود را در واحد Sales & Industry مدیریت می‌کند و سرمایه‌گذاری بزرگی در فرآوری VAP (اسکین‌پک، فیله و اسموکد) دارد، اما سهم درصدی دقیق «خرده‌فروشی در برابر فله HOG» را در گزارش سالانه تفکیک نمی‌کند.',
      sourceLabel: 'گزارش‌های مالی و سالانه SalMar ASA',
      sourceUrl: 'https://www.salmar.no/en/investors/reports-and-presentations/',
    },
    exportDomesticRatio: {
      exportPercentage: 'حدود ۷۸٪ خارج از نروژ (~۳۱.۸٪ اروپا به‌جز نروژ، ~۲۶.۴٪ آسیا، ~۱۸.۶٪ آمریکا و کانادا)',
      domesticPercentage: 'حدود ۲۲٪ فروش ثبت‌شده در نروژ (تحویل‌های داخلی و صادرکنندگان محلی)',
      exportPercent: 78,
      domesticPercent: 22,
      details:
        'بر اساس تفکیک جغرافیایی درآمد عملیاتی در گزارش سالانه ۲۰۲۵ سالمار، حدود ۲۲٪ فروش در نروژ ثبت شده و حدود ۷۸٪ به‌طور مستقیم به بازارهای بین‌المللی (حدود ۳۱.۸٪ اروپا بدون نروژ، ۲۶.۴٪ آسیا و ۱۸.۶٪ آمریکای شمالی) عرضه شده است.',
      sourceLabel: 'گزارش سالانه SalMar ASA',
      sourceUrl: 'https://www.salmar.no/en/investors/reports-and-presentations/',
    },
  },
  14: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (واحد مستقل VAPS&D با رکورد EBIT معادل ۱.۲۹ میلیارد کرون در ۲۰۲۵)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (فروش عمده ماهی کامل تازه پرورشی و صید وحشی B2B)',
      details:
        'بخش VAPS&D لروی علاوه بر ماهی‌های پرورشی خود گروه، حجم بالایی از محصولات ثالث را نیز فرآوری و توزیع می‌کند؛ بنابراین درصد دقیق خرده‌فروشی در برابر فله در گزارش سالانه به‌صورت واحد ایزوله نشده است.',
      sourceLabel: 'گزارش سالانه Lerøy Seafood Group',
      sourceUrl: 'https://www.leroyseafood.com/en/investor/reports-and-presentations/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات به بیش از ۸۰ کشور و فعالیت کارخانه‌های VAPS&D در ۱۸ کشور)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تأمین حدود ۱ میلیون وعده غذایی در هفته در داخل نروژ)',
      details:
        'گزارش‌های سالانه ۲۰۲۴ و ۲۰۲۵ لروی سهم عددی مجزای «صادرات در برابر فروش داخلی نروژ» را اعلام نمی‌کنند، اما با شبکه توزیع در ۱۸ کشور به بیش از ۸۰ کشور صادرات انجام می‌شود.',
      sourceLabel: 'گزارش سالانه Lerøy Seafood Group',
      sourceUrl: 'https://www.leroyseafood.com/en/investor/reports-and-presentations/',
    },
  },
  15: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (برندهای خرده‌فروشی مانند True North Seafood در سوپرمارکت‌ها)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (توزیع عمده، فله B2B و فودسرویس در آمریکای شمالی و اروپا)',
      details:
        'شرکت سهامی خاص کانادایی؛ ارقام تفکیکی کانال خرده‌فروشی در برابر فله به‌صورت عمومی منتشر نمی‌شود.',
      sourceLabel: 'وب‌سایت رسمی Cooke',
      sourceUrl: 'https://www.cookeseafood.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (شرکت سهامی خاص؛ در زیرمجموعه اسکاتلند: ۳۵٪ بریتانیا و ۶۵٪ صادرات)',
      domesticPercentage: 'گزارش عددی منتشر نشده (عملیات تولید چندکشوری در کانادا، آمریکا، شیلی، اسکاتلند و استرالیا)',
      details:
        'کوک به دلیل ساختار سهامی خاص گزارش تلفیقی صادرات کل گروه را منتشر نمی‌کند، ولی زیرمجموعه بریتانیایی آن (Cooke Aquaculture Scotland) حدود ۳۵٪ فروش داخلی بریتانیا و ۶۵٪ صادرات (فرانسه ۲۹٪، آمریکا ۱۳٪ و سایر ۲۳٪) را ثبت کرده است.',
      sourceLabel: 'وب‌سایت رسمی Cooke',
      sourceUrl: 'https://www.cookeseafood.com/',
    },
  },
  16: {
    salesRatio: {
      retailVapPercentage: '۵۸٪ کل فروش کالا (خرده‌فروشی داخلی سوپرمارکت‌های استرالیا؛ ۳۳۸.۷ میلیون دلار در FY22)',
      wholesaleBulkPercentage: '۴۲٪ فروش عمده و صادرات (عمده‌فروشی داخلی ۱۹.۴٪ معادل ۱۱۳.۳M + صادرات و سایر ۲۲.۶٪)',
      retailPercent: 58,
      wholesalePercent: 42,
      details:
        'بر اساس آخرین صورت‌های مالی حسابرسی‌شده بورس استرالیا پیش از تملک توسط Cooke (گزارش سالانه FY22)، از مجموع ۵۸۳.۸۶ میلیون دلار فروش کالا، ۵۸٪ (۳۳۸.۷ میلیون دلار) به خرده‌فروشی داخلی و مابقی به عمده‌فروشی داخلی و صادرات اختصاص داشته است.',
      sourceLabel: 'گزارش سالانه FY22 Tassal Group',
      sourceUrl: 'https://tassalgroup.com.au/',
    },
    exportDomesticRatio: {
      exportPercentage: '۱۶٪ صادرات (دقیقاً ۱۵.۷٪ معادل ۹۱.۳۹ میلیون دلار در FY22؛ هدف راهبردی ۱۵ تا ۲۵٪)',
      domesticPercentage: '۸۴٪ فروش داخلی استرالیا (دقیقاً ۸۴.۳٪ شامل خرده‌فروشی و عمده‌فروشی داخلی)',
      exportPercent: 16,
      domesticPercent: 84,
      details:
        'طبق گزارش سالانه FY22 تاسال، حدود ۸۴.۳٪ از درآمد فروش کالا از بازار داخلی استرالیا و ۱۵.۷٪ (۹۱.۳۹ میلیون دلار استرالیا) از بازارهای صادراتی حاصل شده است.',
      sourceLabel: 'گزارش سالانه FY22 Tassal Group',
      sourceUrl: 'https://tassalgroup.com.au/',
    },
  },
  17: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (بسته‌های MAP و فیله Frescamar برای سوپرمارکت‌های اسپانیا)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمده‌فروشی فله ماهی کامل در بازارهای مرکزی اسپانیا)',
      details:
        'عملیات اسپانیایی گروه Avramar؛ ارقام تفکیکی کانال خرده‌فروشی در برابر عمده‌فروشی جداگانه منتشر نشده است.',
      sourceLabel: 'وب‌سایت گروه Avramar',
      sourceUrl: 'https://avramar.eu/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات به پرتغال، فرانسه و بازارهای اروپایی)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تمرکز بالا بر بازار داخلی اسپانیا)',
      details:
        'در ساختار گروه Avramar ادغام شده و سهم دقیق فروش داخلی اسپانیا از صادرات این واحد به‌طور عمومی اعلام نشده است.',
      sourceLabel: 'وب‌سایت گروه Avramar',
      sourceUrl: 'https://avramar.eu/',
    },
  },
  18: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (عرضه محدود خرده‌فروشی با برچسب کیفیت فرانسوی)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (تمرکز اصلی بر تولید بچه ماهی، لارو و فروش عمده ماهی تجاری)',
      details:
        'پیشگام هچری و پرورش مدیترانه در فرانسه؛ بخش عمده فعالیت ماهیت B2B (فروش بچه ماهی و عمده‌فروشی ماهی کامل) دارد و نسبت عددی افشا نشده است.',
      sourceLabel: 'وب‌سایت رسمی Fermes Marines du Soleil',
      sourceUrl: 'https://www.fermesmarinesdusoleil.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات بچه ماهی و ماهی به حوضه مدیترانه و اروپا)',
      domesticPercentage: 'گزارش عددی منتشر نشده (فروش در بازار داخلی فرانسه)',
      details:
        'شرکت خصوصی فرانسوی؛ گزارش عددی تفکیک صادرات و فروش داخلی در دسترس عموم نیست.',
      sourceLabel: 'وب‌سایت رسمی Fermes Marines du Soleil',
      sourceUrl: 'https://www.fermesmarinesdusoleil.com/',
    },
  },
  19: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (محصولات بسته‌بندی MAP/وکیوم و فیله تازه برای سوپرمارکت‌های اروپا)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (فروش عمده ماهی کامل تازه در جعبه‌های یونولیتی به بیش از ۳۰ کشور)',
      details:
        'بزرگ‌ترین تولیدکننده سی‌باس و سی‌بریم مدیترانه؛ در دوره بازساختار مالی، ترکیب دقیق حجم خرده‌فروشی در برابر فله محرمانه نگه داشته شده است.',
      sourceLabel: 'وب‌سایت رسمی Avramar',
      sourceUrl: 'https://avramar.eu/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات گسترده به بیش از ۳۰ کشور؛ ایتالیا، اسپانیا، فرانسه، آلمان و آمریکا)',
      domesticPercentage: 'گزارش عددی منتشر نشده (توزیع داخلی در یونان و اسپانیا)',
      details:
        'بیش از ۳۰ بازار صادراتی را از پایگاه‌های یونان و اسپانیا پوشش می‌دهد، اما درصد رسمی تفکیک صادرات به داخلی در اسناد عمومی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Avramar',
      sourceUrl: 'https://avramar.eu/',
    },
  },
  20: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (عرضه محدود بسته‌بندی در بازار محلی)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمدتاً فروش عمده ماهی کامل تازه یخچالی)',
      details:
        'پرورش‌دهنده دریایی در تونس که عمده تمرکز آن روی فروش عمده ماهی کامل تازه است؛ درصد تفکیکی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Hanchia Fish',
      sourceUrl: 'https://www.hanchiafish.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات تازه یخچالی به اروپا و کشورهای همسایه)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تأمین بازار عمده و رستورانی تونس)',
      details:
        'شرکت خصوصی تونسی؛ داده‌های عددی صادرات در برابر فروش داخلی به‌صورت عمومی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Hanchia Fish',
      sourceUrl: 'https://www.hanchiafish.com/',
    },
  },
  21: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (عرضه در هایپرمارکت‌های Lulu و Carrefour عمان و منطقه)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (عمدتاً ماهی کامل تازه یخچالی برای عمده‌فروشان و HoReCa)',
      details:
        'زیرمجموعه گروه توسعه شیلات عمان (FDO) با محوریت عرضه ماهی کامل سی‌بریم یخچالی به خرده‌فروشی‌های منطقه‌ای و عمده‌فروشان؛ سهم دقیق منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Blue Waters',
      sourceUrl: 'https://bluewaters.om/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات منظم یخچالی به عربستان، امارات، قطر و بحرین)',
      domesticPercentage: 'گزارش عددی منتشر نشده (تأمین بازار داخلی عمان در راستای امنیت غذایی)',
      details:
        'مدل عملیاتی بین تقویت امنیت غذایی داخلی عمان و صادرات جاده‌ای/هوایی یخچالی به کشورهای شورای همکاری خلیج فارس توازن برقرار می‌کند؛ درصد دقیق محرمانه است.',
      sourceLabel: 'وب‌سایت رسمی Blue Waters',
      sourceUrl: 'https://bluewaters.om/',
    },
  },
  22: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (سهم محدود خرده‌فروشی بسته‌بندی)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (فروش عمده ماهی کامل تازه و منجمد برای بازارهای ماهی و B2B)',
      details:
        'از پیشگامان پرورش دریایی قبرس با تمرکز تجاری بر فروش عمده ماهی تازه و منجمد؛ درصد تفکیکی منتشر نشده است.',
      sourceLabel: 'وب‌سایت رسمی Levantina Fish / Kimagro',
      sourceUrl: 'https://www.levantinafish.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات دریایی و هوایی به اروپا، خاورمیانه و آمریکا)',
      domesticPercentage: 'گزارش عددی منتشر نشده (فروش در بازار داخلی قبرس)',
      details:
        'شرکت خصوصی قبرسی بدون افشای درصد عددی صادرات به فروش داخلی در گزارش‌های عمومی.',
      sourceLabel: 'وب‌سایت رسمی Levantina Fish / Kimagro',
      sourceUrl: 'https://www.levantinafish.com/',
    },
  },
  23: {
    salesRatio: {
      retailVapPercentage: 'گزارش عددی منتشر نشده (زنجیره اختصاصی ماهی‌فروشی‌های خرده‌فروشی و سوپرمارکت‌های قبرس)',
      wholesaleBulkPercentage: 'گزارش عددی منتشر نشده (فروش عمده ماهی تازه، HoReCa و صادرات عمده)',
      details:
        'شرکت سهامی عام بورس قبرس (BLUE) دارای شبکه فروشگاه‌های خرده‌فروشی اختصاصی در کنار بخش عمده‌فروشی و پرورش است، ولی درصد خرده در برابر عمده در یادداشت‌های گزارش مالی تفکیک نشده است.',
      sourceLabel: 'وب‌سایت رسمی Blue Island PLC',
      sourceUrl: 'https://blue-island.com/',
    },
    exportDomesticRatio: {
      exportPercentage: 'گزارش عددی منتشر نشده (صادرات منظم به اروپا، خاورمیانه و آمریکا؛ رقم دقیق در صورت‌های مالی تفکیک نشده)',
      domesticPercentage: 'گزارش عددی منتشر نشده (شبکه قدرتمند داخلی قبرس با فروشگاه‌های ملکی و سوپرمارکت‌ها)',
      details:
        'در گزارش‌های سالانه بورس قبرس (CSE: BLUE) بخش تولید پرورشی و تجارت توزیع با هم گزارش می‌شوند و سهم عددی صادرات از فروش داخلی قبرس به‌صورت مجزا افشا نشده است.',
      sourceLabel: 'وب‌سایت رسمی Blue Island PLC',
      sourceUrl: 'https://blue-island.com/',
    },
  },
};

export interface CompetitorResearch {
  brandProfile?: CompetitorBrandProfile;
  visualIdentity: CompetitorVisualIdentity;
  packaging: CompetitorPackaging;
  packagingTech: CompetitorPackagingTech;
  newProducts: CompetitorNewProduct[];
  marketPosition?: CompetitorMarketPosition;
}

export interface Competitor {
  id: number;
  slug?: string;
  name: string;
  country: string;
  group: string;
  pri: string;
  status: string;
  note: string;
  officialWebsite?: string;
  logoUrl?: string;
  lastUpdated?: string;
  marketProducts?: PriceRow[];
  research?: CompetitorResearch;
}

export interface EnrichedCompetitor extends Competitor {
  cs: string[];
  rg: string[];
  ps: PriceRow[];
}

export const REGION_MAP: Record<string, string> = {
  'عربستان': 'خلیج فارس',
  'امارات': 'خلیج فارس',
  'قطر': 'خلیج فارس',
  'عمان': 'خلیج فارس',
  'سنگاپور': 'جنوب‌شرق آسیا',
  'مالزی': 'جنوب‌شرق آسیا',
  'تایلند': 'جنوب‌شرق آسیا',
  'ویتنام': 'جنوب‌شرق آسیا',
  'اندونزی': 'جنوب‌شرق آسیا',
  'فیلیپین': 'جنوب‌شرق آسیا',
  'تایوان': 'شرق آسیا',
  'ژاپن': 'شرق آسیا',
  'هنگ‌کنگ': 'شرق آسیا',
  'سریلانکا': 'جنوب آسیا',
  'استرالیا': 'اقیانوسیه',
  'چک': 'اروپا',
  'آمریکا': 'آمریکای شمالی',
  'کانادا': 'آمریکای شمالی',
};

export const COMPETITOR_REGION_MAP: Record<string, string> = {
  'سنگاپور': 'اقیانوسیه و جنوب‌شرق آسیا',
  'برونئی': 'اقیانوسیه و جنوب‌شرق آسیا',
  'ویتنام': 'اقیانوسیه و جنوب‌شرق آسیا',
  'استرالیا': 'اقیانوسیه و جنوب‌شرق آسیا',
  'عربستان': 'خلیج فارس',
  'عمان': 'خلیج فارس',
  'یونان': 'اروپا و ترکیه',
  'کرواسی': 'اروپا و ترکیه',
  'ترکیه': 'اروپا و ترکیه',
  'اسپانیا': 'اروپا و ترکیه',
  'فرانسه': 'اروپا و ترکیه',
  'قبرس': 'اروپا و ترکیه',
  'نروژ': 'اروپا و ترکیه',
  'تونس': 'شمال آفریقا',
  'کانادا': 'آمریکای شمالی',
  'آمریکا': 'آمریکای شمالی',
};

export const COMPETITOR_BRAND_MAP: Record<number, string[]> = {
  1: ['Cone Bay'],
  2: ['Humpty Doo'],
  3: ['Infinity Blue (MainStream)'],
  5: ['The Better Fish (Australis)'],
  7: ['NAQUA'],
};

export const BRAND_PALETTE = [
  '#0e8a8f',
  '#e8a33d',
  '#d1603d',
  '#4f7cc4',
  '#7a5cc4',
  '#6aa84f',
  '#b0527a',
  '#8a6d3b',
  '#2f9e6f',
  '#c9604f',
  '#5b6ee1',
  '#a3a33a',
  '#d17bb8',
  '#3a8fb7',
  '#8f8f8f',
  '#e07b39',
  '#7d4fa0',
  '#2a6f97',
  '#b5838d',
];

export const inferMarket = (store: string): string => {
  const persianMatch = Object.keys(REGION_MAP).find((k) => store.includes(k));
  if (persianMatch) return persianMatch;
  if (/(united kingdom|\buk\b|england|scotland|wales|france|germany|italy|croatia|hrvatska|کرواسی|poland|norway|iceland|ireland|faroe)/i.test(store)) {
    return 'اروپا';
  }
  if (/(united states|\busa\b|\bus\b|canada)/i.test(store)) {
    return 'آمریکای شمالی';
  }
  return 'نامشخص';
};

export const groupType = (t: string): string =>
  /ماریناد|طعم/.test(t)
    ? 'فرآوری‌شده'
    : /ماهی/.test(t)
      ? 'ماهی کامل'
      : /فیله|پرشن/.test(t)
        ? 'فیله'
        : 'سایر';

export const groupBrand = (b: string): string =>
  /برند فروشگاه|نامشخص|مرجع/.test(b) ? 'فروشگاهی / نامشخص' : 'برند تولیدکننده';

export const groupRegion = (v: string): string => REGION_MAP[v] || 'نامشخص';

export const GROUP_ORDER = [
  'خلیج فارس',
  'جنوب‌شرق آسیا',
  'شرق آسیا',
  'جنوب آسیا',
  'اقیانوسیه',
  'اروپا',
  'آمریکای شمالی',
  'فیله',
  'ماهی کامل',
  'فرآوری‌شده',
  'برند تولیدکننده',
  'فروشگاهی / نامشخص',
  'سایر',
  'نامشخص',
];

export const median = (values: number[]): number => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
};

export const isBarramundiPriceRow = (
  row: PriceRow,
  competitors: Array<Pick<Competitor, 'id' | 'name' | 'group'>> = INITIAL_COMPETITORS
): boolean => {
  if (!Number.isFinite(row.usd) || row.usd <= 0) return false;

  const text = `${row.brand} ${row.product} ${row.type}`.toLowerCase();

  const hasBarramundiTerm =
    /(barramundi|baramundi|باراماندی|باراموندی|siakap|kakap\s*putih|cá\s*chẽm|ca\s*chem|金目鱸|ปลากะพงขาว|paramonde|asian\s*seabass|saudi\s*seabass|lates\s*calcarifer|boneless\s*sliced\s*seabass)/i.test(
      text
    );

  const hasNonBarramundiSpecies =
    /(salmon|سالمون|sockeye|trout|قزل|seabream|sea\s*bream|دنیس|سی‌بریم|gilthead|dicentrarchus|european\s*seabass|levrek|çipura|cipura|corvina|halibut|cod|tuna|shrimp|میگو)/i.test(
      text
    );

  if (hasNonBarramundiSpecies && !hasBarramundiTerm) {
    return false;
  }

  const brandLower = row.brand.trim().toLowerCase();
  const matchedComp = competitors.find((c) => {
    const compNameLower = c.name.toLowerCase();
    const mapped = (COMPETITOR_BRAND_MAP[c.id] || []).some(
      (b) => b.toLowerCase() === brandLower
    );
    return (
      mapped ||
      compNameLower === brandLower ||
      (brandLower.length >= 3 && compNameLower.includes(brandLower))
    );
  });

  if (matchedComp && matchedComp.group !== 'باراماندی' && !hasBarramundiTerm) {
    return false;
  }

  return true;
};

const NON_PLAIN_FRESH_FILLET_PATTERN =
  /(smoked|دودی|لایت‌اسموک|slow.?roast|piri|ماریناد|طعم|marinad|flavour|flavor|butter|garlic|herb|lemon|honey|maple|bourbon|tuscan|korean|bbq|infusion|bistro|parmesan|pepper|teochew|seasoned|منجمد|frozen|defrost|cedar\s*plank|on\s*a\s*plank|plank|iqf|_fz_|ماهی کامل|ماهی پاک‌شده|whole\s*fish|whole\s*asian|whole\s*marine|نامشخص)/i;

export const isBarramundiFreshPlainFilletRow = (
  row: PriceRow,
  competitors: Array<Pick<Competitor, 'id' | 'name' | 'group'>> = INITIAL_COMPETITORS
): boolean => {
  if (!isBarramundiPriceRow(row, competitors)) return false;
  if (row.type.trim() !== 'فیله تازه') return false;
  const text = `${row.product} ${row.type}`;
  return !NON_PLAIN_FRESH_FILLET_PATTERN.test(text);
};

export const isCompetitorFreshPlainFilletRow = (
  row: PriceRow,
  competitors: Array<Pick<Competitor, 'id' | 'name' | 'group'>> = INITIAL_COMPETITORS
): boolean => {
  if (!Number.isFinite(row.usd) || row.usd <= 0) return false;
  if (
    row.status === 'ناموجود' ||
    row.status === 'قدیمی' ||
    /ناموجود|تاریخی/i.test(row.product)
  ) {
    return false;
  }
  const text = `${row.product} ${row.type}`;
  if (NON_PLAIN_FRESH_FILLET_PATTERN.test(text)) return false;
  if (isBarramundiPriceRow(row, competitors)) {
    return row.type.trim() === 'فیله تازه';
  }
  return /(fillet|filet|phi\s*lê|فیله|پرشن)/i.test(text);
};

const RAW_PRICES: Omit<PriceRow, 'market'>[] = [
  { id: 1, brand: 'NAQUA', type: 'پرشن فیله', country: 'عربستان', store: 'Lulu Hypermarket (عربستان)', product: 'Naqua Red Sea Barramundi Fillet Portions 400 g', g: 400, cur: 'SAR', usd: 23.97, status: 'تکمیل', link: 'https://gcc.luluhypermarket.com/en-sa/naqua-red-sea-barramundi-fillet-portions-400-g/p/2467051/' },
  { id: 2, brand: 'NAQUA', type: 'فیله کامل', country: 'عربستان', store: 'Lulu Hypermarket (عربستان)', product: 'Naqua Red Sea Barramundi Whole Fillets 400 g', g: 400, cur: 'SAR', usd: 23.97, status: 'تکمیل', link: 'https://gcc.luluhypermarket.com/en-sa/naqua-red-sea-barramundi-whole-fillets-400-g/p/2467050/' },
  { id: 3, brand: 'NAQUA', type: 'پرشن فیله', country: 'عربستان', store: 'Spinneys (عربستان)', product: 'Naqua Red Sea Barramundi Fillet Portions 400g', g: 400, cur: 'SAR', usd: 29.5, status: 'تکمیل', link: 'https://www.spinneys.com/en-sa/catalogue/naqua-red-sea-barramundi-fillet-portions-400g_73362' },
  { id: 4, brand: 'NAQUA', type: 'پرشن فیله', country: 'عربستان', store: 'Carrefour عربستان', product: 'RED SEA Barramundi Fillet Portions 400g (Saudi Made)', g: 400, cur: 'SAR', usd: 25.97, status: 'تکمیل', link: 'https://www.carrefourksa.com/mafsau/en/c/FKSA1640100' },
  { id: 5, brand: 'NAQUA', type: 'فیله بدون پوست', country: 'عربستان', store: 'Carrefour عربستان', product: 'RED SEA Barramundi Skinless Fillet Portions 400g', g: 400, cur: 'SAR', usd: 21.33, status: 'تکمیل', link: 'https://www.carrefourksa.com/mafsau/en/fish/red-sea-barramundi-skinless/p/744255' },
  { id: 6, brand: 'The Better Fish (Australis)', type: 'فیله ساده / منجمد', country: 'ویتنام', store: 'H-E-B (آمریکا)', product: 'The Better Fish Frozen Barramundi Fish Fillets 12 oz', g: 340, cur: 'USD', usd: 32.26, status: 'تکمیل', link: 'https://www.heb.com/product-detail/the-better-fish-frozen-barramundi-fish-fillets/1474476' },
  { id: 7, brand: 'The Better Fish (Australis)', type: 'فیله ساده / منجمد', country: 'ویتنام', store: 'FairPrice (سنگاپور)', product: 'The Better Fish Barramundi Frozen Fillet 340g', g: 340, cur: 'SGD', usd: 37.81, status: 'تکمیل', link: 'https://www.fairprice.com.sg/product/13041256' },
  { id: 8, brand: 'Humpty Doo', type: 'فیله بدون پوست', country: 'استرالیا', store: 'Horizon Farms (ژاپن)', product: 'Skinless Barramundi Fillets from Australia 450g (Humpty Doo)', g: 450, cur: 'JPY', usd: 48.5, status: 'تکمیل', link: 'https://en.horizonfarms.jp/products/sf100' },
  { id: 9, brand: 'Humpty Doo', type: 'فیله با پوست', country: 'استرالیا', store: 'Cookaborough (استرالیا)', product: 'Humpty Doo Barramundi, Northern Territory, Skin On (یک طرف ≈ ۹۰۰ تا ۱۰۰۰ گرم)', g: 1000, cur: 'AUD', usd: 52.35, status: 'تکمیل', link: 'https://cookaborough.com/fresh-at-home/menus/19369/items/meal-62004' },
  { id: 10, brand: 'Cone Bay', type: 'فیله با پوست', country: 'استرالیا', store: 'Cookaborough (استرالیا)', product: 'Cone Bay Barramundi, Kimberley, Skin On، سایز Large (یک طرف ≈ ۹۰۰ تا ۱۰۰۰ گرم)', g: 950, cur: 'AUD', usd: 38.94, status: 'تکمیل', link: 'https://cookaborough.com/fresh-at-home/menus/19369/items/meal-62004' },
  { id: 11, brand: 'Infinity Blue (MainStream)', type: 'نامشخص', country: 'استرالیا', store: 'فروش آنلاین / درب مزرعه', product: 'Infinity Blue Barramundi (فروش آنلاین و درب مزرعه)', g: 1000, cur: 'AUD', usd: 24.43, status: 'قدیمی', link: 'https://www.foodmag.com.au/barramundi-farm-taps-new-markets-to-combat-covid-crisis/' },
  { id: 14, brand: 'NAQUA', type: 'فیله کامل', country: 'عربستان', store: 'Spinneys (عربستان)', product: 'Naqua Red Sea Barramundi Whole Fillets 400g', g: 400, cur: 'SAR', usd: 23, status: 'تأییدشده', link: 'https://www.spinneys.com/en-sa/catalogue/naqua-red-sea-barramundi-whole-fillets-400g_73365' },
  { id: 15, brand: 'The Better Fish (Australis)', type: 'فیله با پوست', country: 'ویتنام', store: 'Spinneys (امارات)', product: 'The Better Fish Barramundi Simply Skin-on Fillets 340g', g: 340, cur: 'AED', usd: 30.23, status: 'تأییدشده', link: 'https://www.spinneys.com/en-ae/catalogue/the-better-fish-barramundi-simply-skin-on-fillets-340g_70135/' },
  { id: 16, brand: 'The Better Fish (Australis)', type: 'فیله ساده / منجمد', country: 'ویتنام', store: "BJ's Wholesale Club (آمریکا)", product: 'The Better Fish Barramundi Fillets 1.5 lb (24 oz)', g: 680, cur: 'USD', usd: 27.93, status: 'تأییدشده', link: 'https://www.bjs.com/product/the-better-fish-barramundi-fillets-white-fish-mercury-free-frozen-sustainably-raised-15-lbs/3000000000000168953' },
  { id: 17, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله با پوست', country: 'فیلیپین', store: 'Feather & Bone (هنگ‌کنگ)', product: 'Barramundi Fillet Skin On 400g-600g (Frozen)', g: 500, cur: 'HKD', usd: 44.21, status: 'تأییدشده', link: 'https://featherandbone.com.hk/products/philippines-barramundi-fillet-with-skin-frozen-600g' },
  { id: 18, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله ساده / منجمد', country: 'استرالیا', store: 'Umall (استرالیا)', product: 'Deep Sea Caught Barramundi Fillets 800g (Frozen)', g: 800, cur: 'AUD', usd: 18.4, status: 'تأییدشده', link: 'https://en.umall.com.au/products/deep-sea-caught-barramundi-fillets-800-1000g' },
  { id: 20, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله ساده / منجمد', country: 'سریلانکا', store: 'Rohlik (چک)', product: 'Barramundi filet (defrost) ≈ 250 g', g: 1000, cur: 'CZK', usd: 28.57, status: 'تأییدنشده', link: 'https://www.rohlik.cz/1466899-barramundi-filet-defrost' },
  { id: 21, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله ساده / منجمد', country: 'نامشخص', store: 'Costco (آمریکا؛ منبع: Warehouse Runner)', product: 'Barramundi Fillet Farm Raised Previously Frozen، قیمت هر پوند', g: 454, cur: 'USD', usd: 20.24, status: 'تأییدنشده', link: 'https://app.warehouserunner.com/costco/18376-barramundi-fillet-farm-raised-previously-frozen-per-lb' },
  { id: 22, brand: 'The Better Fish (Australis)', type: 'فیله ساده / منجمد', country: 'ویتنام', store: 'Costco (آمریکا؛ منبع: Warehouse Runner)', product: 'Australis Barramundi Fillets 2 lb', g: 907, cur: 'USD', usd: 14.32, status: 'تأییدنشده', link: 'https://app.warehouserunner.com/costco/227822-australis-barramundi-fillets-2-lbs' },
  { id: 23, brand: 'The Better Fish (Australis)', type: 'فیله با پوست', country: 'ویتنام', store: 'Al Fair (عمان؛ از طریق Talabat)', product: 'Barramundi Simply Skin-On 340G', g: 340, cur: 'OMR', usd: 35.16, status: 'تأییدنشده', link: 'https://www.talabat.com/oman/grocery/703050/al-fair-sarooj/poultry-meat-seafood/fish-seafood?aid=1396' },
  { id: 24, brand: 'The Better Fish (Australis)', type: 'فیله بدون پوست', country: 'ویتنام', store: 'Al Fair (عمان؛ از طریق Talabat)', product: 'The Better Fish Barramundi Skinless Fillets 340g', g: 340, cur: 'OMR', usd: 41.73, status: 'تأییدنشده', link: 'https://www.talabat.com/oman/grocery/703050/al-fair-sarooj/poultry-meat-seafood/fish-seafood?aid=1396' },
  { id: 25, brand: 'مرجع (خارج از فهرست)', type: 'فیله ساده / منجمد', country: 'نامشخص', store: 'Carrefour امارات', product: 'Le Poissonnier Barramundi Fillet 250g', g: 250, cur: 'AED', usd: 32.66, status: 'مرجع', link: 'https://www.carrefouruae.com/mafuae/en/c/F1640200' },
  { id: 26, brand: 'مرجع (خارج از فهرست)', type: 'فیله ساده / منجمد', country: 'ویتنام', store: 'Dubai Store (امارات)', product: 'Casinetto Frozen Baramundi Fillet with Skin 350g', g: 350, cur: 'AED', usd: 20.48, status: 'مرجع', link: 'https://www.dubaistore.com/meat-seafood/casinetto-frozen-baramundi-fillet-with-skin-350g/8973887860' },
  { id: 27, brand: 'مرجع (خارج از فهرست)', type: 'ماهی ماریناد', country: 'نامشخص', store: 'Lulu Hypermarket (قطر)', product: 'Fresh Marinated Barramundi Fish 1 kg', g: 1000, cur: 'QAR', usd: 15.04, status: 'مرجع', link: 'https://gcc.luluhypermarket.com/en-qa/fresh-marinated-barramundi-fish-1-kg/p/2200335-ea' },
  { id: 35, brand: 'NAQUA', type: 'فیله بدون پوست', country: 'عربستان', store: 'Spinneys (عربستان)', product: 'Naqua Red Sea Barramundi Skinless Fillet 400g', g: 400, cur: null, usd: 25.17, status: 'تأییدنشده', link: 'https://www.spinneys.com/en-sa/catalogue/naqua-red-sea-barramundi-skinless-fillet-400g_73364' },
  { id: 36, brand: 'The Better Fish (Australis)', type: 'فیله طعم‌دار / ماریناد', country: 'ویتنام', store: 'Spinneys (امارات)', product: 'The Better Fish Barramundi Lemon Herb Butter Skin-on Fillets 340g', g: 340, cur: null, usd: 29.43, status: 'تأییدنشده', link: 'https://www.spinneys.com/en-ae/catalogue/the-better-fish-barramundi-lemon-simply-skin-on-fillets-lemon-herb-butter-340g_70134' },
  { id: 37, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله ساده / منجمد', country: 'استرالیا', store: 'La Mer (کانادا)', product: 'Australian Barramundi Fillet 200g (Deep Sea Aquaculture)', g: 200, cur: null, usd: 55.91, status: 'تأییدنشده', link: 'https://www.lamer.ca/en/products/barramundi-200-gr' },
  { id: 38, brand: 'Tops (برند فروشگاه)', type: 'فیله ساده / منجمد', country: 'تایلند', store: 'Tops (تایلند)', product: 'Tops Frozen Boneless Sliced Seabass (ปลากะพงขาว) 250g', g: 250, cur: null, usd: 21.37, status: 'تأییدنشده', link: 'https://www.tops.co.th/th/tops-frozen-boneless-sliced-seabass-250g-8853474065653' },
  { id: 39, brand: 'Qfresh (Thai Union)', type: 'فیله ساده / منجمد', country: 'تایلند', store: 'Lazada LazMall (تایلند)', product: 'Qfresh Frozen Asian Seabass Fillet (ปลากะพงขาว) 200g', g: 200, cur: null, usd: 18.64, status: 'تأییدنشده', link: 'https://www.priceza.com/s/%E0%B8%A3%E0%B8%B2%E0%B8%84%E0%B8%B2/88%E0%B8%9F%E0%B8%B9%E0%B9%89%E0%B8%94%E0%B8%AA%E0%B9%8C%E0%B9%80%E0%B8%99%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B8%9B%E0%B8%A5%E0%B8%B2%E0%B8%81%E0%B8%B0%E0%B8%9E%E0%B8%87%E0%B8%82%E0%B8%B2%E0%B8%A7%E0%B9%81%E0%B8%8A%E0%B9%88%E0%B9%81%E0%B8%82%E0%B9%87%E0%B8%87-200%E0%B8%81%E0%B8%A3%E0%B8%B1%E0%B8%A1' },
  { id: 40, brand: 'بازار جهانی (برند نامشخص)', type: 'ماهی کامل', country: 'تایلند', store: "Lotus's (تایلند)", product: 'Whole Asian Seabass (ปลากะพงขาวเป็น) 800-1000g', g: 900, cur: null, usd: 6.24, status: 'تأییدنشده', link: 'https://www.lotuss.com/th/product/75743757' },
  { id: 41, brand: 'بازار جهانی (برند نامشخص)', type: 'ماهی کامل', country: 'تایلند', store: "Lotus's (تایلند)", product: 'Whole Marine Asian Seabass (ปลากะพงขาวทะเล) 4-6 kg/fish', g: 5000, cur: null, usd: 11.91, status: 'تأییدنشده', link: 'https://www.lotuss.com/th/product/52475366' },
  { id: 42, brand: 'Hai Sia', type: 'فیله ساده / منجمد', country: 'مالزی', store: 'FairPrice (سنگاپور)', product: 'Serve by Hai Sia Barramundi Fillet Frozen (120-150g per fillet)', g: 120, cur: null, usd: 35.64, status: 'تأییدشده', link: 'https://www.fairprice.com.sg/product/serve-by-hai-sia-barramundi-fillet-frozen-120-g-90198857' },
  { id: 43, brand: 'Hai Sia', type: 'فیله تازه', country: 'مالزی', store: 'FairPrice (سنگاپور)', product: 'Hai Sia Fresh Barramundi Fillet 240g', g: 240, cur: null, usd: 24.02, status: 'تأییدشده', link: 'https://www.fairprice.com.sg/product/hai-sia-fresh-barramundi-fillet-240g-13291997' },
  { id: 44, brand: "Aw's Market", type: 'فیله تازه', country: 'مالزی', store: 'FairPrice (سنگاپور)', product: "Aw's Market Fresh Asian Seabass Fillet Sliced 150g", g: 150, cur: null, usd: 32.41, status: 'تأییدشده', link: 'https://www.fairprice.com.sg/product/aw-s-market-fresh-asian-seabass-fillet-sliced-150-g-90157556' },
  { id: 45, brand: 'The Fish Farmer', type: 'فیله ساده / منجمد', country: 'سنگاپور', store: 'FairPrice (سنگاپور)', product: 'The Fish Farmer Barramundi Fillet - Local Seawater Farmed 320g', g: 320, cur: null, usd: 38.71, status: 'تأییدشده', link: 'https://www.fairprice.com.sg/product/the-fish-farmer-barramundi-fillet-local-seawater-farmed-320-g-90141898' },
  { id: 46, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله ساده / منجمد', country: 'مالزی', store: 'Old Mama Seafood Online (مالزی)', product: 'Local Barramundi Fillet / Isi Ikan Siakap (600-800g per pc, 30% glazing)', g: 700, cur: null, usd: 9.7, status: 'تأییدنشده', link: 'https://www.oldmamaseafoodonline.com/products/local-barramundi-fillet-%E6%97%A0%E9%AA%A8%E7%9F%B3%E7%94%B2%E9%B1%BC%E7%89%87-ikan-siakap-seafood' },
  { id: 47, brand: 'بازار جهانی (برند نامشخص)', type: 'ماهی کامل', country: 'مالزی', store: 'FreshFrozen2U (مالزی)', product: 'Siakap Whole Fish 500g+ (石甲鱼)', g: 500, cur: null, usd: 6.72, status: 'تأییدنشده', link: 'https://www.freshfrozen2u.com.my/product/siakap-whole-fish-500g/' },
  { id: 48, brand: 'Farmers Pick', type: 'فیله تازه', country: 'استرالیا', store: 'Farmers Pick (استرالیا)', product: 'Australian Barramundi Fillets 300g (chilled)', g: 300, cur: null, usd: 37.23, status: 'تأییدشده', link: 'https://farmerspick.com.au/products/australian-barramundi-fillets-300g' },
  { id: 49, brand: 'Lotte Mart (برند فروشگاه)', type: 'فیله تازه', country: 'ویتنام', store: 'Lotte Mart (ویتنام)', product: 'Cá chẽm phi lê (barramundi fillet) 500g', g: 500, cur: null, usd: 10.77, status: 'تأییدنشده', link: 'https://www.lottemart.vn/vi-pto/product/ca-chem-phile-2050300000000-p1822' },
  { id: 50, brand: 'Lotte Mart (برند فروشگاه)', type: 'فیله تازه', country: 'ویتنام', store: 'Lotte Mart (ویتنام)', product: 'Cá chẽm phi lê (barramundi fillet) 250g', g: 250, cur: null, usd: 11.54, status: 'تأییدنشده', link: 'https://www.lottemart.vn/vi-nsg/product/ca-chem-phile-2050300000000-p1822' },
  { id: 51, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله ساده / منجمد', country: 'ویتنام', store: 'New Fresh Mart (ویتنام)', product: 'Cá chẽm fillet frozen (barramundi) 500g', g: 500, cur: null, usd: 13.13, status: 'تأییدنشده', link: 'https://newfreshmart.com.vn/ca-chem-fillet' },
  { id: 52, brand: 'VAFCO (Viet Asia Foods)', type: 'فیله با پوست', country: 'ویتنام', store: 'VAFCO Shop (ویتنام)', product: 'Cá chẽm phi lê skin-on frozen (barramundi) 500g', g: 500, cur: null, usd: 8.69, status: 'تأییدنشده', link: 'https://shop.vietasiafoods.com/ca-chem-phi-le.html' },
  { id: 53, brand: 'Fresh Green Life (鮮綠生活)', type: 'فیله ساده / منجمد', country: 'تایوان', store: 'momo (تایوان)', product: 'Taiwan Barramundi (金目鱸) Fillet, 10 packs x 300-400g', g: 3500, cur: null, usd: 11.19, status: 'تأییدنشده', link: 'https://www.momoshop.com.tw/product/8150715' },
  { id: 54, brand: 'A.Mart (برند فروشگاه)', type: 'فیله ساده / منجمد', country: 'تایوان', store: 'A.Mart (تایوان)', product: 'Taiwan Barramundi (金目鱸) Clean Fillet 250-299g/pack', g: 275, cur: null, usd: 13.15, status: 'تأییدنشده', link: 'https://biggo.com.tw/s/%E9%87%91%E7%9B%AE%E9%B1%B8/?price=100-200' },
  { id: 55, brand: 'Seafood22', type: 'فیله ساده / منجمد', country: 'اندونزی', store: 'Seafood22 (اندونزی)', product: 'Ikan Kakap Putih (Barramundi) Frozen Fillet 500g, steak size', g: 500, cur: null, usd: 4.6, status: 'تأییدنشده', link: 'https://seafood22.com/seafood22/products/steak-kakap-putih-fillet-500-gr-barramundi' },
  { id: 56, brand: 'Sayurbox (برند فروشگاه)', type: 'فیله ساده / منجمد', country: 'اندونزی', store: 'Sayurbox (اندونزی)', product: 'Ikan Kakap Putih (Barramundi) Fillet 500g', g: 500, cur: null, usd: 8.83, status: 'تأییدنشده', link: 'https://www.tokopedia.com/sayurbox/ikan-kakap-putih-fillet-500-gram-1731699126462481556' },
  { id: 57, brand: 'NAQUA', type: 'فیله بدون پوست', country: 'عربستان', store: 'Danube (عربستان؛ از طریق HungerStation)', product: 'Naqua Red Sea Barramundi Skinless Fillet Slices 400g', g: 400, cur: null, usd: 21.33, status: 'تأییدنشده', link: 'https://hungerstation.com/sa-ar/supermarkets/regions/%D8%A7%D9%84%D9%85%D8%A8%D8%B1%D8%B2/%D8%A7%D9%84%D8%B1%D8%A7%D8%B4%D8%AF%D9%8A%D8%A9/branch/%D8%A7%D9%84%D8%AF%D8%A7%D9%86%D9%88%D8%A8-193836/product/%D9%86%D9%82%D9%88%D8%A9-%D8%A8%D8%A7%D8%B1%D8%A7%D9%85%D9%88%D9%86%D8%AF%D9%8A-%D8%A7%D9%84%D8%A8%D8%AD%D8%B1-%D8%A7%D9%84%D8%A3%D8%AD%D9%85%D8%B1-%D9%81%D9%8A%D9%84%D9%8A%D9%87-%D8%B4%D8%B1%D8%A7%D8%A6%D8%AD-%D8%A8%D8%AF%D9%88%D9%86-%D8%AC%D9%84%D8%AF-400%D8%AC%D8%B1%D8%A7%D9%85-60602095' },
  { id: 58, brand: 'NAQUA', type: 'پرشن فیله', country: 'عربستان', store: 'Nataj (عربستان)', product: 'Naqua Barramundi Fillet Slices 400g', g: 400, cur: null, usd: 18.84, status: 'تأییدنشده', link: 'https://nataj.com.sa/ar/%D8%A8%D8%A7%D8%B1%D8%A7%D9%85%D9%88%D9%86%D8%AF%D9%8A-%D9%81%D9%8A%D9%84%D9%8A%D9%87-%D8%B4%D8%B1%D8%A7%D8%A6%D8%AD-400%D8%AC%D9%85-%D9%86%D9%82%D9%88%D8%A9/p1404763541' },
  { id: 59, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله تازه', country: 'عربستان', store: 'Lulu Hypermarket (عربستان، ریاض)', product: 'Barramundi Fish Fillet (fresh counter, per kg)', g: 1000, cur: null, usd: 19.05, status: 'تأییدنشده', link: 'https://hungerstation.com/sa-ar/supermarkets/regions/%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6/%D8%A7%D9%84%D9%86%D9%87%D8%B6%D8%A9/branch/%D9%84%D9%88%D9%84%D9%88-%D9%87%D8%A7%D9%8A%D8%A8%D8%B1-%D9%85%D8%A7%D8%B1%D9%83%D8%AA-98088/product/%D9%81%D9%8A%D9%84%D9%8A%D9%87-%D8%B3%D9%85%D9%83-%D8%A8%D8%A7%D8%B1%D8%A7%D9%85%D9%88%D9%86%D8%AF%D9%8A-875875_KG' },
  { id: 60, brand: 'Carrefour (برند فروشگاه)', type: 'فیله تازه', country: 'قطر', store: 'Carrefour قطر', product: 'Qatari Paramonde (Barramundi) Fish Fillet, per kg (QAR 39.88/500g)', g: 500, cur: null, usd: 21.91, status: 'تأییدنشده', link: 'https://www.carrefourqatar.com/mafqat/en/fish/qatari-paramonde-fillet/p/324336' },
  { id: 61, brand: 'بازار جهانی (برند نامشخص)', type: 'ماهی پاک‌شده', country: 'قطر', store: 'Lulu Hypermarket (قطر)', product: 'Fresh Barramundi Fish Whole Cleaned 1.5 kg (weighed before cleaning)', g: 1500, cur: null, usd: 8.2, status: 'تأییدنشده', link: 'https://gcc.luluhypermarket.com/ar-qa/fresh-baramundi-fish-whole-cleaned-1-5-kg/p/874144-ywc' },
  { id: 62, brand: 'The Fish Farmer', type: 'فیله طعم‌دار / ماریناد', country: 'سنگاپور', store: 'Kibsons (امارات)', product: 'The Fish Farmer Barramundi Fillets Teochew style 450g', g: 450, cur: null, usd: 38.42, status: 'تأییدنشده', link: 'https://www.kibsons.com/index.html/product/seafood/fish/the-fish-farmer-barramundi-fillets-WHFEOSGTF450SF' },
  { id: 63, brand: 'بازار جهانی (برند نامشخص)', type: 'ماهی کامل', country: 'عربستان', store: 'UAE Fish Market (امارات)', product: 'Barramundi Seabass (Saudi Seabass) whole, per kg', g: 1000, cur: null, usd: 10.62, status: 'تأییدنشده', link: 'https://uaefishmarket.com/en/product/3143' },
  { id: 64, brand: 'بازار جهانی (برند نامشخص)', type: 'فیله تازه', country: 'عربستان', store: 'UAE Fish Market (امارات)', product: 'Barramundi Seabass (Saudi Seabass) cut as fillet, per kg', g: 1000, cur: null, usd: 12.25, status: 'تأییدنشده', link: 'https://uaefishmarket.com/en/product/3143' },
];

export const INITIAL_PRICES: PriceRow[] = RAW_PRICES.map((r) => ({
  ...r,
  market: inferMarket(r.store),
}));

export const INITIAL_COMPETITORS: Competitor[] = [
  { id: 1, name: 'Barramundi Group (Cone Bay)', country: 'سنگاپور، استرالیا، برونئی', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_1.png' },
  { id: 2, name: 'Humpty Doo Barramundi', country: 'استرالیا', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_2.png' },
  { id: 3, name: 'MainStream Aquaculture', country: 'استرالیا', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_3.svg' },
  { id: 4, name: 'Robarra', country: 'استرالیا', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_4.png' },
  { id: 5, name: 'Australis Aquaculture (The Better Fish)', country: 'ویتنام / آمریکا', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_5.png' },
  { id: 6, name: 'Tabuk Fisheries', country: 'عربستان', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_6.png' },
  { id: 7, name: 'NAQUA', country: 'عربستان', group: 'باراماندی', pri: 'اول', status: 'بررسی نشده', note: 'مرکز تکثیر در حال ساخت', logoUrl: '/src/assets/logos/comp_7.jpg' },
  { id: 8, name: 'Cooke Hellas', country: 'یونان', group: 'پرورش‌دهنده‌ی مدیترانه', pri: 'دوم', status: 'بررسی نشده', note: 'ادغام Nireus، Selonda و Andromeda؛ ارتباط با Avramar نیاز به راستی‌آزمایی دارد', logoUrl: '/src/assets/logos/comp_8.png' },
  {
    id: 9,
    name: 'Cromaris',
    country: 'کرواسی',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'تکمیل‌شده',
    officialWebsite: 'https://cromaris.com/en/',
    logoUrl: '/src/assets/logos/comp_9.svg',
    lastUpdated: 'دسامبر ۲۰۲۶',
    note: 'زیرمجموعه ۱۰۰٪ گروه Adris در کرواسی با تنها شرکت تابعه خارجی Cromaris Italia S.r.l.؛ هفتمین تولیدکننده بزرگ سی‌باس و سی‌بریم مدیترانه‌ای جهان (۱۴٬۸۸۰ تن WFE و ۱۱۷.۷ میلیون یورو درآمد در ۲۰۲۵، ۸۵٪ صادرات به ۱۶ کشور).',
    marketProducts: [
      {
        id: 1901,
        brand: 'Cromaris',
        type: 'Ready to cook',
        country: 'کرواسی',
        store: 'Konzum (Croatia)',
        market: 'اروپا',
        product: 'ORADA SVJ OČIŠ MAP 720g (12.49 EUR)',
        g: 720,
        cur: 'EUR',
        usd: 18.74,
        status: 'تأییدشده',
        link: 'https://www.konzum.hr/cjenici',
      },
      {
        id: 1902,
        brand: 'Cromaris',
        type: 'Ready to cook',
        country: 'کرواسی',
        store: 'Konzum (Croatia)',
        market: 'اروپا',
        product: 'BRANCIN SVJ OČIŠ MAP 720 g (12.49 EUR)',
        g: 720,
        cur: 'EUR',
        usd: 18.74,
        status: 'تأییدشده',
        link: 'https://www.konzum.hr/cjenici',
      },
      {
        id: 1903,
        brand: 'Cromaris',
        type: 'Organic',
        country: 'کرواسی',
        store: 'Konzum (Croatia)',
        market: 'اروپا',
        product: 'BRANCIN BIO OČIŠĆENI MAP 720 g (11.99 EUR)',
        g: 720,
        cur: 'EUR',
        usd: 17.98,
        status: 'تأییدشده',
        link: 'https://www.konzum.hr/cjenici',
      },
      {
        id: 1904,
        brand: 'Cromaris',
        type: 'Ready to cook',
        country: 'کرواسی',
        store: 'Konzum (Croatia)',
        market: 'اروپا',
        product: 'Cromaris svježi fileti brancina 230g SKIN (6.99 EUR)',
        g: 230,
        cur: 'EUR',
        usd: 32.82,
        status: 'تأییدشده',
        link: 'https://www.konzum.hr/web/t/kategorije/riba-i-plodovi-mora/svjeza-riba/brancin-fileti-230-g-cromaris',
      },
      {
        id: 1905,
        brand: 'Cromaris',
        type: 'Ready to cook',
        country: 'کرواسی',
        store: 'Konzum (Croatia)',
        market: 'اروپا',
        product: 'Cromaris svježi fileti orade 230g SKIN (6.99 EUR)',
        g: 230,
        cur: 'EUR',
        usd: 32.82,
        status: 'تأییدشده',
        link: 'https://www.konzum.hr/web/t/kategorije/riba-i-plodovi-mora/svjeza-riba/orada-fileti-230-g-cromaris',
      },
      {
        id: 1906,
        brand: 'Cromaris',
        type: 'Ready to cook',
        country: 'ایتالیا',
        store: 'Esselunga a Casa (Italy)',
        market: 'اروپا',
        product: 'Cromaris Filetti di Spigola Freschi MAP 200g (6.49 EUR)',
        g: 200,
        cur: 'EUR',
        usd: 35.05,
        status: 'تأییدشده',
        link: 'https://www.esselungaacasa.it/ecommerce/nav/supermercato/freschi/pescheria/pesce-fresco-confezionato/filetto-di-spigola-cromaris.html',
      },
      {
        id: 1907,
        brand: 'Cromaris',
        type: 'Ready to cook',
        country: 'ایتالیا',
        store: 'Esselunga a Casa (Italy)',
        market: 'اروپا',
        product: 'Cromaris Filetti di Orata Freschi MAP 200g (6.29 EUR)',
        g: 200,
        cur: 'EUR',
        usd: 33.97,
        status: 'تأییدشده',
        link: 'https://www.esselungaacasa.it/ecommerce/nav/supermercato/freschi/pescheria/pesce-fresco-confezionato/filetto-di-orata-cromaris.html',
      },
    ],
    research: {
      brandProfile: {
        totalSkus: 14,
        skuCountLabel: '۱۴ محصول رسمی فعال و ۷ مشخصه B2B',
        skuCountNote: 'سبد کامل MAP تازه و BIO، اسکین‌پک خلأ (SKIN)، ۳ فیله دودی گرم (Deli Smoked) و لاین HoReCa Grand Selection.',
        species: [
          'European Sea Bass (Dicentrarchus labrax)',
          'Gilthead Seabream (Sparus aurata)',
          'Meagre / Hama (Argyrosomus regius)',
          'Common Dentex / Zubatac (Dentex dentex)',
          'Greater Amberjack (Seriola dumerili — نیازمند تایید ۲۰۲۵)',
        ],
        productCuts: [
          { cutType: 'Whole & Gutted Bulk (EPS 3/6/10 kg)', details: '۱۶۰ تا ۱۵۰۰+ گرم در جعبه‌های یونولیتی و دوکفه' },
          { cutType: 'MAP Cleaned & Fillets', details: 'بسته‌های ۷۲۰g ثابت، ۹۰۰–۱۱۰۰g متغیر و سینی فیله' },
          { cutType: 'Vacuum SKIN Fillets (110–260g)', details: 'سی‌باس (۱۱۰–۱۷۰g)، سی‌بریم ۲ عددی (۱۶۰–۲۶۰g)، میگر (۱۳۰–۲۰۰g)' },
          { cutType: 'Deli Smoked Fillets (100g & 150g)', details: 'دودی گرم با چوب راش و سبزیجات بدون نگهدارنده' },
        ],
        onlineStores: [
          'Konzum (Croatia — Cjenici / Webshop)',
          'Metro Cash & Carry (Croatia)',
          'Škrtica.hr (Price Monitor HR)',
          'Retail & HoReCa Chains in Italy (via Cromaris Italia S.r.l.)',
          'Central European Supermarkets (SPAR / INTERSPAR — AT / SI / DE)',
        ],
        hasOwnOnlineStore: false,
        ownStoreNote: 'فاقد فروشگاه آنلاین B2C با درگاه خرید مستقیم؛ فروش مصرفی از طریق زنجیره‌های خرده‌فروشی کرواسی و ایتالیا.',
      },
      visualIdentity: {
        website: 'https://cromaris.com/en/',
        socialMedia: 'Instagram (@cromaris_hrvatska) · Facebook · LinkedIn · YouTube',
        logoMark: 'C-Fish Emblem + CROMARIS',
        logoUrl: '/src/assets/logos/comp_9.svg',
        brandColors: 'سرمه‌ای لوگو (#0A1054)، آبی شب آدریاتیک (#001642)، آبی برند (#0E2D6D)، آبی تاکیدی (#194CB5) و آبی شفاف (#62B8FF)',
        swatches: [
          { hex: '#0A1054', name: 'سرمه‌ای لوگوی کروماریس' },
          { hex: '#001642', name: 'آبی شب آدریاتیک' },
          { hex: '#0E2D6D', name: 'آبی عمیق برند' },
          { hex: '#194CB5', name: 'آبی تاکیدی رابط کاربری' },
          { hex: '#62B8FF', name: 'آبی آسمانی شفاف' },
          { hex: '#BAC0CD', name: 'خاکستری صدفی' },
        ],
        logoNotes: 'نماد تلفیق حرف C و ماهی به رنگ سرمه‌ای آدریاتیک، همسو با طراحی‌های برنده جایزه Pentawards و The Dieline.',
      },
      packaging: {
        format: 'MAP 80% rPET · Wrinkle-Free Vacuum SKIN · Deli Smoked Window Carton · EPS 3/6/10 kg',
        designNotes: 'برچسب‌های شفاف جدید سپتامبر ۲۰۲۶، کد QR تور مجازی مزرعه و پنجره نمایش بافت ماهی.',
        weightRange: '100g – 1100g در خرده‌فروشی و جعبه‌های عمده ۳/۶/۱۰ کیلوگرمی',
      },
      packagingTech: {
        technology: 'MAP (80% rPET) · Vacuum SKIN · Double-Bottom EPS · SAP LOT Traceability',
        shelfLife: '۱۰ روز ماندگاری تاییدشده در خطوط تازه و MAP (۰ تا +۲ درجه سانتی‌گراد)',
        chilledShelfLife: '۱۰ روز (تازه و MAP)',
        storageCondition: '0°C to +2°C',
        trayMaterial: 'سینی PET با حداقل ۸۰٪ مواد بازیافتی + مقوای تفکیک‌پذیر',
        traceability: 'ردیابی کامل بچ از طریق SAP LOT و کد QR روی اسلیو SKIN',
        notes: 'هدف ESRS E5 کاهش ۵۰٪ PET و مقوا تا ۲۰۲۷ و تست سبدهای بازگشت‌پذیر همسو با PPWR.',
      },
      newProducts: [
        {
          id: 'cromaris-new-labels-2026',
          name: 'New Cromaris Informational Labels (2026)',
          category: 'Packaging & Labeling Innovation',
          launchDate: '2026-09-18',
          notes: 'برچسب‌های اطلاع‌رسان جدید با داده‌های تغذیه، منشأ آدریاتیک و راهنمای بازیافت.',
          isAddedInLatestCycle: true,
        },
        {
          id: 'cromaris-grand-selection-2025',
          name: 'Cromaris Grand Selection (HoReCa)',
          category: 'Foodservice / HoReCa',
          launchDate: '2025–2026',
          notes: 'لاین رستورانی سی‌باس و سی‌بریم درشت‌سایز (۸۰۰–۱۵۰۰+ گرم).',
          isAddedInLatestCycle: true,
        },
      ],
      marketPosition: {
        annualVolume: '۱۴٬۸۸۰ تن WFE در ۲۰۲۵ (درآمد ۱۱۷.۷ میلیون یورو · ۵۶۹ پرسنل)',
        marketShare: 'هفتمین تولیدکننده بزرگ سی‌باس و سی‌بریم مدیترانه‌ای در جهان',
        farmingOrigins: '۷ مزرعه دریایی در آدریاتیک کرواسی + هچری نین + کارخانه Gaženica زادار',
        targetMarkets: '۸۵٪ صادراتی به ۱۶ کشور (ایتالیا، آلمان، اتریش، فرانسه، سوئیس و...)',
        channels: ['Supermarket Retail', 'HoReCa (Grand Selection)', 'Fishmongers', 'Cromaris Italia S.r.l.'],
        salesRatio: CROMARIS_SALES_RATIO,
        exportDomesticRatio: CROMARIS_EXPORT_DOMESTIC_RATIO,
        certifications: ['ASC', 'GLOBALG.A.P.', 'GRASP', 'IFS Food V8', 'EU Organic', 'Bio-Siegel', 'Antibiotic-Free', 'Halal', 'Kosher', 'ISO 9001/14001'],
        swot: {
          strengths: ['یکپارچگی عمودی از هچری تا فرآوری Gaženica و شعبه مستقیم ایتالیا', 'پورتفولیوی کامل گواهی‌ها و جوایز بسته‌بندی SKIN/MAP'],
          weaknesses: ['وابستگی عمده‌فروشی به جعبه‌های EPS در آستانه PPWR', 'نبود سابقه قیمت‌گذاری آنلاین مستقیم با مصرف‌کننده (فاقد D2C)'],
          opportunities: ['توسعه Grand Selection در HoReCa و گسترش سبد دودی و SKIN'],
          threats: ['رقابت قیمتی یونان و ترکیه و هزینه‌های جایگزینی EPS'],
        },
      },
    },
  },
  { id: 10, name: 'Kılıç Deniz', country: 'ترکیه', group: 'پرورش‌دهنده‌ی مدیترانه', pri: 'دوم', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_10.svg' },
  { id: 11, name: 'Gümüşdoğa', country: 'ترکیه', group: 'پرورش‌دهنده‌ی مدیترانه', pri: 'دوم', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_11.png' },
  {
    id: 12,
    name: 'Mowi',
    country: 'نروژ',
    group: 'سالمون / بزرگ‌ترین‌های جهان',
    pri: 'سوم',
    status: 'تکمیل‌شده',
    logoUrl: '/src/assets/logos/comp_12.svg',
    lastUpdated: 'دسامبر ۲۰۲۶',
    note: 'بزرگ‌ترین تولیدکننده سالمون آتلانتیک جهان (تغییر برند از Marine Harvest به MOWI در ۲۰۱۹)؛ زنجیره یکپارچه از ژنتیک و خوراک تا خرده‌فروشی در بیش از ۲۵ کشور.',
    marketProducts: [
      {
        id: 1001,
        brand: 'MOWI',
        type: 'فیله تازه',
        country: 'اسکاتلند / نروژ',
        store: 'Tesco (بریتانیا)',
        market: 'اروپا',
        product: 'MOWI 2 Scottish Salmon Fillets 230g (£6.75)',
        g: 230,
        cur: 'GBP',
        usd: 37.27,
        status: 'تأییدشده',
        link: 'https://www.tesco.com/groceries/en-GB/products/306818393',
      },
      {
        id: 1002,
        brand: 'MOWI',
        type: 'فیله تازه',
        country: 'اسکاتلند / نروژ',
        store: "Sainsbury's (بریتانیا)",
        market: 'اروپا',
        product: "MOWI 2 Scottish Salmon Fillets 230g (£6.95 · Nectar £4.50)",
        g: 230,
        cur: 'GBP',
        usd: 38.37,
        status: 'تأییدشده',
        link: 'https://www.sainsburys.co.uk/gol-ui/product/mowi-scottish-salmon-fillets-x2-230g',
      },
      {
        id: 1003,
        brand: 'MOWI',
        type: 'فیله طعم‌دار / ماریناد',
        country: 'اسکاتلند / نروژ',
        store: 'Ocado (بریتانیا)',
        market: 'اروپا',
        product: 'MOWI Salmon Infusions Garlic & Herb 220g (£5.75)',
        g: 220,
        cur: 'GBP',
        usd: 33.19,
        status: 'تأییدشده',
        link: 'https://www.ocado.com/search?entry=MOWI%20Infusions',
      },
      {
        id: 1004,
        brand: 'MOWI',
        type: 'فیله طعم‌دار / ماریناد',
        country: 'اسکاتلند / نروژ',
        store: "Sainsbury's (بریتانیا)",
        market: 'اروپا',
        product: 'MOWI Salmon Infusions Ginger, Chilli & Lime 220g (£5.95)',
        g: 220,
        cur: 'GBP',
        usd: 34.35,
        status: 'تأییدشده',
        link: 'https://www.sainsburys.co.uk/gol-ui/SearchResults/mowi%20infusions',
      },
      {
        id: 1005,
        brand: 'MOWI',
        type: 'سالمون دودی',
        country: 'اسکاتلند / نروژ',
        store: 'Tesco (بریتانیا)',
        market: 'اروپا',
        product: 'MOWI Smoked Scottish Salmon Slices 100g (£5.50)',
        g: 100,
        cur: 'GBP',
        usd: 69.85,
        status: 'تأییدشده',
        link: 'https://www.tesco.com/groceries/en-GB/search?query=MOWI%20Smoked%20Salmon',
      },
      {
        id: 1006,
        brand: 'MOWI',
        type: 'سالمون دودی ارگانیک',
        country: 'اسکاتلند / نروژ',
        store: 'Waitrose / Ocado (بریتانیا)',
        market: 'اروپا',
        product: 'MOWI Organic Smoked Salmon Slices 100g (£8.25)',
        g: 100,
        cur: 'GBP',
        usd: 104.78,
        status: 'تأییدشده',
        link: 'https://www.trolley.co.uk/brand/mowi/',
      },
    ],
    research: {
      brandProfile: {
        totalSkus: 82,
        skuCountLabel: '۸۲ محصول رسمی فعال (۷ بریتانیا + ۱۹ آمریکا + ۲۹ فرانسه + ۲۷ آلمان) + لاین‌های B2B',
        skuCountNote:
          '۷ SKU فعال در بریتانیا (mowisalmon.co.uk)، ۱۹ SKU در آمریکا (mowisalmon.us)، ۲۹ SKU در فرانسه (mowi-saumon.fr) و ۲۷ SKU در آلمان (mowi-lachs.de)، به‌علاوه ۶ محصول شاخص خرده‌فروشی و مشخصات عمده B2B.',
        species: [
          'سالمون آتلانتیک (Salmo salar · ۸۰ محصول رسمی فعال)',
          'سالمون وحشی ساکای (Oncorhynchus nerka · صرفاً خرده‌فروشی Target آمریکا)',
        ],
        productCuts: [
          { cutType: 'فیله با پوست و بدون پوست', details: 'تک‌نفره، خانوادگی و نیم‌ماهی' },
          { cutType: 'برش افقی و پرشن وسط فیله', details: 'فیله بدون استخوان' },
          { cutType: 'استیکی', details: 'تازه و منجمد' },
          { cutType: 'مرینیت‌شده و طعم‌دار', details: 'آماده طبخ' },
          { cutType: 'اسلایس دودی سرد و گرم', details: 'ورقه‌ای و آهسته‌پخت' },
          { cutType: 'برگر، سوخاری و آماده مصرف', details: 'پوکه‌بول، سوشی، رپ و اونیگیری' },
        ],
        onlineStores: [
          'Tesco (بریتانیا)',
          "Sainsbury's (بریتانیا)",
          'Ocado (بریتانیا)',
          'Asda (بریتانیا)',
          'Waitrose (بریتانیا)',
          'Amazon Fresh UK',
          'Carrefour (فرانسه و ایتالیا)',
          'Esselunga a Casa (ایتالیا)',
          'Cortilia (ایتالیا)',
          'Knuspr (آلمان)',
          'Target (آمریکا)',
          'Instacart / Yummy.com (آمریکا)',
        ],
        hasOwnOnlineStore: false,
        ownStoreNote:
          'فاقد فروشگاه آنلاین مستقیم با تسویه‌حساب (D2C)؛ وب‌سایت‌های مصرف‌کننده (mowisalmon.co.uk / .us / .it / .fr / .de) فروش را به خرده‌فروشان هدایت می‌کنند.',
      },
      visualIdentity: {
        website: 'https://mowi.com',
        logoMark: 'MOWI',
        logoUrl: '/src/assets/logos/comp_12.svg',
        socialMedia:
          'Instagram (@mowisalmon) · LinkedIn (Mowi) · Facebook و پورتال‌های رسمی مصرف‌کننده در بریتانیا، آمریکا، فرانسه، آلمان، ایتالیا و لهستان (mowisalmon.com / .co.uk / .us / mowi-saumon.fr / mowi-lachs.de / salmonemowi.it / mowisalmon.pl)',
        socialLinks: [
          { platform: 'website', label: 'وب‌سایت جهانی Mowi', url: 'https://mowi.com' },
          { platform: 'website', label: 'پورتال جهانی برند مصرفی (Global)', url: 'https://mowisalmon.com' },
          { platform: 'website', label: 'پورتال مصرف‌کننده بریتانیا (UK)', url: 'https://mowisalmon.co.uk' },
          { platform: 'website', label: 'پورتال مصرف‌کننده آمریکا (US)', url: 'https://mowisalmon.us' },
          { platform: 'website', label: 'پورتال مصرف‌کننده فرانسه (FR)', url: 'https://mowi-saumon.fr' },
          { platform: 'website', label: 'پورتال مصرف‌کننده آلمان (DE)', url: 'https://mowi-lachs.de' },
          { platform: 'website', label: 'پورتال مصرف‌کننده ایتالیا (IT)', url: 'https://salmonemowi.it' },
          { platform: 'website', label: 'پورتال مصرف‌کننده لهستان (PL)', url: 'https://mowisalmon.pl' },
          {
            platform: 'instagram',
            label: 'Instagram (@mowisalmon)',
            url: 'https://www.instagram.com/mowisalmon/',
          },
          {
            platform: 'linkedin',
            label: 'LinkedIn (Mowi)',
            url: 'https://www.linkedin.com/company/mowi/',
          },
        ],
        brandColors:
          'مشکی اصلی (#000000)، ذغالی (#2C2A29)، سفید شفاف (#FFFFFF)، مرجانی سالمون (#FF6F4A) و آبی اقیانوسی (#0B4F6C)',
        swatches: [
          { hex: '#000000', name: 'مشکی اصلی' },
          { hex: '#2C2A29', name: 'ذغالی برند' },
          { hex: '#FFFFFF', name: 'سفید شفاف' },
          { hex: '#FF6F4A', name: 'نارنجی سالمون' },
          { hex: '#0B4F6C', name: 'آبی اقیانوسی' },
        ],
        logoNotes:
          'تایپوگرافی مدرن و خوانا با فونت sans-serif اختصاصی و نماد ظریف امگا (Ω) درون حرف O برای برجسته‌سازی ارزش تغذیه‌ای امگا ۳ و القای شفافیت، مدرنیته و اصالت اسکاندیناوی.',
        identityChanges: [
          {
            period: '۲۰۲۴–۲۰۲۵',
            title: 'رویکرد احساس‌محور و پیوند دیجیتال',
            details:
              'نوسازی پیام برند با محوریت لذت آشپزی در خانه (Emotion-led) و افزودن کد QR دیجیتال روی بسته متصل به ویدئوهای آشپزی (Mowi Salmon TV) و سامانه ردیابی مزرعه.',
            sourceUrl: 'https://mowisalmon.com',
          },
          {
            period: '۲۰۲۴',
            title: 'بازطراحی بسته‌بندی زیرمجموعه آمریکا در نمایشگاه SENA',
            details:
              'معرفی طراحی یکپارچه بسته‌بندی در آمریکای شمالی برای برندهای MOWI، Ducktrap و Marine Harvest by Mowi در نمایشگاه غذاهای دریایی بوستون.',
            sourceUrl: 'https://www.seafoodsource.com/news/foodservice-retail/mowi-s-us-subsidiary-unveils-new-packaging-at-sena',
          },
          {
            period: '۲۰۲۰–۲۰۲۲',
            title: 'یکپارچه‌سازی پالت جهانی بسته‌بندی',
            details:
              'استانداردسازی پس‌زمینه مشکی/ذغالی و رنگ مرجانی سالمون در اسکین‌پک‌های اروپا، آمریکا و ایتالیا و ادغام تدریجی برندهای فرعی قدیمی زیر چتر MOWI.',
            sourceUrl: 'https://mowi.com/sustainability/',
          },
          {
            period: '۲۰۱۸–۲۰۱۹',
            title: 'تغییر برند جهانی از Marine Harvest به MOWI',
            details:
              'کنار گذاشتن هویت آبی/نارنجی سازمانی Marine Harvest و احیای نام تاریخی Mowi (تأسیس ۱۹۶۴) با تایپوگرافی مینیمال مشکی/سفید و نماد امگا (Ω) درون حرف O برای گذار از تأمین‌کننده B2B به برند مصرفی B2C.',
            sourceUrl: 'https://mowi.com/about-us/our-history/',
          },
        ],
      },
      packaging: {
        format:
          '۵ فرمت اصلی: اسکین‌پک خلأ (VSP)، وکیوم پاکتی و کارتی (دودی)، سیل وکیوم ترموفرم (آمریکا)، سینی MAP (آماده طبخ/پوکه‌بول) و پاکت منجمد IQF',
        weightRange: '50g – 850g (30oz) در خرده‌فروشی (DE: 50g–400g | FR: 90g–708g | UK: 100g–240g | US: 170g–850g)',
        designNotes:
          'مینیمالیسم اسکاندیناوی با پس‌زمینه تیره یا سفید، عکاسی غذامحور، پنجره شفاف نمایش بافت ماهی، نشان‌های گواهی پایداری (ASC / BAP / Organic) و کد QR اختصاصی GS1 Digital Link روی اسلیو.',
        packagingTypes: [
          {
            name: 'اسکین‌پک خلأ (VSP / Darfresh Skin-Pack)',
            weightRange: '220g–240g (UK)',
            imageUrl: '/src/assets/images/mowi_vsp_packaging_1796227111027.jpg',
            description:
              'فیلم شفاف با چسبندگی کامل روی سطح ماهی و سینی کف بدون هوا، جلوگیری از نشت آب‌گوشت (Drip loss) و نمایش سه‌بعدی برش، همراه با اسلیو مقوایی قابل جداسازی.',
          },
          {
            name: 'وکیوم پاکتی و کارتی (Vacuum Pouch & Foil Card)',
            weightRange: '100g–400g',
            imageUrl: '/src/assets/images/mowi_vacuum_pouch_1796230137579.jpg',
            description:
              'فیله‌های اسلایس‌شده سالمون دودی سرد (Cold-Smoked) روی مقوای/سینی نازک Easy-Lift داخل پاکت پلیمری تحت خلأ کامل و درون اسلیو مقوایی.',
          },
          {
            name: 'سیل وکیوم ترموفرم (Thermoformed Vacuum Seal)',
            weightRange: '170g (6oz) – 850g (30oz)',
            imageUrl: '/src/assets/images/mowi_thermoform_seal_1796230137367.jpg',
            description:
              'سینی سخت/نیمه‌سخت فرم‌دهی‌شده با فیلم پرس خلأ، مخصوص بسته‌های تک‌نفره، دوتایی و خانوادگی آمریکا (Single Serve, 2-Pack, 4-Pack, Plank).',
          },
          {
            name: 'سینی اتمسفر اصلاح‌شده (MAP Protective Tray)',
            weightRange: '199g–367g',
            imageUrl: '/src/assets/images/mowi_map_tray_1796227112227.jpg',
            description:
              'سینی عمیق با لبه سیل‌شده و بالشتک گاز محافظ برای لاین‌های سس‌دار و آماده طبخ (Bistro Bakes)، پوکه‌بول، سوشی و ساندویچ برای حفظ ظاهر بدون لهیدگی.',
          },
          {
            name: 'بسته‌بندی منجمد IQF و کارتن عمده (IQF Frozen Pouch / Carton)',
            weightRange: '340g–1kg+',
            imageUrl: '/src/assets/images/mowi_iqf_frozen_1796230138274.jpg',
            description:
              'انجماد سریع تک‌تکه با پوشش محافظ ضدسوختگی انجماد برای بسته‌های فریزری خرده‌فروشی و لاین HoReCa / Foodservice.',
          },
        ],
        labelSpecs: [
          'روی بسته: لوگوی MOWI (با نماد Ω درون حرف O)، عنوان زیرلاین (Chef’s Cut / Infusions / Bistro / Smoked)، منشأ جغرافیایی (Product of Scotland / Norway) و وزن خالص (e)',
          'نشان‌های پایداری روی بسته: گواهی‌های ASC، BAP و EU Organic (در لاین ارگانیک) همراه با پنجره شفاف نمایش گوشت و برش ماهی',
          'اطلاعات تغذیه‌ای روی بسته: برچسب چراغ‌راهنمایی بریتانیا (چربی، اشباع، قند و نمک) و شاخص پروتئین / امگا ۳',
          'پشت بسته / اسلیو: کد QR استاندارد GS1 Digital Link (نمایش شماره مزرعه، تاریخ برداشت، دمای آب و اطلاعات خوراک)',
          'جدول کامل ارزش غذایی (پروتئین و امگا ۳ EPA/DHA)، فهرست مواد تشکیل‌دهنده و هشدار حساسیت‌زا (Fish / Allergens)',
          'دستور پخت مرحله‌به‌مرحله (فر، ایرفرایر و ماهیتابه)، شرایط نگهداری (Keep refrigerated 0°C to +4°C)، تاریخ Use By و قابلیت انجماد خانگی',
          'کد بچ تولیدی و نشانه‌های تفکیک بازیافت اجزا (سینی پلاستیکی قابل بازیافت + اسلیو مقوایی FSC)',
        ],
        gallery: [
          {
            id: 'mowi-pkg-1',
            title: 'سینی وکیوم اسکین‌پک (VSP)',
            caption: 'سینی مشکی با فیلم چسبان شفاف و اسلیو مقوایی مینیمال',
            imageUrl: '/src/assets/images/mowi_vsp_packaging_1796227111027.jpg',
          },
          {
            id: 'mowi-pkg-2',
            title: 'سینی MAP قابل بازیافت با QR ردیابی',
            caption: 'اسلیو کاغذی سفید و ذغالی همراه با برچسب ردیابی مزرعه',
            imageUrl: '/src/assets/images/mowi_map_tray_1796227112227.jpg',
          },
        ],
      },
      packagingTech: {
        technology: 'VSP (Darfresh) · MAP (CO₂/N₂) · Thermoform Vacuum · Vacuum Pouch · IQF · GS1 QR',
        shelfLife: 'در سطح SKUهای مصرفی UK/US عدد دقیق روزهای ماندگاری روی وب‌سایت درج نشده؛ محصولات تازه دودی/بسته‌بندی‌شده ۸ تا ۲۱ روز و محصولات منجمد (TK/IQF) تا ۱۸ ماه ماندگاری دارند.',
        chilledShelfLife: '۸ تا ۱۲ روز (تازه) · ۱۴ تا ۲۱ روز (دودی)',
        frozenShelfLife: '۱۸ ماه (IQF / TK)',
        storageCondition: 'Chilled (0°C to +4°C) / Frozen (-18°C · Thaw & Cook per SKU)',
        trayMaterial: 'تک‌پلیمری Mono-PE / Mono-PP / PET با لایه میکرو EVOH + مقوای FSC (هدف‌گذاری بازیافت ۲۰۲۳–۲۰۳۰)',
        traceability: 'QR کد (GS1 Digital Link)',
        notes:
          'اجرای خطوط تمام‌اتوماتیک اسکین‌پک و سیل اتمسفر اصلاح‌شده (از جمله در کارخانه Rosyth بریتانیا)، سبک‌سازی فیلم‌ها (Lightweighting) و یکپارچه‌سازی ردیابی دیجیتال روی اسلیو.',
        technologies: [
          {
            name: 'اسکین‌پک خلأ (VSP / Darfresh)',
            description:
              'ایجاد خلأ کامل با فیلم حرارتی چسبان روی محصول برای حذف فضای مرده، جلوگیری از اکسیداسیون چربی‌های امگا ۳ و حذف نشت خونابه.',
          },
          {
            name: 'اتمسفر اصلاح‌شده (MAP) و تزریق گاز (Gas Flushing)',
            description:
              'جایگزینی هوا با مخلوط کنترل‌شده گازهای محافظ CO₂ و N₂ برای کند کردن رشد باکتری‌های هوازی در محصولات آماده طبخ (Bistro) و پوکه‌بول بدون له کردن بافت.',
          },
          {
            name: 'سیل وکیوم ترموفرم (Thermoformed Vacuum Seal)',
            description:
              'قالب‌گیری حرارتی سینی از رول زیرین و سیل تحت خلأ با فیلم فوقانی جهت پرشن‌های استاندارد و بسته‌های چندتایی بازار آمریکا.',
          },
          {
            name: 'وکیوم پاکتی سه‌طرف‌دوخت (Vacuum Pouch)',
            description:
              'مکش کامل اکسیژن داخل پاکت لمینیت‌شده برای سالمون دودی سرد و افزایش ماندگاری تا ۱۴–۲۱ روز در یخچال.',
          },
          {
            name: 'انجماد سریع انفرادی (IQF)',
            description:
              'انجماد تک‌تکه در دمای فوق‌پایین با گلیزینگ محافظ جهت حفظ ساختار سلولی گوشت تا ۱۸ ماه.',
          },
          {
            name: 'ساختار تک‌پلیمری قابل بازیافت (Mono-PE / Mono-PP / PET)',
            description:
              'استفاده از رزین‌های هم‌خانواده با لایه سدکننده‌ی EVOH زیر آستانه بازیافت، بدون لمینت‌های PVC غیرقابل تفکیک.',
          },
          {
            name: 'ردیابی دیجیتال GS1 Digital Link QR',
            description:
              'کد یکتای روی اسلیو برای اتصال مستقیم خریدار به شناسه مزرعه، تاریخ برداشت، دمای آب و جزئیات تغذیه.',
          },
        ],
        techChanges: [
          {
            period: '۲۰۲۳–۲۰۲۵',
            title: 'برنامه ONE Mowi Packaging Design',
            details:
              'حذف لایه‌های غیرضروری، کاهش ضخامت فیلم‌ها (Lightweighting) و جایگزینی لمینت‌های چندلایه غیرقابل بازیافت با ساختارهای تک‌پلیمری PE/PP و اسلیو کاغذی FSC.',
          },
          {
            period: '۲۰۲۵–۲۰۳۰',
            title: 'انطباق با قانون PPWR اتحادیه اروپا',
            details:
              'هدف‌گذاری رسمی گزارش سالانه ۲۰۲۵–۲۰۲۶ برای رسیدن تمام بسته‌بندی‌های پلاستیکی برند به گرید بازیافت A یا B (بیش از ۷۰٪ قابلیت بازیافت واقعی) و افزایش سهم پلاستیک بازیافتی تا ۲۰۳۰.',
          },
        ],
      },
      newProducts: [
        {
          id: 'mowi-np-uk-bistro-240g',
          name: 'MOWI Bistro Salmon Fillets with Lemon & Herb Butter (240g)',
          category: 'آماده طبخ در فر با سس کره و لیمو (MAP)',
          launchDate: '۲۰۲۵–۲۰۲۶',
          monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
          isAddedInLatestCycle: true,
          market: 'بریتانیا (Sainsbury’s & Asda)',
          notes:
            'عرضه در سینی محافظ اتمسفر اصلاح‌شده (MAP) همراه با دیسک کره لیمو و سبزیجات معطر برای پخت سریع در فر یا ایرفرایر.',
          imageUrl: '/src/assets/images/mowi_map_tray_1796227112227.jpg',
        },
        {
          id: 'mowi-np-us-korean-bbq-10oz',
          name: 'MOWI Korean BBQ Style Atlantic Salmon (10oz / 283g)',
          category: 'آماده طبخ طعم‌دار · منجمد (Thaw & Cook)',
          launchDate: '۲۰۲۵–۲۰۲۶',
          monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
          isAddedInLatestCycle: true,
          market: 'آمریکا (Target & پورتال آمریکا)',
          notes:
            'پرشن ۲۸۳ گرمی (۲ عددی) طعم‌دار با سس باربیکیو کره‌ای؛ مطابق برچسب رسمی به‌صورت منجمد عرضه شده و نیازمند یخ‌زدایی پیش از طبخ (Thaw & Cook) است.',
          imageUrl: '/src/assets/images/mowi_salmon_infusions_1796227111768.jpg',
        },
        {
          id: 'mowi-np-us-tuscan-herb-10oz',
          name: 'MOWI Tuscan Herb Atlantic Salmon (10oz / 283g)',
          category: 'آماده طبخ طعم‌دار · منجمد (Thaw & Cook)',
          launchDate: '۲۰۲۵–۲۰۲۶',
          monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
          isAddedInLatestCycle: true,
          market: 'آمریکا (Target & پورتال آمریکا)',
          notes:
            'پرشن ۲۸۳ گرمی (۲ عددی) با چاشنی سبزیجات مدیترانه‌ای توسکانی؛ منجمد و نیازمند یخ‌زدایی کامل در یخچال پیش از پخت.',
          imageUrl: '/src/assets/images/mowi_salmon_infusions_1796227111768.jpg',
        },
        {
          id: 'mowi-np-us-sweet-bourbon-plank-10oz',
          name: 'MOWI Bourbon Salmon On A Cedar Plank (10oz / 283g)',
          category: 'فیله روی تخته چوب سدر · منجمد (Thaw & Cook)',
          launchDate: '۲۰۲۵–۲۰۲۶',
          monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
          isAddedInLatestCycle: true,
          market: 'آمریکا (پورتال آمریکا)',
          notes:
            'ترکیب فیله طعم‌دار Sweet Bourbon روی تخته چوب سدر خیس‌خورده برای کباب‌پز و فر؛ مطابق برچسب رسمی منجمد و نیازمند یخ‌زدایی پیش از طبخ.',
          imageUrl: '/src/assets/images/mowi_vsp_packaging_1796227111027.jpg',
        },
        {
          id: 'mowi-np-us-scottish-4pack',
          name: 'MOWI Scottish Atlantic Salmon Skin-On Portions (4-Pack)',
          category: 'بسته خانوادگی ۴ عددی تازه با پوست (Fresh Never Frozen)',
          launchDate: '۲۰۲۵–۲۰۲۶',
          monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
          isAddedInLatestCycle: true,
          market: 'آمریکا (پورتال آمریکا)',
          notes:
            'بسته ۴ عددی فیله سالمون اسکاتلندی تازه با پوست در رده بسته‌های خانوادگی (Family Pack) پورتال آمریکا.',
          imageUrl: '/src/assets/images/mowi_vsp_packaging_1796227111027.jpg',
        },
        {
          id: 'mowi-np-us-signature-horeca',
          name: 'MOWI Signature (ASC Foodservice Line)',
          category: 'فیله پرمیوم برش‌خورده بدون استخوان (HoReCa / B2B)',
          launchDate: '۲۰۲۴–۲۰۲۶',
          monitoringCycle: 'پایش قبلی ۲۰۲۴–۲۰۲۶',
          isAddedInLatestCycle: false,
          market: 'آمریکای شمالی (رستورانی / عمده)',
          notes:
            'لاین ویژه رستوران‌ها و سرآشپزهای آمریکای شمالی با منشأ اسکاتلند و نروژ، گواهی ASC و قرارداد قیمت ثابت برای محافظت از نوسان بازار.',
          imageUrl: '/src/assets/images/mowi_chefs_cut_loins_1796227111729.jpg',
        },
      ],
      marketPosition: {
        annualVolume: '۵۵۹,۰۰۰ تن برداشت واقعی در ۲۰۲۵ (پیش‌بینی ۶۰۵ تا ۶۲۰ هزار تن در ۲۰۲۶)',
        marketShare: 'حدود ۲۰٪ سهم بازار جهانی سالمون پرورشی آتلانتیک',
        farmingOrigins: '۷ کشور: نروژ، اسکاتلند، شیلی، کانادا، ایرلند، جزایر فارو و ایسلند',
        targetMarkets: 'اروپا (بریتانیا، فرانسه، آلمان، ایتالیا)، آمریکای شمالی و آسیا',
        channels: [
          'خرده‌فروشی و سوپرمارکت‌ها (Tesco, Sainsbury’s, Ocado, Waitrose, Carrefour, Target)',
          'فروش آنلاین و تجارت الکترونیک خرده‌فروشی (۱۲+ فروشگاه آنلاین بدون فروشگاه D2C مستقیم)',
          'هتلداری و رستوران‌ها (HoReCa / Foodservice)',
          'فرآوری و برندهای ارزش‌افزوده مصرفی',
        ],
        salesRatio: MOWI_SALES_RATIO,
        exportDomesticRatio: MOWI_EXPORT_DOMESTIC_RATIO,
        certifications: ['ASC', 'BAP', 'GlobalG.A.P', 'GSSI', 'Organic (لاین ارگانیک)'],
        swot: {
          strengths: [
            'مدل کاملاً یکپارچه زنجیره ارزش از ژنتیک و تولید خوراک تا فرآوری و فروش جهانی',
            'مقیاس تولید بی‌رقیب (۲۰٪ سهم جهانی) و صرفه‌جویی ناشی از مقیاس',
            'رهبری در بسته‌بندی اسکین‌پک (VSP) و ردیابی دیجیتال با کد QR از مزرعه تا سفره',
          ],
          weaknesses: [
            'وابستگی به قفس‌های باز دریایی و ریسک‌های زیستی (شپش دریایی، شکوفایی جلبکی و بیماری‌ها)',
            'نوسان قیمت مواد اولیه خوراک آبزیان (پودر ماهی و سویا) روی حاشیه سود',
            'حساسیت به مالیات‌های منابع طبیعی و محدودیت مجوزهای جدید در نروژ و کانادا',
          ],
          opportunities: [
            'رشد تقاضای جهانی برای پروتئین‌های سالم با ردپای کربن کمتر نسبت به گوشت قرمز',
            'توسعه محصولات آماده طبخ (Infusions / Bistro) و بسته‌های کوچک مناسب مصرف‌کننده شهری',
            'گسترش فروش آنلاین خرده‌فروشی و بسته‌بندی‌های تک‌پلیمری دوستدار محیط‌زیست',
          ],
          threats: [
            'تورم اقتصادی و گرایش بخشی از مصرف‌کنندگان به پروتئین‌های ارزان‌تر',
            'تعرفه‌های تجاری، محدودیت‌های صادراتی و نوسانات نرخ ارز در بازارهای هدف',
            'تغییرات اقلیمی و افزایش دمای آب دریا در مناطق پرورش سنتی',
          ],
        },
      },
    },
  },
  { id: 13, name: 'SalMar', country: 'نروژ', group: 'سالمون / بزرگ‌ترین‌های جهان', pri: 'سوم', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_13.jpg' },
  { id: 14, name: 'Lerøy', country: 'نروژ', group: 'سالمون / بزرگ‌ترین‌های جهان', pri: 'سوم', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_14.svg' },
  { id: 15, name: 'Cooke', country: 'کانادا', group: 'سالمون / بزرگ‌ترین‌های جهان', pri: 'سوم', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_15.png' },
  { id: 16, name: 'Tassal', country: 'استرالیا', group: 'سالمون / بزرگ‌ترین‌های جهان', pri: 'سوم', status: 'بررسی نشده', note: '', logoUrl: '/src/assets/logos/comp_16.png' },
  {
    id: 17,
    slug: 'andromeda-iberica',
    name: 'Andromeda Ibérica (Spain)',
    country: 'اسپانیا',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://avramar.eu',
    note: 'عملیات اسپانیایی گروه آندرومدا (Frescamar / Andromeda Ibérica)؛ ادغام‌شده در Avramar و نیازمند راستی‌آزمایی تفکیک برند در اسپانیا',
  },
  {
    id: 18,
    slug: 'fmd-ferme-marine-de-douhet',
    name: 'FMD (Ferme Marine de Douhet)',
    country: 'فرانسه',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://www.fermesmarinesdusoleil.com',
    note: 'هچری و پرورش‌دهنده پیشگام گونه‌های دریایی مدیترانه (سی‌بس، سی‌بریم و می‌گر) در جزیره اولرون فرانسه (Fermes Marines du Soleil)',
  },
  {
    id: 19,
    slug: 'avramar',
    name: 'Avramar',
    country: 'یونان / اسپانیا',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://avramar.eu',
    note: 'بزرگ‌ترین تولیدکننده سی‌بس و سی‌بریم مدیترانه در یونان و اسپانیا (حاصل ادغام Andromeda، Nireus، Selonda و Perseus)',
  },
  {
    id: 20,
    slug: 'hanchia-fish',
    name: 'Hanchia Fish',
    country: 'تونس',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://www.hanchiafish.com',
    note: 'تولیدکننده پیشرو پرورش ماهی در قفس دریایی در تونس (سی‌بریم، سی‌بس و می‌گر)',
  },
  {
    id: 21,
    slug: 'blue-waters-oman',
    name: 'Blue Waters',
    country: 'عمان',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://bluewaters.om',
    note: 'بزرگ‌ترین پرورش‌دهنده دریایی سی‌بریم در سلطنت عمان (زیرمجموعه Fisheries Development Oman - FDO)',
  },
  {
    id: 22,
    slug: 'kimagro-cyprus',
    name: 'Kimagro (Levantina Fish)',
    country: 'قبرس',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://www.levantinafish.com',
    note: 'از پیشگامان پرورش دریایی سی‌بس و سی‌بریم در قبرس (با برند تجاری Levantina Fish)',
  },
  {
    id: 23,
    slug: 'blue-island-cyprus',
    name: 'Blue Island',
    country: 'قبرس',
    group: 'پرورش‌دهنده‌ی مدیترانه',
    pri: 'دوم',
    status: 'بررسی نشده',
    officialWebsite: 'https://blue-island.com',
    note: 'تولیدکننده و توزیع‌کننده یکپارچه آبزیان دریایی در قبرس (هچری، مزارع دریایی و زنجیره فروشگاه‌های خرده‌فروشی)',
  },
];

export const createEmptyResearch = (): CompetitorResearch => ({
  brandProfile: {
    skuCountLabel: '',
    skuCountNote: '',
    species: [],
    productCuts: [],
    onlineStores: [],
    hasOwnOnlineStore: false,
    ownStoreNote: '',
  },
  visualIdentity: {
    website: '',
    socialMedia: '',
    socialLinks: [],
    logoMark: '',
    logoUrl: '',
    brandColors: '',
    swatches: [],
    logoNotes: '',
    identityChanges: [],
  },
  packaging: {
    format: '',
    designNotes: '',
    weightRange: '',
    gallery: [],
    packagingTypes: [],
    labelSpecs: [],
  },
  packagingTech: {
    technology: '',
    shelfLife: '',
    chilledShelfLife: '',
    frozenShelfLife: '',
    storageCondition: '',
    trayMaterial: '',
    traceability: '',
    notes: '',
    technologies: [],
    techChanges: [],
  },
  newProducts: [],
  marketPosition: {
    annualVolume: '',
    marketShare: '',
    farmingOrigins: '',
    targetMarkets: '',
    channels: [],
    certifications: [],
    swot: {
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
    },
  },
});

export const getBrandColors = (prices: PriceRow[]): Record<string, string> => {
  const map: Record<string, string> = {};
  const brands = [...new Set(prices.map((r) => r.brand))].sort();
  brands.forEach((b, i) => {
    map[b] = BRAND_PALETTE[i % BRAND_PALETTE.length];
  });
  return map;
};
