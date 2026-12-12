import {
  BRAND_MARKET_RATIOS,
  INITIAL_COMPETITORS,
  INITIAL_PRICES,
  createEmptyResearch,
  inferMarket,
} from '../src/data/barramundiData.ts';
import type { Competitor, CompetitorResearch } from '../src/data/barramundiData.ts';
import type {
  BrandChangeLogRecord,
  B2bProductSpecRecord,
  CompanyPackagingPolicyRecord,
  ConsumerSkuRecord,
  DashboardApiResponse,
  EnrichedCompetitorRecord,
  ExtendedPriceRow,
  ScrapeRunSummary,
  SourceDirectoryRecord,
  SourcePdfRecord,
  VerificationStatus,
} from '../src/types/intelligence.ts';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabaseClient.ts';
import { ensureMowiFrDeSeeded } from './mowiFrDeSeed.ts';
import { ensureCromarisSeeded } from './cromarisSeed.ts';

const WEEKLY_SCHEDULE_CRON = '0 6 * * 1';

const CROMARIS_GTIN_MAP: Record<string, string> = {
  'hr-map-orada-720g': '3858890596793',
  'hr-map-brancin-720g': '3858890596786',
  'hr-bio-map-brancin-720g': '3858890596946',
  'eu-deli-smoked-seabass-100g': '3858890596205',
  'eu-deli-smoked-seabream-100g': '3858890596212',
  'eu-deli-smoked-meagre-150g': '3858890596519',
  'eu-skin-seabass-fillet-110-170g': '3858890596359',
  'eu-skin-seabream-fillets-160-260g': '3858890596366',
};

const LOCAL_CROMARIS_FILES = new Set([
  'logo.jpg',
  'Cromaris_brancin_web_novi_1920x1080.jpg',
  'Cromaris_orada_web_novi_1920x1080.jpg',
  'Cromaris_hama_web_novi_1920x1080.jpg',
  'zubatac_horizontalna.jpg',
  'brancin_BIO_2024.jpg',
  'orada_BIO_2024.jpg',
  'BIO-hama-brancin-i-orada-horizontalna.jpg',
  'Cromaris_brancin_fileti_MAP_mckp_2024.jpg',
  'Cromaris_orada_fileti_MAP_mckp_2024.jpg',
  'zubatac_MAP_2024.jpg',
  '1-map-grupna-e1597930471922.jpg',
  'BIO_skin_brancin_hrvatski-final-3.jpg',
  'BIO_skin_orada_hrvatski-final-2.jpg',
  'BIO_skin_hama_filet_hrvatski-final-2.jpg',
  'grupna_hrvatski.jpg',
  'Cromaris_BRANCIN_dimljeno_novo_montaza_web_5000x3000px_v2.jpg',
  '2.-Dimljena-hama.jpg',
  'Cromaris_skupna_dimljena_riba_web_novi_1110x381px-1.jpg',
  'Cromaris_GS_horiz_230220261.jpg',
  'Cromaris_markica_nova_web_1920x1080px_18092026_EN.jpg',
  'brancin_fileti_2024.jpg',
  'orada_fileti_2024-1.jpg',
  'Cromaris_hama_odrezak_1205.jpg',
]);

function localizeCromarisAssetUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://cromaris.com/wp-content/uploads/')) {
    return trimmed;
  }
  const fileName = trimmed.split('/').pop() || '';
  return LOCAL_CROMARIS_FILES.has(fileName) ? `/assets/cromaris/${fileName}` : trimmed;
}

const MOWI_VERIFIED_SKU_IMAGES: Record<string, string> = {
  'uk-fresh-salmon-fillets-230g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000770-MOI-061025.png',
  'uk-bistro-lemon-herb-butter-240g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2024/01/5055946001432_T1-e1721125297435.png',
  'uk-infusions-garlic-herb-220g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001685-MOWI-Infusions-GARLIC-HERB-MOI.png',
  'uk-infusions-ginger-chilli-lime-220g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001708-MOWI-Infusions-Ginger-Chilli-Lime-MOI.png',
  'uk-medium-smoked-slices-100g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000855_MOI-July-24-2026-at-08.52-v2.jpg',
  'uk-organic-salmon-fillets-240g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/MOWI-20240715-18-Organic-Fillet-Optimised-Pack-e1756806250395.png',
  'uk-organic-smoked-slices-100g': 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946001104_T1.png',
  'us-single-plain-6oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Plain_FNF_FW_6oz.png',
  'us-single-garlic-herb-butter-6oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MOWI-6oz-portion-garlic-herb-butter-1-e1747073145820.jpg',
  'us-single-honey-maple-6oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_HoneyMaple_FNF_FW_6oz.png',
  'us-single-sweet-bourbon-6oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_SweetBourbon_FNF_FW_6oz.png',
  'us-single-tuscan-herb-6oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_TuscanHerb_FNF_FW_6oz.png',
  'us-rtc-plain-12oz-2pack': 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_Portions_Plain_SkinOn_FNF_FW_2x6oz.png',
  'us-rtc-garlic-herb-butter-12oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Butter_GarlicHerb_FNF_FW_12oz.jpg',
  'us-rtc-honey-maple-12oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_Portion_AtlSalmon_HoneyMaple_FNF_FW_12oz.png',
  'us-rtc-sweet-bourbon-12oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_SweetBourbon_FNF_FW_12oz.jpg',
  'us-rtc-tuscan-herb-12oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_TuscanHerb_FNF_FW_12oz.png',
  'us-rtc-cedar-plank-12oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_CedarPlank_Plain_FNF_FW_12oz.png',
  'us-rtc-sweet-bourbon-plank-10oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_358680_AtlSalmonPortion_SweetBourbon_CedarPlank_FZ_FW_10oz_FRONT.png',
  'us-rtc-skin-on-10oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358681_AtlSalmonPortions_SkinOn_FZ_FW_2x5oz_FRONT.png',
  'us-rtc-korean-bbq-10oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358690_AtlSalmonPortions_KoreanBBQ_FZ_FW_2x5oz_FRONT.png',
  'us-rtc-tuscan-herb-10oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_357877_AtlSalmonPortions_TuscanHerb_FZ_FW_2x5oz_FRONT.png',
  'us-rtc-lightly-smoked-10oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/07/MW_TGT_AtlSalmon_Portions_LightlySmoked_SkinOn_PF_FW_2x5oz_Front_Clear-1.png',
  'us-family-portions-30oz-6pack': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portions_Plain_FNF_FW_6x5oz-pack.png',
  'us-family-salmon-side-30oz': 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Plain_FNF_FW_30oz-side.png',
  'us-family-scottish-4pack': 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/11/MW_357669_Scottish_AtlSalmonPortions_FamilyPack_FNF_CW_FRONT.png',
};

const MOWI_NEW_CYCLE_SKUS: Record<
  string,
  { isAddedInLatestCycle: boolean; addedDate: string; monitoringCycle: string }
> = {
  'uk-bistro-lemon-herb-butter-240g': {
    isAddedInLatestCycle: true,
    addedDate: '۲۰۲۵–۲۰۲۶',
    monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
  },
  'us-rtc-korean-bbq-10oz': {
    isAddedInLatestCycle: true,
    addedDate: '۲۰۲۵–۲۰۲۶',
    monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
  },
  'us-rtc-tuscan-herb-10oz': {
    isAddedInLatestCycle: true,
    addedDate: '۲۰۲۵–۲۰۲۶',
    monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
  },
  'us-rtc-sweet-bourbon-plank-10oz': {
    isAddedInLatestCycle: true,
    addedDate: '۲۰۲۵–۲۰۲۶',
    monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
  },
  'us-family-scottish-4pack': {
    isAddedInLatestCycle: true,
    addedDate: '۲۰۲۵–۲۰۲۶',
    monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
  },
};

const MOWI_FRESH_OR_FROZEN_OVERRIDES: Record<string, 'fresh' | 'thaw_and_cook'> = {
  'us-single-plain-6oz': 'fresh',
  'us-single-garlic-herb-butter-6oz': 'fresh',
  'us-single-honey-maple-6oz': 'fresh',
  'us-single-sweet-bourbon-6oz': 'fresh',
  'us-single-tuscan-herb-6oz': 'fresh',
  'us-rtc-skin-on-10oz': 'thaw_and_cook',
  'us-rtc-tuscan-herb-10oz': 'thaw_and_cook',
};

const MOWI_SKU_FA_NAMES: Record<string, string> = {
  'uk-fresh-salmon-fillets-230g': 'فیله‌های سالمون تازه برگزیده مووی',
  'uk-bistro-lemon-herb-butter-240g': 'فیله‌های سالمون بیسترو با کره لیمو و سبزیجات معطر مووی',
  'uk-infusions-garlic-herb-220g': 'فیله‌های سالمون طعم‌دار با سیر و سبزیجات معطر مووی',
  'uk-infusions-ginger-chilli-lime-220g': 'فیله‌های سالمون طعم‌دار با زنجبیل، چیلی و لیموترش مووی',
  'uk-medium-smoked-slices-100g': 'برش‌های سالمون دودی مدیوم مووی',
  'uk-organic-salmon-fillets-240g': 'فیله‌های سالمون ارگانیک مووی',
  'uk-organic-smoked-slices-100g': 'برش‌های سالمون دودی ارگانیک مووی',
  'us-single-plain-6oz': 'پُرشِن تک‌نفره ساده سالمون آتلانتیک (۶ اونس) مووی',
  'us-single-garlic-herb-butter-6oz': 'پُرشِن تک‌نفره سالمون آتلانتیک با کره سیر و سبزیجات (۶ اونس) مووی',
  'us-single-honey-maple-6oz': 'پُرشِن تک‌نفره سالمون آتلانتیک با عسل و افرا (۶ اونس) مووی',
  'us-single-sweet-bourbon-6oz': 'پُرشِن تک‌نفره سالمون آتلانتیک با سوئیت بوربون (۶ اونس) مووی',
  'us-single-tuscan-herb-6oz': 'پُرشِن تک‌نفره سالمون آتلانتیک با سبزیجات توسکانی (۶ اونس) مووی',
  'us-rtc-plain-12oz-2pack': 'سالمون آتلانتیک ساده ۲ تکه (۱۲ اونس) مووی',
  'us-rtc-garlic-herb-butter-12oz': 'پُرشِن سالمون آتلانتیک با کره سیر و سبزیجات (۱۲ اونس) مووی',
  'us-rtc-honey-maple-12oz': 'پُرشِن سالمون آتلانتیک با عسل و افرا (۱۲ اونس) مووی',
  'us-rtc-sweet-bourbon-12oz': 'پُرشِن سالمون آتلانتیک با طعم سوئیت بوربون (۱۲ اونس) مووی',
  'us-rtc-tuscan-herb-12oz': 'پُرشِن سالمون آتلانتیک با سبزیجات توسکانی (۱۲ اونس) مووی',
  'us-rtc-cedar-plank-12oz': 'پُرشِن سالمون آتلانتیک روی تخته چوب سدر (۱۲ اونس) مووی',
  'us-rtc-sweet-bourbon-plank-10oz': 'پُرشِن سالمون آتلانتیک سوئیت بوربون روی تخته چوب سدر (۱۰ اونس) مووی',
  'us-rtc-skin-on-10oz': 'سالمون آتلانتیک با پوست (۱۰ اونس) مووی',
  'us-rtc-korean-bbq-10oz': 'برش‌های سالمون آتلانتیک سبک باربیکیو کره‌ای (۱۰ اونس) مووی',
  'us-rtc-tuscan-herb-10oz': 'سالمون آتلانتیک سبک سبزیجات توسکانی (۱۰ اونس) مووی',
  'us-rtc-lightly-smoked-10oz': 'سالمون آتلانتیک لایت‌اسموک ۲ تکه (۱۰ اونس) مووی',
  'us-family-portions-30oz-6pack': 'بسته خانوادگی ۶ تکه سالمون آتلانتیک (۳۰ اونس) مووی',
  'us-family-salmon-side-30oz': 'فیله کامل (ساید) سالمون آتلانتیک (۳۰ اونس) مووی',
  'us-family-scottish-4pack': 'بسته خانوادگی ۴ تکه سالمون آتلانتیک اسکاتلندی مووی',
};

const CURRENCY_TO_USD: Record<string, number> = {
  USD: 1,
  GBP: Number(process.env.FX_GBP_TO_USD) || 1.27,
  EUR: Number(process.env.FX_EUR_TO_USD) || 1.08,
  AUD: Number(process.env.FX_AUD_TO_USD) || 0.65,
  SGD: Number(process.env.FX_SGD_TO_USD) || 0.74,
  TRY: Number(process.env.FX_TRY_TO_USD) || 0.029,
  SAR: Number(process.env.FX_SAR_TO_USD) || 0.266,
};

function toUsdPerKg(amount: number | null, currency: string | null): number {
  if (amount === null || !Number.isFinite(amount)) return 0;
  const code = (currency || 'USD').toUpperCase();
  const rate = CURRENCY_TO_USD[code] ?? 1;
  return Number((amount * rate).toFixed(2));
}

function mapVerificationToPersianStatus(status: string | null | undefined): string {
  switch (status) {
    case 'verified':
      return 'تأییدشده';
    case 'conflicting':
      return 'دارای مغایرت';
    case 'missing':
      return 'ناموجود';
    default:
      return 'تأییدنشده';
  }
}

function formatPersianDateLabel(isoString: string | null | undefined): string | undefined {
  if (!isoString) return undefined;
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 10);
  }
}

export async function loadDashboardState(): Promise<DashboardApiResponse> {
  const configured = isSupabaseConfigured();
  const sb = getSupabaseAdmin();

  if (!configured || !sb) {
    return {
      mode: 'fallback',
      supabaseConfigured: false,
      supabaseTablesReady: false,
      competitors: INITIAL_COMPETITORS,
      prices: INITIAL_PRICES,
      recentRuns: [],
      weeklyScheduleCron: WEEKLY_SCHEDULE_CRON,
    };
  }

  try {
    const [
      compRes,
      profileRes,
      visRes,
      swatchRes,
      socialRes,
      changeRes,
      pkgOverviewRes,
      pkgTypesRes,
      mediaRes,
      pkgTechRes,
      techListRes,
      policyRes,
      skuRes,
      b2bRes,
      launchRes,
      priceRes,
      sourceRes,
      pdfRes,
      runsRes,
    ] = await Promise.all([
      sb.from('competitors').select('*').order('id', { ascending: true }),
      sb.from('competitor_market_profiles').select('*'),
      sb.from('competitor_visual_identities').select('*'),
      sb.from('competitor_color_swatches').select('*').order('sort_order', { ascending: true }),
      sb.from('competitor_social_links').select('*'),
      sb.from('brand_change_logs').select('*').order('detected_at', { ascending: false }),
      sb.from('competitor_packaging_overview').select('*'),
      sb.from('packaging_types').select('*'),
      sb.from('brand_media_assets').select('*'),
      sb.from('competitor_packaging_tech').select('*'),
      sb.from('packaging_technologies').select('*'),
      sb.from('company_packaging_policies').select('*'),
      sb.from('consumer_skus').select('*').order('market_country', { ascending: true }),
      sb.from('b2b_product_specs').select('*').order('business_segment', { ascending: true }),
      sb.from('new_product_launches').select('*').order('created_at', { ascending: false }),
      sb.from('v_latest_retail_prices').select('*'),
      sb.from('source_directory').select('*').order('research_priority', { ascending: true }),
      sb.from('source_pdfs').select('*'),
      sb.from('scrape_runs').select('*').order('started_at', { ascending: false }).limit(12),
    ]);

    if (compRes.error) {
      const rawUrl = (process.env.SUPABASE_URL || '').trim();
      const errMsg = String(compRes.error.message || '');
      const errCode = String(compRes.error.code || '');
      const safeDetail = errMsg.replace(/https?:\/\/\S+/gi, '[url]').slice(0, 80);
      let diagnostic = `db_error:${errCode || 'unknown'}:${safeDetail}`;

      if (rawUrl.includes('supabase.com/dashboard')) {
        diagnostic = 'invalid_url_dashboard_link';
      } else if (/invalid api key|jwt|unauthorized|401/i.test(errMsg)) {
        diagnostic = 'invalid_service_role_key';
      } else if (
        errCode === 'PGRST205' ||
        errCode === '42P01' ||
        /could not find the table|does not exist/i.test(errMsg)
      ) {
        diagnostic = 'tables_missing';
      } else if (/fetch failed|enotfound|econnrefused|unexpected token/i.test(errMsg)) {
        diagnostic = 'unreachable_supabase_url';
      }

      console.warn('[supabase-check]', { diagnostic, code: errCode, message: errMsg.slice(0, 120) });

      return {
        mode: 'fallback',
        supabaseConfigured: true,
        supabaseTablesReady: false,
        supabaseDiagnostic: diagnostic,
        competitors: INITIAL_COMPETITORS,
        prices: INITIAL_PRICES,
        recentRuns: [],
        weeklyScheduleCron: WEEKLY_SCHEDULE_CRON,
      };
    }

    let dbCompetitors = compRes.data || [];
    if (dbCompetitors.length === 0) {
      return {
        mode: 'fallback',
        supabaseConfigured: true,
        supabaseTablesReady: true,
        competitors: INITIAL_COMPETITORS,
        prices: INITIAL_PRICES,
        recentRuns: [],
        weeklyScheduleCron: WEEKLY_SCHEDULE_CRON,
      };
    }

    const existingIds = new Set(dbCompetitors.map((c: Record<string, unknown>) => Number(c.id)));
    const missingBaseline = INITIAL_COMPETITORS.filter((item) => !existingIds.has(item.id));
    if (missingBaseline.length > 0) {
      const rowsToInsert = missingBaseline.map((item) => ({
        id: item.id,
        slug:
          item.slug ||
          `${item.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'competitor'}-${item.id}`,
        name: item.name,
        country: item.country,
        category_group: item.group,
        priority: item.pri,
        review_status: item.status || 'بررسی نشده',
        note: item.note || '',
        official_website: item.officialWebsite || item.research?.visualIdentity?.website || null,
        logo_url: item.logoUrl || null,
      }));
      const { error: upsertErr } = await sb
        .from('competitors')
        .upsert(rowsToInsert, { onConflict: 'id', ignoreDuplicates: true });
      if (!upsertErr) {
        const refreshed = await sb.from('competitors').select('*').order('id', { ascending: true });
        if (!refreshed.error && refreshed.data) {
          dbCompetitors = refreshed.data;
        }
      } else {
        console.warn('[supabase-baseline-sync]', upsertErr.message);
      }
    }

    let dbSkus = skuRes.data || [];
    let dbSources = sourceRes.data || [];
    let dbSocials = socialRes.data || [];
    let dbProfiles = profileRes.data || [];
    let dbVis = visRes.data || [];
    let dbPkgOverview = pkgOverviewRes.data || [];
    let dbPkgTech = pkgTechRes.data || [];
    let dbLaunches = launchRes.data || [];
    let dbChanges = changeRes.data || [];
    let dbSwatches = swatchRes.data || [];
    let dbPkgTypes = pkgTypesRes.data || [];
    let dbMedia = mediaRes.data || [];
    let dbTechList = techListRes.data || [];
    let dbPolicies = policyRes.data || [];
    let dbB2b = b2bRes.data || [];
    let dbPdfs = pdfRes.data || [];
    let dbLatestPrices = priceRes.data || [];

    const hasMowiComp = dbCompetitors.some((c: Record<string, unknown>) => Number(c.id) === 12);
    const hasMowiFrance = dbSkus.some(
      (s: Record<string, unknown>) => Number(s.competitor_id) === 12 && String(s.market_country) === 'France'
    );
    const hasMowiGermany = dbSkus.some(
      (s: Record<string, unknown>) => Number(s.competitor_id) === 12 && String(s.market_country) === 'Germany'
    );
    const hasMowiFrDeSources =
      dbSources.some((src: Record<string, unknown>) => String(src.source_url).includes('mowi-saumon.fr')) &&
      dbSources.some((src: Record<string, unknown>) => String(src.source_url).includes('mowi-lachs.de'));
    const mowiProfile = dbProfiles.find((p: Record<string, unknown>) => Number(p.competitor_id) === 12);
    const hasOutdatedTraiteurCategory = dbSkus.some(
      (s: Record<string, unknown>) =>
        Number(s.competitor_id) === 12 &&
        String(s.sku_slug || '').startsWith('fr-mowi-traiteur-') &&
        String(s.category || '') === 'Ready to cook'
    );
    const needsConsistencySync =
      !mowiProfile ||
      String(mowiProfile.market_share || '').includes('نیازمند استخراج') ||
      !Array.isArray(mowiProfile.online_stores) ||
      (mowiProfile.online_stores as unknown[]).length < 10 ||
      hasOutdatedTraiteurCategory;

    const cromarisComp = dbCompetitors.find((c: Record<string, unknown>) => Number(c.id) === 9);
    const cromarisSkusCount = dbSkus.filter((s: Record<string, unknown>) => Number(s.competitor_id) === 9).length;
    const cromarisB2bCount = dbB2b.filter((b: Record<string, unknown>) => Number(b.competitor_id) === 9).length;
    const cromarisPdfsCount = dbPdfs.filter((p: Record<string, unknown>) => Number(p.competitor_id) === 9).length;
    const cromarisHasProfile = dbProfiles.some((p: Record<string, unknown>) => Number(p.competitor_id) === 9);
    const cromarisPricesCount = (dbLatestPrices || []).filter(
      (p: Record<string, unknown>) => Number(p.competitor_id) === 9
    ).length;
    const needsCromarisSeed =
      Boolean(cromarisComp) &&
      (!cromarisHasProfile ||
        cromarisSkusCount < 10 ||
        cromarisB2bCount < 5 ||
        cromarisPdfsCount < 10 ||
        cromarisPricesCount < 13 ||
        String(cromarisComp?.review_status || '') !== 'تکمیل‌شده');

    let anySeeded = false;
    if (hasMowiComp && (!hasMowiFrance || !hasMowiGermany || !hasMowiFrDeSources || needsConsistencySync)) {
      const mowiOk = await ensureMowiFrDeSeeded(sb);
      if (mowiOk) anySeeded = true;
    }
    if (needsCromarisSeed) {
      const cromarisOk = await ensureCromarisSeeded(sb, true);
      if (cromarisOk) anySeeded = true;
    }

    if (anySeeded) {
      const [
        reSkus,
        reSources,
        reSocials,
        reProfiles,
        reComps,
        reVis,
        rePkgOverview,
        rePkgTech,
        reLaunches,
        reChanges,
        reSwatches,
        rePkgTypes,
        reMedia,
        reTechList,
        rePolicies,
        reB2b,
        rePdfs,
        rePrices,
      ] = await Promise.all([
        sb.from('consumer_skus').select('*').order('market_country', { ascending: true }),
        sb.from('source_directory').select('*').order('research_priority', { ascending: true }),
        sb.from('competitor_social_links').select('*'),
        sb.from('competitor_market_profiles').select('*'),
        sb.from('competitors').select('*').order('id', { ascending: true }),
        sb.from('competitor_visual_identities').select('*'),
        sb.from('competitor_packaging_overview').select('*'),
        sb.from('competitor_packaging_tech').select('*'),
        sb.from('new_product_launches').select('*').order('created_at', { ascending: false }),
        sb.from('brand_change_logs').select('*').order('detected_at', { ascending: false }),
        sb.from('competitor_color_swatches').select('*').order('sort_order', { ascending: true }),
        sb.from('packaging_types').select('*'),
        sb.from('brand_media_assets').select('*'),
        sb.from('packaging_technologies').select('*'),
        sb.from('company_packaging_policies').select('*'),
        sb.from('b2b_product_specs').select('*').order('business_segment', { ascending: true }),
        sb.from('source_pdfs').select('*'),
        sb.from('v_latest_retail_prices').select('*'),
      ]);
      if (!reSkus.error && reSkus.data) dbSkus = reSkus.data;
      if (!reSources.error && reSources.data) dbSources = reSources.data;
      if (!reSocials.error && reSocials.data) dbSocials = reSocials.data;
      if (!reProfiles.error && reProfiles.data) dbProfiles = reProfiles.data;
      if (!reComps.error && reComps.data) dbCompetitors = reComps.data;
      if (!reVis.error && reVis.data) dbVis = reVis.data;
      if (!rePkgOverview.error && rePkgOverview.data) dbPkgOverview = rePkgOverview.data;
      if (!rePkgTech.error && rePkgTech.data) dbPkgTech = rePkgTech.data;
      if (!reLaunches.error && reLaunches.data) dbLaunches = reLaunches.data;
      if (!reChanges.error && reChanges.data) dbChanges = reChanges.data;
      if (!reSwatches.error && reSwatches.data) dbSwatches = reSwatches.data;
      if (!rePkgTypes.error && rePkgTypes.data) dbPkgTypes = rePkgTypes.data;
      if (!reMedia.error && reMedia.data) dbMedia = reMedia.data;
      if (!reTechList.error && reTechList.data) dbTechList = reTechList.data;
      if (!rePolicies.error && rePolicies.data) dbPolicies = rePolicies.data;
      if (!reB2b.error && reB2b.data) dbB2b = reB2b.data;
      if (!rePdfs.error && rePdfs.data) dbPdfs = rePdfs.data;
      if (!rePrices.error && rePrices.data) dbLatestPrices = rePrices.data;
    }

    const profilesByComp = new Map<number, Record<string, unknown>>();
    dbProfiles.forEach((r: Record<string, unknown>) => {
      profilesByComp.set(Number(r.competitor_id), r);
    });

    const visByComp = new Map<number, Record<string, unknown>>();
    dbVis.forEach((r: Record<string, unknown>) => {
      visByComp.set(Number(r.competitor_id), r);
    });

    const pkgOverByComp = new Map<number, Record<string, unknown>>();
    dbPkgOverview.forEach((r: Record<string, unknown>) => {
      pkgOverByComp.set(Number(r.competitor_id), r);
    });

    const pkgTechByComp = new Map<number, Record<string, unknown>>();
    dbPkgTech.forEach((r: Record<string, unknown>) => {
      pkgTechByComp.set(Number(r.competitor_id), r);
    });

    const groupByComp = <T extends { competitor_id?: unknown }>(rows: T[] | null | undefined) => {
      const m = new Map<number, T[]>();
      (rows || []).forEach((row) => {
        const cid = Number(row.competitor_id);
        const list = m.get(cid) || [];
        list.push(row);
        m.set(cid, list);
      });
      return m;
    };

    const swatchesByComp = groupByComp(dbSwatches);
    const socialsByComp = groupByComp(dbSocials);
    const changesByComp = groupByComp(dbChanges);
    const pkgTypesByComp = groupByComp(dbPkgTypes);
    const mediaByComp = groupByComp(dbMedia);
    const techItemsByComp = groupByComp(dbTechList);
    const policiesByComp = groupByComp(dbPolicies);
    const skusByComp = groupByComp(dbSkus);
    const b2bByComp = groupByComp(dbB2b);
    const launchesByComp = groupByComp(dbLaunches);
    const sourcesByComp = groupByComp(dbSources);
    const pdfsByComp = groupByComp(dbPdfs);

    const skuById = new Map<string, Record<string, unknown>>();
    dbSkus.forEach((s: Record<string, unknown>) => {
      if (typeof s.id === 'string') skuById.set(s.id, s);
    });

    const latestPricesByComp = new Map<number, ExtendedPriceRow[]>();
    const allDbPriceRows: ExtendedPriceRow[] = [];

    (dbLatestPrices || []).forEach((row: Record<string, unknown>, idx: number) => {
      const compId = Number(row.competitor_id);
      const compName = String(row.competitor_name || '');
      const linkedSku = typeof row.sku_id === 'string' ? skuById.get(row.sku_id) : undefined;
      const marketCountry = String(row.market_country || '');
      const retailerName = String(row.retailer_name || '');
      const storeLabel = marketCountry ? `${retailerName} (${marketCountry})` : retailerName;
      const currencyCode = String(row.currency_code || 'USD');
      const pkgPrice =
        row.package_price !== null && row.package_price !== undefined
          ? Number(row.package_price)
          : null;
      const calcPerKg =
        row.calculated_price_per_kg !== null && row.calculated_price_per_kg !== undefined
          ? Number(row.calculated_price_per_kg)
          : null;
      const fallbackPerKg =
        calcPerKg !== null
          ? calcPerKg
          : row.regular_or_historical_price !== null &&
              row.regular_or_historical_price !== undefined &&
              row.official_weight_grams
            ? Number(
                (
                  (Number(row.regular_or_historical_price) * 1000) /
                  Number(row.official_weight_grams)
                ).toFixed(2)
              )
            : 0;

      const priceDisplayNote =
        pkgPrice !== null
          ? `${pkgPrice.toFixed(2)} ${currencyCode}${
              row.loyalty_price ? ` · ${row.loyalty_program_name || 'Loyalty'} ${Number(row.loyalty_price).toFixed(2)}` : ''
            }`
          : row.regular_or_historical_price
            ? `ناموجود (تاریخی ${Number(row.regular_or_historical_price).toFixed(2)} ${currencyCode})`
            : 'ناموجود';

      const rawCat = String(linkedSku?.category || 'محصول خرده‌فروشی');
      const normalizedType = /ready[- ]?to[- ]?cook/i.test(rawCat) ? 'Ready to cook' : rawCat;
      const skuSlug = linkedSku?.sku_slug ? String(linkedSku.sku_slug) : '';
      const isNewInCycle =
        Boolean(row.is_added_in_latest_cycle) ||
        Boolean(linkedSku?.is_added_in_latest_cycle) ||
        (skuSlug ? Boolean(MOWI_NEW_CYCLE_SKUS[skuSlug]) : false);
      const addedDateVal =
        typeof row.added_date === 'string' && row.added_date
          ? row.added_date
          : typeof linkedSku?.added_date === 'string' && linkedSku.added_date
            ? linkedSku.added_date
            : skuSlug && MOWI_NEW_CYCLE_SKUS[skuSlug]
              ? MOWI_NEW_CYCLE_SKUS[skuSlug].addedDate
              : isNewInCycle
                ? '۲۰۲۵–۲۰۲۶'
                : undefined;

      const mappedRow: ExtendedPriceRow = {
        id: 2000 + idx,
        brand: compName,
        type: normalizedType,
        country: String(linkedSku?.origin_text || marketCountry),
        store: storeLabel,
        market: inferMarket(storeLabel),
        product: `${String(row.observed_product_title || row.official_sku_name || '')} (${priceDisplayNote})`,
        g:
          row.weight_accuracy_status === 'sku_weight_conflict' &&
          row.retailer_reported_weight_grams !== null &&
          row.retailer_reported_weight_grams !== undefined
            ? Number(row.retailer_reported_weight_grams)
            : row.official_weight_grams !== null && row.official_weight_grams !== undefined
              ? Number(row.official_weight_grams)
              : row.retailer_reported_weight_grams !== null &&
                  row.retailer_reported_weight_grams !== undefined
                ? Number(row.retailer_reported_weight_grams)
                : null,
        cur: currencyCode,
        usd: toUsdPerKg(fallbackPerKg, currencyCode),
        status: mapVerificationToPersianStatus(
          typeof row.verification_status === 'string' ? row.verification_status : null
        ),
        link: typeof row.source_url === 'string' ? row.source_url : undefined,
        isAddedInLatestCycle: isNewInCycle,
        addedDate: addedDateVal,
        meta: {
          marketCountry,
          currencyCode,
          retailerName,
          aggregatorName: typeof row.aggregator_name === 'string' ? row.aggregator_name : null,
          externalListingId:
            typeof row.external_listing_id === 'string' ? row.external_listing_id : null,
          packagePrice: pkgPrice,
          regularOrHistoricalPrice:
            row.regular_or_historical_price !== null &&
            row.regular_or_historical_price !== undefined
              ? Number(row.regular_or_historical_price)
              : null,
          loyaltyPrice:
            row.loyalty_price !== null && row.loyalty_price !== undefined
              ? Number(row.loyalty_price)
              : null,
          loyaltyProgramName:
            typeof row.loyalty_program_name === 'string' ? row.loyalty_program_name : null,
          inStock: Boolean(row.in_stock),
          retailerReportedWeightGrams:
            row.retailer_reported_weight_grams !== null &&
            row.retailer_reported_weight_grams !== undefined
              ? Number(row.retailer_reported_weight_grams)
              : null,
          officialWeightGrams:
            row.official_weight_grams !== null && row.official_weight_grams !== undefined
              ? Number(row.official_weight_grams)
              : null,
          weightAccuracyStatus: String(row.weight_accuracy_status || 'unverified'),
          calculatedPricePerKg: calcPerKg,
          observedAt: String(row.observed_at || ''),
          auditNotes: typeof row.audit_notes === 'string' ? row.audit_notes : null,
        },
      };

      const compPrices = latestPricesByComp.get(compId) || [];
      compPrices.push(mappedRow);
      latestPricesByComp.set(compId, compPrices);
      allDbPriceRows.push(mappedRow);
    });

    const enrichedCompetitors: EnrichedCompetitorRecord[] = dbCompetitors.map(
      (c: Record<string, unknown>) => {
        const id = Number(c.id);
        const fallbackStatic = INITIAL_COMPETITORS.find((item) => item.id === id);
        const profile = profilesByComp.get(id);
        const vis = visByComp.get(id);
        const pkgOver = pkgOverByComp.get(id);
        const pkgTech = pkgTechByComp.get(id);
        const changeRows = (changesByComp.get(id) || []).filter(
          (cl: Record<string, unknown>) =>
            String(cl.entity_ref || '') !== 'eu-deli-marinated-historical' &&
            !String(cl.entity_ref || '').includes('ICEA') &&
            !String(cl.title || '').includes('ICEA')
        );
        const skusRaw = (skusByComp.get(id) || []).filter(
          (s: Record<string, unknown>) => String(s.sku_slug || '') !== 'eu-deli-marinated-historical'
        );
        const b2bRaw = b2bByComp.get(id) || [];
        const policyRaw = policiesByComp.get(id) || [];
        const sourcesRaw = sourcesByComp.get(id) || [];
        const pdfsRaw = (pdfsByComp.get(id) || []).filter(
          (pf: Record<string, unknown>) =>
            !String(pf.document_title || '').includes('ICEA') &&
            !String(pf.pdf_url || '').toLowerCase().includes('icea')
        );

        const identityChanges = changeRows
          .filter(
            (cl: Record<string, unknown>) =>
              cl.change_domain === 'visual_identity' || cl.change_domain === 'packaging_design'
          )
          .map((cl: Record<string, unknown>) => ({
            period: String(cl.period_label || ''),
            title: String(cl.title || ''),
            details: String(cl.details || ''),
          }));

        const techChanges = changeRows
          .filter((cl: Record<string, unknown>) => cl.change_domain === 'packaging_tech')
          .map((cl: Record<string, unknown>) => ({
            period: String(cl.period_label || ''),
            title: String(cl.title || ''),
            details: String(cl.details || ''),
          }));

        const activeSkuCount = skusRaw.filter((s) => Boolean(s.is_active_on_official_site)).length;

        const hasDbResearch = Boolean(profile || vis || pkgOver || pkgTech || skusRaw.length > 0);
        const brandRatios = BRAND_MARKET_RATIOS[id];

        let research: CompetitorResearch | undefined = fallbackStatic?.research;
        if (hasDbResearch) {
          const speciesArray = Array.isArray(profile?.species)
            ? (profile?.species as Array<{ common?: string; scientific?: string }>).map((sp) =>
                sp.scientific ? `${sp.common} (${sp.scientific})` : String(sp.common || '')
              )
            : fallbackStatic?.research?.brandProfile?.species || [];

          const cutsArray = Array.isArray(profile?.product_cuts)
            ? (profile?.product_cuts as Array<{ cutType: string; details?: string }>)
            : fallbackStatic?.research?.brandProfile?.productCuts || [];

          research = {
            brandProfile: {
              totalSkus: id === 9 ? 14 : activeSkuCount || fallbackStatic?.research?.brandProfile?.totalSkus,
              skuCountLabel:
                id === 9
                  ? '۱۴ محصول رسمی فعال و ۷ مشخصه B2B'
                  : (typeof profile?.sku_count_label === 'string' && profile.sku_count_label) ||
                    fallbackStatic?.research?.brandProfile?.skuCountLabel,
              skuCountNote:
                id === 9
                  ? 'شامل ۱۴ محصول خرده‌فروشی رسمی (بسته‌بندی‌های MAP، Skin و خط ارگانیک BIO) و ۷ اسپک استاندارد برای بخش B2B و صادرات عمده'
                  : (typeof profile?.sku_count_note === 'string' && profile.sku_count_note) ||
                    fallbackStatic?.research?.brandProfile?.skuCountNote,
              species: speciesArray,
              productCuts: cutsArray,
              onlineStores: Array.isArray(profile?.online_stores)
                ? (profile?.online_stores as string[])
                : fallbackStatic?.research?.brandProfile?.onlineStores || [],
              hasOwnOnlineStore:
                typeof profile?.has_own_online_store === 'boolean'
                  ? profile.has_own_online_store
                  : fallbackStatic?.research?.brandProfile?.hasOwnOnlineStore,
              ownStoreNote:
                (typeof profile?.own_store_note === 'string' && profile.own_store_note) ||
                fallbackStatic?.research?.brandProfile?.ownStoreNote,
            },
            visualIdentity: {
              website: String(
                vis?.website ||
                  c.official_website ||
                  fallbackStatic?.research?.visualIdentity.website ||
                  fallbackStatic?.officialWebsite ||
                  ''
              ),
              socialMedia: String(
                vis?.social_media_summary || fallbackStatic?.research?.visualIdentity.socialMedia || ''
              ),
              logoMark: String(
                vis?.logo_mark || fallbackStatic?.research?.visualIdentity.logoMark || ''
              ),
              logoUrl: String(
                vis?.logo_url || c.logo_url || fallbackStatic?.logoUrl || ''
              ),
              brandColors: String(
                vis?.brand_colors_summary || fallbackStatic?.research?.visualIdentity.brandColors || ''
              ),
              logoNotes: String(
                vis?.logo_notes || fallbackStatic?.research?.visualIdentity.logoNotes || ''
              ),
              swatches:
                (swatchesByComp.get(id) || []).length > 0
                  ? (swatchesByComp.get(id) || []).map((sw: Record<string, unknown>) => ({
                      hex: String(sw.hex_code || '#000000'),
                      name: String(sw.color_name || ''),
                    }))
                  : fallbackStatic?.research?.visualIdentity.swatches,
              socialLinks:
                (socialsByComp.get(id) || []).length > 0
                  ? (socialsByComp.get(id) || []).map((sl: Record<string, unknown>) => ({
                      platform: (['website', 'instagram', 'linkedin', 'facebook', 'other'].includes(
                        String(sl.platform)
                      )
                        ? sl.platform
                        : 'other') as 'website' | 'instagram' | 'linkedin' | 'facebook' | 'other',
                      label: String(sl.label || ''),
                      url: String(sl.url || ''),
                    }))
                  : fallbackStatic?.research?.visualIdentity.socialLinks,
              identityChanges:
                identityChanges.length > 0
                  ? identityChanges
                  : fallbackStatic?.research?.visualIdentity.identityChanges,
            },
            packaging: {
              format: String(
                pkgOver?.format_summary || fallbackStatic?.research?.packaging.format || ''
              ),
              designNotes: String(
                pkgOver?.design_notes || fallbackStatic?.research?.packaging.designNotes || ''
              ),
              weightRange: String(
                pkgOver?.weight_range_summary || fallbackStatic?.research?.packaging.weightRange || ''
              ),
              labelSpecs: Array.isArray(pkgOver?.label_specs)
                ? (pkgOver?.label_specs as string[])
                : fallbackStatic?.research?.packaging.labelSpecs,
              packagingTypes:
                (pkgTypesByComp.get(id) || []).length > 0
                  ? (pkgTypesByComp.get(id) || []).map((pt: Record<string, unknown>) => ({
                      name: String(pt.name || ''),
                      weightRange: typeof pt.weight_range === 'string' ? pt.weight_range : undefined,
                      description: String(pt.description || ''),
                      imageUrl:
                        typeof pt.image_url === 'string'
                          ? localizeCromarisAssetUrl(pt.image_url)
                          : undefined,
                    }))
                  : fallbackStatic?.research?.packaging.packagingTypes,
              gallery:
                (mediaByComp.get(id) || []).length > 0
                  ? (mediaByComp.get(id) || []).map((m: Record<string, unknown>) => ({
                      id: String(m.id || ''),
                      title: String(m.title || ''),
                      caption: typeof m.caption === 'string' ? m.caption : undefined,
                      imageUrl: localizeCromarisAssetUrl(String(m.image_url || '')),
                    }))
                  : fallbackStatic?.research?.packaging.gallery,
            },
            packagingTech: {
              technology: String(
                pkgTech?.technology_summary || fallbackStatic?.research?.packagingTech.technology || ''
              ),
              shelfLife: String(
                pkgTech?.shelf_life_summary || fallbackStatic?.research?.packagingTech.shelfLife || ''
              ),
              chilledShelfLife:
                typeof pkgTech?.chilled_shelf_life === 'string'
                  ? pkgTech.chilled_shelf_life
                  : undefined,
              frozenShelfLife:
                typeof pkgTech?.frozen_shelf_life === 'string'
                  ? pkgTech.frozen_shelf_life
                  : undefined,
              storageCondition: String(
                pkgTech?.storage_condition ||
                  fallbackStatic?.research?.packagingTech.storageCondition ||
                  ''
              ),
              trayMaterial:
                typeof pkgTech?.tray_material === 'string'
                  ? pkgTech.tray_material
                  : fallbackStatic?.research?.packagingTech.trayMaterial,
              traceability:
                typeof pkgTech?.traceability_summary === 'string'
                  ? pkgTech.traceability_summary
                  : fallbackStatic?.research?.packagingTech.traceability,
              notes: String(
                pkgTech?.notes || fallbackStatic?.research?.packagingTech.notes || ''
              ),
              technologies:
                (techItemsByComp.get(id) || []).length > 0
                  ? (techItemsByComp.get(id) || []).map((t: Record<string, unknown>) => ({
                      name: String(t.name || ''),
                      description: String(t.description || ''),
                    }))
                  : fallbackStatic?.research?.packagingTech.technologies,
              techChanges:
                techChanges.length > 0
                  ? techChanges
                  : fallbackStatic?.research?.packagingTech.techChanges,
            },
            newProducts:
              (launchesByComp.get(id) || []).length > 0
                ? (launchesByComp.get(id) || []).map((np: Record<string, unknown>) => ({
                    id: String(np.id || ''),
                    name: String(np.name || ''),
                    category: String(np.category || ''),
                    launchDate: String(np.launch_date || ''),
                    monitoringCycle:
                      typeof np.monitoring_cycle === 'string' ? np.monitoring_cycle : undefined,
                    isAddedInLatestCycle: Boolean(np.is_added_in_latest_cycle),
                    market: typeof np.market === 'string' ? np.market : undefined,
                    notes: String(np.notes || ''),
                    imageUrl:
                      typeof np.image_url === 'string'
                        ? localizeCromarisAssetUrl(np.image_url)
                        : undefined,
                  }))
                : fallbackStatic?.research?.newProducts || [],
            marketPosition: profile
              ? {
                  annualVolume: String(profile.annual_volume || ''),
                  marketShare: String(profile.market_share || ''),
                  farmingOrigins: String(profile.farming_origins || ''),
                  targetMarkets: String(profile.target_markets || ''),
                  channels: Array.isArray(profile.channels) ? (profile.channels as string[]) : [],
                  salesRatio:
                    brandRatios?.salesRatio ||
                    fallbackStatic?.research?.marketPosition?.salesRatio,
                  exportDomesticRatio:
                    brandRatios?.exportDomesticRatio ||
                    fallbackStatic?.research?.marketPosition?.exportDomesticRatio,
                  certifications: Array.isArray(profile.certifications)
                    ? (profile.certifications as string[])
                    : [],
                  swot: {
                    strengths: Array.isArray(profile.swot_strengths)
                      ? (profile.swot_strengths as string[])
                      : [],
                    weaknesses: Array.isArray(profile.swot_weaknesses)
                      ? (profile.swot_weaknesses as string[])
                      : [],
                    opportunities: Array.isArray(profile.swot_opportunities)
                      ? (profile.swot_opportunities as string[])
                      : [],
                    threats: Array.isArray(profile.swot_threats)
                      ? (profile.swot_threats as string[])
                      : [],
                  },
                }
              : fallbackStatic?.research?.marketPosition ||
                (brandRatios
                  ? {
                      ...createEmptyResearch().marketPosition!,
                      salesRatio: brandRatios.salesRatio,
                      exportDomesticRatio: brandRatios.exportDomesticRatio,
                    }
                  : undefined),
          };
        } else if (brandRatios) {
          const baseResearch = research ? { ...research } : createEmptyResearch();
          baseResearch.marketPosition = {
            ...(baseResearch.marketPosition || createEmptyResearch().marketPosition!),
            salesRatio:
              baseResearch.marketPosition?.salesRatio || brandRatios.salesRatio,
            exportDomesticRatio:
              baseResearch.marketPosition?.exportDomesticRatio ||
              brandRatios.exportDomesticRatio,
          };
          research = baseResearch;
        }

        const consumerSkus: ConsumerSkuRecord[] = skusRaw.map((s: Record<string, unknown>) => {
          const skuSlug = String(s.sku_slug || '');
          return {
            id: String(s.id || ''),
            competitorId: id,
            marketCountry: String(s.market_country || ''),
            brandLine: typeof s.brand_line === 'string' ? s.brand_line : null,
            skuSlug,
            productName: String(s.product_name || ''),
            productNameFa:
              typeof s.product_name_fa === 'string' && s.product_name_fa
                ? s.product_name_fa
                : id === 12
                  ? MOWI_SKU_FA_NAMES[skuSlug] ?? null
                  : null,
            category: typeof s.category === 'string' ? s.category : null,
            speciesCommon: typeof s.species_common === 'string' ? s.species_common : null,
            speciesScientific: typeof s.species_scientific === 'string' ? s.species_scientific : null,
            farmedOrWild: typeof s.farmed_or_wild === 'string' ? s.farmed_or_wild : null,
            productFormat: typeof s.product_format === 'string' ? s.product_format : null,
            freshOrFrozen:
              id === 12 && MOWI_FRESH_OR_FROZEN_OVERRIDES[skuSlug]
                ? MOWI_FRESH_OR_FROZEN_OVERRIDES[skuSlug]
                : typeof s.fresh_or_frozen === 'string'
                  ? s.fresh_or_frozen
                  : null,
            weightGrams:
              id === 9 && (skuSlug === 'eu-map-seabass-fillets' || skuSlug === 'eu-map-seabream-fillets')
                ? 200
                : s.weight_grams !== null && s.weight_grams !== undefined
                  ? Number(s.weight_grams)
                  : null,
            originalWeightValue:
              id === 9 && (skuSlug === 'eu-map-seabass-fillets' || skuSlug === 'eu-map-seabream-fillets')
                ? 200
                : s.original_weight_value !== null && s.original_weight_value !== undefined
                  ? Number(s.original_weight_value)
                  : null,
            originalWeightUnit:
              id === 9 && (skuSlug === 'eu-map-seabass-fillets' || skuSlug === 'eu-map-seabream-fillets')
                ? 'g'
                : typeof s.original_weight_unit === 'string'
                  ? s.original_weight_unit
                  : null,
            servingsCount:
              s.servings_count !== null && s.servings_count !== undefined ? Number(s.servings_count) : null,
            ingredientsText: typeof s.ingredients_text === 'string' ? s.ingredients_text : null,
            nutritionSummary: typeof s.nutrition_summary === 'string' ? s.nutrition_summary : null,
            cookingInstructions: typeof s.cooking_instructions === 'string' ? s.cooking_instructions : null,
            originText: typeof s.origin_text === 'string' ? s.origin_text : null,
            explicitSkuPackaging:
              typeof s.explicit_sku_packaging === 'string' ? s.explicit_sku_packaging : null,
            explicitShelfLifeDays:
              s.explicit_shelf_life_days !== null && s.explicit_shelf_life_days !== undefined
                ? Number(s.explicit_shelf_life_days)
                : null,
            certifications: Array.isArray(s.certifications) ? (s.certifications as string[]) : [],
            officialProductUrl:
              typeof s.official_product_url === 'string' ? s.official_product_url : null,
            imageUrl:
              typeof s.image_url === 'string' && s.image_url
                ? localizeCromarisAssetUrl(s.image_url)
                : id === 12
                  ? MOWI_VERIFIED_SKU_IMAGES[skuSlug] ?? null
                  : null,
            evidenceExcerpt: typeof s.evidence_excerpt === 'string' ? s.evidence_excerpt : null,
            auditNotes: typeof s.audit_notes === 'string' ? s.audit_notes : null,
            verificationStatus: (s.verification_status || 'uncertain') as VerificationStatus,
            isActiveOnOfficialSite: Boolean(s.is_active_on_official_site),
            isAddedInLatestCycle:
              typeof s.is_added_in_latest_cycle === 'boolean'
                ? s.is_added_in_latest_cycle
                : Boolean(id === 12 && MOWI_NEW_CYCLE_SKUS[skuSlug]),
            addedDate:
              typeof s.added_date === 'string' && s.added_date
                ? s.added_date
                : id === 12 && MOWI_NEW_CYCLE_SKUS[skuSlug]
                  ? MOWI_NEW_CYCLE_SKUS[skuSlug].addedDate
                  : null,
            monitoringCycle:
              typeof s.monitoring_cycle === 'string' && s.monitoring_cycle
                ? s.monitoring_cycle
                : id === 12 && MOWI_NEW_CYCLE_SKUS[skuSlug]
                  ? MOWI_NEW_CYCLE_SKUS[skuSlug].monitoringCycle
                  : null,
            gtinBarcode:
              (typeof s.gtin_barcode === 'string' && s.gtin_barcode) ||
              (id === 9 ? CROMARIS_GTIN_MAP[skuSlug] ?? null : null),
          };
        });

        const b2bSpecs: B2bProductSpecRecord[] = b2bRaw.map((b: Record<string, unknown>) => ({
          id: String(b.id || ''),
          competitorId: id,
          businessSegment: String(b.business_segment || ''),
          specName: String(b.spec_name || ''),
          speciesCommon: typeof b.species_common === 'string' ? b.species_common : null,
          speciesScientific: typeof b.species_scientific === 'string' ? b.species_scientific : null,
          conditionFreshFrozen:
            typeof b.condition_fresh_frozen === 'string' ? b.condition_fresh_frozen : null,
          sizeGradeRange: typeof b.size_grade_range === 'string' ? b.size_grade_range : null,
          trimAndCutSpecs: typeof b.trim_and_cut_specs === 'string' ? b.trim_and_cut_specs : null,
          shelfLifeFreshDays:
            b.shelf_life_fresh_days !== null && b.shelf_life_fresh_days !== undefined
              ? Number(b.shelf_life_fresh_days)
              : null,
          shelfLifeMapDays:
            b.shelf_life_map_days !== null && b.shelf_life_map_days !== undefined
              ? Number(b.shelf_life_map_days)
              : null,
          shelfLifeFrozenMonths:
            b.shelf_life_frozen_months !== null && b.shelf_life_frozen_months !== undefined
              ? Number(b.shelf_life_frozen_months)
              : null,
          packagingFormats: Array.isArray(b.packaging_formats) ? (b.packaging_formats as string[]) : [],
          origins: Array.isArray(b.origins) ? (b.origins as string[]) : [],
          certifications: Array.isArray(b.certifications) ? (b.certifications as string[]) : [],
          sourceUrl: String(b.source_url || ''),
          evidenceExcerpt: typeof b.evidence_excerpt === 'string' ? b.evidence_excerpt : null,
          verificationStatus: (b.verification_status || 'verified') as VerificationStatus,
        }));

        const companyPolicies: CompanyPackagingPolicyRecord[] = policyRaw.map(
          (p: Record<string, unknown>) => ({
            id: String(p.id || ''),
            competitorId: id,
            policyTitle: String(p.policy_title || ''),
            policyScope: String(p.policy_scope || ''),
            effectiveOrUpdatedDate:
              typeof p.effective_or_updated_date === 'string' ? p.effective_or_updated_date : null,
            targetYear:
              p.target_year !== null && p.target_year !== undefined ? Number(p.target_year) : null,
            targetMetrics:
              p.target_metrics && typeof p.target_metrics === 'object'
                ? (p.target_metrics as Record<string, unknown>)
                : {},
            summaryText: String(p.summary_text || ''),
            sourceUrl: String(p.source_url || ''),
            verificationStatus: (p.verification_status || 'verified') as VerificationStatus,
            conflictNote: typeof p.conflict_note === 'string' ? p.conflict_note : null,
          })
        );

        const sources: SourceDirectoryRecord[] = sourcesRaw.map((sr: Record<string, unknown>) => ({
          id: String(sr.id || ''),
          competitorId: id,
          sourceTitle: String(sr.source_title || ''),
          sourceUrl: String(sr.source_url || ''),
          sourceType: String(sr.source_type || ''),
          ownership: (sr.ownership === 'official' ? 'official' : 'third_party') as
            | 'official'
            | 'third_party',
          countryLanguage: String(sr.country_language || ''),
          informationAvailable:
            typeof sr.information_available === 'string' ? sr.information_available : null,
          accessibilityStatus: String(sr.accessibility_status || ''),
          isAutomatable: Boolean(sr.is_automatable),
          researchPriority: (['high', 'medium', 'low'].includes(String(sr.research_priority))
            ? sr.research_priority
            : 'medium') as 'high' | 'medium' | 'low',
          lastCheckedAt: String(sr.last_checked_at || ''),
        }));

        const pdfs: SourcePdfRecord[] = pdfsRaw.map((pf: Record<string, unknown>) => ({
          id: String(pf.id || ''),
          competitorId: id,
          documentTitle: String(pf.document_title || ''),
          pdfUrl: String(pf.pdf_url || ''),
          pageCount: pf.page_count !== null && pf.page_count !== undefined ? Number(pf.page_count) : null,
          fileSizeBytes:
            pf.file_size_bytes !== null && pf.file_size_bytes !== undefined
              ? Number(pf.file_size_bytes)
              : null,
          relevantSections:
            typeof pf.relevant_sections === 'string' ? pf.relevant_sections : null,
          publicationDate:
            typeof pf.publication_date === 'string' ? pf.publication_date : null,
          extractedSummary:
            typeof pf.extracted_summary === 'string' ? pf.extracted_summary : null,
        }));

        const changeLogs: BrandChangeLogRecord[] = changeRows.map(
          (cl: Record<string, unknown>) => ({
            id: String(cl.id || ''),
            competitorId: id,
            changeDomain: String(cl.change_domain || 'consumer_sku') as BrandChangeLogRecord['changeDomain'],
            periodLabel: String(cl.period_label || ''),
            monitoringCycle: typeof cl.monitoring_cycle === 'string' ? cl.monitoring_cycle : null,
            title: String(cl.title || ''),
            details: String(cl.details || ''),
            entityRef: typeof cl.entity_ref === 'string' ? cl.entity_ref : null,
            sourceUrl: typeof cl.source_url === 'string' ? cl.source_url : null,
            verificationStatus: (cl.verification_status || 'verified') as VerificationStatus,
            detectedAt: String(cl.detected_at || ''),
          })
        );

        const marketProducts =
          (latestPricesByComp.get(id) || []).length > 0
            ? latestPricesByComp.get(id)
            : fallbackStatic?.marketProducts;

        return {
          id,
          name: String(c.name || fallbackStatic?.name || ''),
          country: String(c.country || fallbackStatic?.country || '')
            .replace(/\s*\(زیرمجموعه.*?\)/g, '')
            .trim(),
          group: String(c.category_group || fallbackStatic?.group || ''),
          pri: String(c.priority || fallbackStatic?.pri || 'اول'),
          status: String(c.review_status || fallbackStatic?.status || 'بررسی نشده'),
          note: String(c.note || fallbackStatic?.note || ''),
          logoUrl:
            typeof c.logo_url === 'string' && c.logo_url ? c.logo_url : fallbackStatic?.logoUrl,
          lastUpdated:
            formatPersianDateLabel(typeof c.last_updated === 'string' ? c.last_updated : null) ||
            fallbackStatic?.lastUpdated,
          marketProducts,
          research,
          intelligence: {
            consumerSkus,
            b2bSpecs,
            companyPolicies,
            sources,
            pdfs,
            changeLogs,
            productChangesSummaryFa:
              typeof profile?.product_changes_summary_fa === 'string'
                ? profile.product_changes_summary_fa
                : null,
            productChangesCycleLabel:
              typeof profile?.product_changes_cycle_label === 'string'
                ? profile.product_changes_cycle_label
                : null,
          },
        };
      }
    );

    const recentRuns: ScrapeRunSummary[] = (runsRes.data || []).map((r: Record<string, unknown>) => ({
      id: String(r.id || ''),
      triggerType: String(r.trigger_type || 'manual_ui') as ScrapeRunSummary['triggerType'],
      status: String(r.status || 'succeeded') as ScrapeRunSummary['status'],
      targetScope: String(r.target_scope || 'all'),
      startedAt: String(r.started_at || ''),
      completedAt: typeof r.completed_at === 'string' ? r.completed_at : null,
      brandsProcessed: Number(r.brands_processed || 0),
      skusUpdated: Number(r.skus_updated || 0),
      pricesCaptured: Number(r.prices_captured || 0),
      changesDetected: Number(r.changes_detected || 0),
      triggeredBy: typeof r.triggered_by === 'string' ? r.triggered_by : null,
    }));

    // Combine Barramundi baseline prices (not yet in retail_price_snapshots) with live Supabase prices
    const combinedPrices: ExtendedPriceRow[] = [...allDbPriceRows, ...INITIAL_PRICES];

    return {
      mode: 'supabase',
      supabaseConfigured: true,
      supabaseTablesReady: true,
      competitors: enrichedCompetitors,
      prices: combinedPrices,
      recentRuns,
      weeklyScheduleCron: WEEKLY_SCHEDULE_CRON,
    };
  } catch {
    return {
      mode: 'fallback',
      supabaseConfigured: configured,
      supabaseTablesReady: false,
      competitors: INITIAL_COMPETITORS,
      prices: INITIAL_PRICES,
      recentRuns: [],
      weeklyScheduleCron: WEEKLY_SCHEDULE_CRON,
    };
  }
}

export async function saveCompetitorPatchToDb(
  competitorId: number,
  patch: Partial<Competitor>
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (!sb) return false;

  const nowIso = new Date().toISOString();
  const updateFields: Record<string, unknown> = {
    updated_at: nowIso,
    last_updated: nowIso,
  };
  if (typeof patch.status === 'string') updateFields.review_status = patch.status;
  if (typeof patch.note === 'string') updateFields.note = patch.note;
  if (typeof patch.name === 'string') updateFields.name = patch.name;
  if (typeof patch.country === 'string') updateFields.country = patch.country;
  if (typeof patch.group === 'string') updateFields.category_group = patch.group;
  if (typeof patch.pri === 'string') updateFields.priority = patch.pri;
  if (typeof patch.logoUrl === 'string') updateFields.logo_url = patch.logoUrl;

  const { error: compErr } = await sb
    .from('competitors')
    .update(updateFields)
    .eq('id', competitorId);

  if (compErr) return false;

  if (patch.research) {
    const r = patch.research;
    if (r.visualIdentity) {
      await sb.from('competitor_visual_identities').upsert(
        {
          competitor_id: competitorId,
          website: r.visualIdentity.website || null,
          social_media_summary: r.visualIdentity.socialMedia || null,
          logo_mark: r.visualIdentity.logoMark || null,
          logo_url: r.visualIdentity.logoUrl || null,
          brand_colors_summary: r.visualIdentity.brandColors || null,
          logo_notes: r.visualIdentity.logoNotes || null,
          updated_at: nowIso,
        },
        { onConflict: 'competitor_id' }
      );
      if (Array.isArray(r.visualIdentity.swatches)) {
        await sb.from('competitor_color_swatches').delete().eq('competitor_id', competitorId);
        if (r.visualIdentity.swatches.length > 0) {
          await sb.from('competitor_color_swatches').insert(
            r.visualIdentity.swatches.map((sw, idx) => ({
              competitor_id: competitorId,
              hex_code: sw.hex,
              color_name: sw.name,
              sort_order: idx + 1,
            }))
          );
        }
      }
    }

    if (r.marketPosition || r.brandProfile) {
      const mp = r.marketPosition;
      const bp = r.brandProfile;
      await sb.from('competitor_market_profiles').upsert(
        {
          competitor_id: competitorId,
          sku_count_label: bp?.skuCountLabel || null,
          sku_count_note: bp?.skuCountNote || null,
          species: (bp?.species || []).map((s) => ({ common: s })),
          product_cuts: bp?.productCuts || [],
          online_stores: bp?.onlineStores || [],
          has_own_online_store: Boolean(bp?.hasOwnOnlineStore),
          own_store_note: bp?.ownStoreNote || null,
          annual_volume: mp?.annualVolume || null,
          market_share: mp?.marketShare || null,
          farming_origins: mp?.farmingOrigins || null,
          target_markets: mp?.targetMarkets || null,
          channels: mp?.channels || [],
          certifications: mp?.certifications || [],
          swot_strengths: mp?.swot?.strengths || [],
          swot_weaknesses: mp?.swot?.weaknesses || [],
          swot_opportunities: mp?.swot?.opportunities || [],
          swot_threats: mp?.swot?.threats || [],
          updated_at: nowIso,
        },
        { onConflict: 'competitor_id' }
      );
    }

    if (r.packaging) {
      await sb.from('competitor_packaging_overview').upsert(
        {
          competitor_id: competitorId,
          format_summary: r.packaging.format || null,
          design_notes: r.packaging.designNotes || null,
          weight_range_summary: r.packaging.weightRange || null,
          label_specs: r.packaging.labelSpecs || [],
          updated_at: nowIso,
        },
        { onConflict: 'competitor_id' }
      );
    }

    if (r.packagingTech) {
      await sb.from('competitor_packaging_tech').upsert(
        {
          competitor_id: competitorId,
          technology_summary: r.packagingTech.technology || null,
          shelf_life_summary: r.packagingTech.shelfLife || null,
          chilled_shelf_life: r.packagingTech.chilledShelfLife || null,
          frozen_shelf_life: r.packagingTech.frozenShelfLife || null,
          storage_condition: r.packagingTech.storageCondition || null,
          tray_material: r.packagingTech.trayMaterial || null,
          traceability_summary: r.packagingTech.traceability || null,
          notes: r.packagingTech.notes || null,
          updated_at: nowIso,
        },
        { onConflict: 'competitor_id' }
      );
    }

    await sb.from('brand_change_logs').insert({
      competitor_id: competitorId,
      change_domain: 'market_position',
      period_label: nowIso.slice(0, 10),
      monitoring_cycle: `Manual-Edit-${nowIso.slice(0, 10)}`,
      title: 'ویرایش دستی پروفایل رقیب از داشبورد',
      details: 'اطلاعات رقیب از طریق فرم داشبورد به‌روزرسانی و در Supabase ذخیره شد.',
      verification_status: 'verified',
    });
  }

  return true;
}
