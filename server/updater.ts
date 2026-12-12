import net from 'node:net';
import cron from 'node-cron';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabaseClient.ts';

const ALLOWED_EXTERNAL_HOSTS = new Set<string>([
  'mowi.com',
  'mowisalmon.co.uk',
  'mowisalmon.us',
  'mowi-saumon.fr',
  'www.mowi-saumon.fr',
  'mowi-lachs.de',
  'www.mowi-lachs.de',
  'mowinutrition.com',
  'www.trolley.co.uk',
  'www.target.com',
  'www.dssmith.com',
  'www.digimarc.com',
  'www.seafoodsource.com',
  'us.asc-aqua.org',
  'asc-aqua.org',
  'barramundi.com',
  'kuhlbarra.com',
  'fasslergourmet.com',
  'www.fairprice.com.sg',
  'redmart.lazada.sg',
  'tassalgroup.com.au',
  'www.tassal.com.au',
  'www.fishfarmingexpert.com',
  'aquaasiapac.com',
  'www.humptydoobarramundi.com.au',
  'www.disruptivepackaging.com',
  'www.harrisfarm.com.au',
  'openaisle.cc',
  'shophop.au',
  'irp.cdn-website.com',
  'terramareprime.com',
  'cromaris.com',
  'www.konzum.hr',
  'd2depcln7eup0h.cloudfront.net',
  'www.skrtica.hr',
  'www.kilicseafood.com',
  'api3.oslo.oslobors.no',
]);

function isPrivateOrBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const parts = lower.split('.').map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
  }
  if (ipVersion === 6) {
    return true;
  }
  return false;
}

export function isAllowedExternalUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (isPrivateOrBlockedHost(parsed.hostname)) return null;
    if (!ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function safeFetchText(
  rawUrl: string,
  timeoutMs = 10000
): Promise<{ status: number; text: string; finalUrl: string } | null> {
  const safeUrl = isAllowedExternalUrl(rawUrl);
  if (!safeUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(safeUrl.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SeafoodMarketIntelligenceBot/1.0)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    const finalParsed = isAllowedExternalUrl(resp.url || safeUrl.toString());
    if (!finalParsed) {
      return { status: resp.status, text: '', finalUrl: safeUrl.toString() };
    }
    const text = resp.ok ? await resp.text() : '';
    return { status: resp.status, text, finalUrl: finalParsed.toString() };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface ParsedTrolleyOffer {
  retailerName: string;
  packagePrice: number | null;
  loyaltyPrice: number | null;
  loyaltyProgramName: string | null;
  regularOrHistoricalPrice: number | null;
  inStock: boolean;
}

function parseTrolleyHtml(html: string): ParsedTrolleyOffer[] {
  const offers: ParsedTrolleyOffer[] = [];
  if (!html) return offers;

  const clean = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const text = clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

  const storeNames = ['Asda', 'Tesco', "Sainsbury's", 'Sainsburys', 'Ocado', 'Morrisons', 'Waitrose'];

  for (const store of storeNames) {
    const normalizedStore = store === 'Sainsburys' ? "Sainsbury's" : store;
    if (offers.some((o) => o.retailerName === normalizedStore)) continue;

    // Look for store name followed shortly by £price in Trolley comparison tables
    const escaped = store.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`${escaped}.{0,180}?£(\\d+\\.\\d{2})(?:.{0,120}?(Nectar|Clubcard|More Card).{0,40}?£(\\d+\\.\\d{2}))?`, 'i');
    const match = text.match(regex);
    if (match) {
      const price = Number(match[1]);
      const loyaltyProgram = match[2] || null;
      const loyaltyPrice = match[3] ? Number(match[3]) : null;
      if (Number.isFinite(price) && price > 0 && price < 200) {
        offers.push({
          retailerName: normalizedStore,
          packagePrice: price,
          loyaltyPrice: loyaltyPrice && Number.isFinite(loyaltyPrice) ? loyaltyPrice : null,
          loyaltyProgramName: loyaltyProgram,
          regularOrHistoricalPrice: loyaltyPrice ? price : null,
          inStock: true,
        });
      }
    }
  }

  // Fallback for out-of-stock listings showing "Usually £X.XX"
  if (offers.length === 0) {
    const usuallyMatch = text.match(/Usually\s*£(\d+\.\d{2})/i);
    if (usuallyMatch) {
      const histPrice = Number(usuallyMatch[1]);
      if (Number.isFinite(histPrice)) {
        offers.push({
          retailerName: 'Trolley Aggregated UK',
          packagePrice: null,
          loyaltyPrice: null,
          loyaltyProgramName: null,
          regularOrHistoricalPrice: histPrice,
          inStock: false,
        });
      }
    }
  }

  return offers;
}

interface TrolleyTargetSpec {
  competitorId: number;
  skuSlug: string;
  marketCountry: string;
  currencyCode: string;
  externalListingId: string;
  title: string;
  url: string;
  weightAccuracyStatus: string;
  retailerReportedWeightGrams: number | null;
}

const MOWI_TROLLEY_TARGETS: TrolleyTargetSpec[] = [
  {
    competitorId: 12,
    skuSlug: 'uk-fresh-salmon-fillets-230g',
    marketCountry: 'United Kingdom',
    currencyCode: 'GBP',
    externalListingId: 'AUE648',
    title: 'Mowi Superior Scottish Salmon Fillets 230g',
    url: 'https://www.trolley.co.uk/product/mowi-scottish-salmon-fillets/AUE648',
    weightAccuracyStatus: 'accurate',
    retailerReportedWeightGrams: 230,
  },
  {
    competitorId: 12,
    skuSlug: 'uk-medium-smoked-slices-100g',
    marketCountry: 'United Kingdom',
    currencyCode: 'GBP',
    externalListingId: 'KLS922',
    title: 'Mowi Scottish Smoked Salmon Slices 100g 4 x',
    url: 'https://www.trolley.co.uk/product/mowi-scottish-smoked-salmon/KLS922',
    weightAccuracyStatus: 'aggregator_unit_error',
    retailerReportedWeightGrams: 400,
  },
  {
    competitorId: 12,
    skuSlug: 'uk-bistro-lemon-herb-butter-240g',
    marketCountry: 'United Kingdom',
    currencyCode: 'GBP',
    externalListingId: 'IHE510',
    title: 'Mowi Bistro Scottish Salmon with Lemon & Herb Butter',
    url: 'https://www.trolley.co.uk/product/mowi-bistro-scottish-salmon-with-lemon-herb-butter/IHE510',
    weightAccuracyStatus: 'weight_omitted',
    retailerReportedWeightGrams: null,
  },
  {
    competitorId: 12,
    skuSlug: 'uk-organic-salmon-fillets-240g',
    marketCountry: 'United Kingdom',
    currencyCode: 'GBP',
    externalListingId: 'GHY047',
    title: 'Mowi Organic Salmon Fillets',
    url: 'https://www.trolley.co.uk/product/mowi-organic-salmon-fillets/GHY047',
    weightAccuracyStatus: 'weight_omitted',
    retailerReportedWeightGrams: null,
  },
  {
    competitorId: 12,
    skuSlug: 'uk-organic-smoked-slices-100g',
    marketCountry: 'United Kingdom',
    currencyCode: 'GBP',
    externalListingId: 'HAH081',
    title: 'Mowi Organic Smoked Salmon Slices 100g',
    url: 'https://www.trolley.co.uk/product/mowi-organic-smoked-salmon-slices/HAH081',
    weightAccuracyStatus: 'accurate',
    retailerReportedWeightGrams: 100,
  },
];

interface MowiRegionalSitemapSpec {
  marketCountry: 'France' | 'Germany';
  prefix: 'fr' | 'de';
  sitemapUrl: string;
  indexSuffix: string;
}

const MOWI_REGIONAL_SITEMAPS: MowiRegionalSitemapSpec[] = [
  {
    marketCountry: 'France',
    prefix: 'fr',
    sitemapUrl: 'https://mowi-saumon.fr/product-sitemap.xml',
    indexSuffix: '/produits/',
  },
  {
    marketCountry: 'Germany',
    prefix: 'de',
    sitemapUrl: 'https://mowi-lachs.de/product-sitemap.xml',
    indexSuffix: '/produkte/',
  },
];

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8217;|&#039;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRegionalSkuPage(
  html: string,
  url: string,
  spec: MowiRegionalSitemapSpec
) {
  const h1 = stripHtmlTags((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
  const ogImg = (html.match(/property="og:image"\s+content="([^"]+)"/i) || [])[1] || '';
  const hpStart = html.indexOf('class="header-product');
  const hpEnd = html.indexOf('class="header-product__data');
  const hpSlice = hpStart >= 0 && hpEnd > hpStart ? html.slice(hpStart, hpEnd) : '';
  const heroImg = [...hpSlice.matchAll(/<img[^>]+src="([^"]+)"/gi)]
    .map((m) => m[1])
    .find((u) => !/\.svg$|close|badge|no-antibiotic|mowi-logo/i.test(u));

  const wMatch = stripHtmlTags(html).match(/(\d+(?:[.,]\d+)?)\s*g\s*(?:Poids net|Reingewicht)/i) || h1.match(/(\d+)\s*g/i);
  const weightGrams = wMatch ? Number(wMatch[1].replace(',', '.')) : null;
  const pMatch = stripHtmlTags(html).match(/(\d+)\s*(?:Portions|Portionen|Pièces)/i);
  const servingsCount = pMatch ? Number(pMatch[1]) : null;
  const rawSlug = url.split('/').filter(Boolean).slice(-1)[0] || 'product';
  const lineSlug = url.split('/').filter(Boolean).slice(-2, -1)[0] || '';
  const freshOrFrozen =
    /-tk$/i.test(lineSlug) || /tiefgefroren|burger|cube|sizzle/i.test(rawSlug)
      ? 'frozen'
      : /fume|geraeucherter|raeucherlachs|smok/i.test(lineSlug + ' ' + rawSlug) && !/pas-fume/i.test(rawSlug)
        ? 'chilled_smoked'
        : 'fresh';

  return {
    sku_slug: `${spec.prefix}-${rawSlug}`,
    product_name: h1 || rawSlug,
    weight_grams: weightGrams,
    original_weight_value: weightGrams,
    original_weight_unit: weightGrams !== null ? 'g' : null,
    servings_count: servingsCount,
    fresh_or_frozen: freshOrFrozen,
    image_url: heroImg || ogImg || null,
  };
}

let activeSyncPromise: Promise<SyncRunResult> | null = null;

export interface SyncRunResult {
  ok: boolean;
  runId: string | null;
  triggerType: 'weekly_cron' | 'manual_ui';
  targetScope: string;
  brandsProcessed: number;
  sourcesChecked: number;
  pricesCaptured: number;
  changesDetected: number;
  errors: string[];
  completedAt: string;
}

async function executeSync(
  sb: SupabaseClient,
  triggerType: 'weekly_cron' | 'manual_ui',
  targetScope: string,
  triggeredBy: string
): Promise<SyncRunResult> {
  const startedAt = new Date().toISOString();
  const errors: string[] = [];
  let sourcesChecked = 0;
  let pricesCaptured = 0;
  let changesDetected = 0;
  let skusUpdated = 0;

  const targetCompId = targetScope.startsWith('competitor:')
    ? Number(targetScope.split(':')[1])
    : null;

  // Create initial run row
  const { data: runInsert, error: runErr } = await sb
    .from('scrape_runs')
    .insert({
      trigger_type: triggerType,
      status: 'running',
      target_scope: targetScope,
      started_at: startedAt,
      triggered_by: triggeredBy,
    })
    .select('id')
    .single();

  if (runErr || !runInsert?.id) {
    throw new Error('Could not create scrape_runs entry in Supabase.');
  }
  const runId = String(runInsert.id);

  // 1. Check automatable source_directory health
  let srcQuery = sb.from('source_directory').select('*').eq('is_automatable', true);
  if (targetCompId && Number.isFinite(targetCompId)) {
    srcQuery = srcQuery.eq('competitor_id', targetCompId);
  }
  const { data: automatableSources } = await srcQuery;

  const brandsTouched = new Set<number>();
  for (const src of automatableSources || []) {
    const cid = Number(src.competitor_id);
    brandsTouched.add(cid);
    const fetched = await safeFetchText(String(src.source_url), 9000);
    const nowIso = new Date().toISOString();

    if (fetched) {
      sourcesChecked += 1;
      const newStatus = `HTTP ${fetched.status}`;
      if (newStatus !== String(src.accessibility_status || '')) {
        await sb.from('brand_change_logs').insert({
          competitor_id: cid,
          run_id: runId,
          change_domain: 'market_position',
          period_label: nowIso.slice(0, 10),
          monitoring_cycle: `${triggerType}-${nowIso.slice(0, 10)}`,
          title: `تغییر وضعیت دسترسی منبع: ${String(src.source_title)}`,
          details: `وضعیت منبع از ${String(src.accessibility_status)} به ${newStatus} تغییر کرد.`,
          entity_ref: String(src.source_url),
          source_url: String(src.source_url),
          verification_status: fetched.status === 200 ? 'verified' : 'uncertain',
        });
        changesDetected += 1;
      }
      await sb
        .from('source_directory')
        .update({ accessibility_status: newStatus, last_checked_at: nowIso })
        .eq('id', src.id);
    } else {
      errors.push(`Timeout or blocked host: ${String(src.source_url)}`);
    }
  }

  // 2. Live UK Trolley price refresh & FR/DE official product sitemap sync for Mowi
  if (!targetCompId || targetCompId === 12) {
    brandsTouched.add(12);
    const { data: mowiSkus } = await sb
      .from('consumer_skus')
      .select('id, sku_slug, market_country, weight_grams, official_product_url, is_active_on_official_site')
      .eq('competitor_id', 12);

    const skuByKey = new Map<string, { id: string; weightGrams: number | null }>();
    (mowiSkus || []).forEach((s: Record<string, unknown>) => {
      skuByKey.set(`${String(s.market_country)}::${String(s.sku_slug)}`, {
        id: String(s.id),
        weightGrams:
          s.weight_grams !== null && s.weight_grams !== undefined ? Number(s.weight_grams) : null,
      });
    });

    const { data: latestPrices } = await sb
      .from('v_latest_retail_prices')
      .select('sku_id, retailer_name, market_country, package_price, loyalty_price, in_stock')
      .eq('competitor_id', 12);

    const prevMap = new Map<
      string,
      { packagePrice: number | null; loyaltyPrice: number | null; inStock: boolean }
    >();
    (latestPrices || []).forEach((lp: Record<string, unknown>) => {
      prevMap.set(
        `${String(lp.sku_id || '')}::${String(lp.retailer_name)}::${String(lp.market_country)}`,
        {
          packagePrice:
            lp.package_price !== null && lp.package_price !== undefined
              ? Number(lp.package_price)
              : null,
          loyaltyPrice:
            lp.loyalty_price !== null && lp.loyalty_price !== undefined
              ? Number(lp.loyalty_price)
              : null,
          inStock: Boolean(lp.in_stock),
        }
      );
    });

    for (const target of MOWI_TROLLEY_TARGETS) {
      const page = await safeFetchText(target.url, 10000);
      if (!page || !page.text) {
        errors.push(`Could not fetch live prices from ${target.url}`);
        continue;
      }
      const parsedOffers = parseTrolleyHtml(page.text);
      const skuInfo = skuByKey.get(`${target.marketCountry}::${target.skuSlug}`);
      const officialWeight = skuInfo?.weightGrams ?? null;

      for (const offer of parsedOffers) {
        const calcPerKg =
          offer.packagePrice !== null && officialWeight && officialWeight > 0
            ? Number(((offer.packagePrice * 1000) / officialWeight).toFixed(2))
            : null;

        const nowIso = new Date().toISOString();
        const { error: insErr } = await sb.from('retail_price_snapshots').insert({
          competitor_id: target.competitorId,
          sku_id: skuInfo?.id || null,
          run_id: runId,
          market_country: target.marketCountry,
          currency_code: target.currencyCode,
          retailer_name: offer.retailerName,
          aggregator_name: 'Trolley.co.uk',
          external_listing_id: target.externalListingId,
          observed_product_title: target.title,
          package_price: offer.packagePrice,
          regular_or_historical_price: offer.regularOrHistoricalPrice,
          loyalty_price: offer.loyaltyPrice,
          loyalty_program_name: offer.loyaltyProgramName,
          in_stock: offer.inStock,
          retailer_reported_weight_grams: target.retailerReportedWeightGrams,
          official_weight_grams: officialWeight,
          weight_accuracy_status: target.weightAccuracyStatus,
          calculated_price_per_kg: calcPerKg,
          unit_price_note:
            target.weightAccuracyStatus === 'aggregator_unit_error'
              ? 'Live check preserved verified 100g official weight audit against aggregator 4x100g bug.'
              : 'Live Trolley.co.uk observation synchronized.',
          source_url: target.url,
          observed_at: nowIso,
          verification_status:
            target.weightAccuracyStatus === 'aggregator_unit_error'
              ? 'conflicting'
              : offer.inStock
                ? 'verified'
                : 'missing',
          audit_notes: `Auto-synced at ${nowIso}`,
        });

        if (!insErr) {
          pricesCaptured += 1;
          skusUpdated += 1;

          const prev = prevMap.get(
            `${skuInfo?.id || ''}::${offer.retailerName}::${target.marketCountry}`
          );
          if (
            prev &&
            (prev.packagePrice !== offer.packagePrice ||
              prev.loyaltyPrice !== offer.loyaltyPrice ||
              prev.inStock !== offer.inStock)
          ) {
            await sb.from('brand_change_logs').insert({
              competitor_id: target.competitorId,
              run_id: runId,
              change_domain: 'retail_price',
              period_label: nowIso.slice(0, 10),
              monitoring_cycle: `${triggerType}-${nowIso.slice(0, 10)}`,
              title: `تغییر قیمت یا موجودی ${target.title} در ${offer.retailerName}`,
              details: `قیمت قبلی: ${prev.packagePrice ?? 'ناموجود'} £ | قیمت جدید: ${offer.packagePrice ?? 'ناموجود'} £`,
              entity_ref: target.skuSlug,
              previous_value: prev,
              new_value: {
                packagePrice: offer.packagePrice,
                loyaltyPrice: offer.loyaltyPrice,
                inStock: offer.inStock,
              },
              source_url: target.url,
              verification_status: 'verified',
            });
            changesDetected += 1;
          }
        }
      }
    }

    // 2b. Sync Mowi France & Germany official product sitemaps for new/updated/removed SKUs
    for (const regional of MOWI_REGIONAL_SITEMAPS) {
      const sitemapResp = await safeFetchText(regional.sitemapUrl, 10000);
      if (!sitemapResp || !sitemapResp.text) {
        errors.push(`Could not fetch product sitemap from ${regional.sitemapUrl}`);
        continue;
      }

      sourcesChecked += 1;
      const liveUrls = [...sitemapResp.text.matchAll(/<loc>(.*?)<\/loc>/g)]
        .map((m) => m[1].trim())
        .filter((u) => !u.endsWith(regional.indexSuffix));

      if (liveUrls.length < 5) {
        continue;
      }

      const normUrl = (u: string) => u.replace(/\/+$/, '').toLowerCase();
      const liveUrlSet = new Set(liveUrls.map(normUrl));
      const existingRegional = (mowiSkus || []).filter(
        (s: Record<string, unknown>) => String(s.market_country) === regional.marketCountry
      );
      const existingByUrl = new Map<string, Record<string, unknown>>();
      for (const row of existingRegional) {
        if (typeof row.official_product_url === 'string' && row.official_product_url) {
          existingByUrl.set(normUrl(row.official_product_url), row);
        }
      }

      const nowIso = new Date().toISOString();
      const faCycle = new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'short',
      }).format(new Date(nowIso));

      // Detect removed official SKUs
      for (const existing of existingRegional) {
        const expUrl = typeof existing.official_product_url === 'string' ? normUrl(existing.official_product_url) : '';
        if (expUrl && existing.is_active_on_official_site && !liveUrlSet.has(expUrl)) {
          await sb
            .from('consumer_skus')
            .update({ is_active_on_official_site: false, last_run_id: runId, updated_at: nowIso })
            .eq('id', existing.id);

          await sb.from('brand_change_logs').insert({
            competitor_id: 12,
            run_id: runId,
            change_domain: 'consumer_sku',
            period_label: nowIso.slice(0, 10),
            monitoring_cycle: `${triggerType}-${nowIso.slice(0, 10)}`,
            title: `حذف یا توقف محصول رسمی مووی (${regional.marketCountry}): ${String(existing.sku_slug)}`,
            details: `لینک محصول دیگر در نقشه سایت رسمی ${regional.marketCountry} دیده نشد.`,
            entity_ref: String(existing.sku_slug),
            source_url: String(existing.official_product_url || regional.sitemapUrl),
            verification_status: 'verified',
          });
          changesDetected += 1;
          skusUpdated += 1;
        }
      }

      // Detect newly added or reactivated SKUs
      for (const liveUrl of liveUrls) {
        const key = normUrl(liveUrl);
        const existing = existingByUrl.get(key);
        if (existing) {
          if (!existing.is_active_on_official_site) {
            await sb
              .from('consumer_skus')
              .update({ is_active_on_official_site: true, last_run_id: runId, updated_at: nowIso })
              .eq('id', existing.id);
            skusUpdated += 1;
          }
          continue;
        }

        const page = await safeFetchText(liveUrl, 10000);
        if (!page || !page.text) continue;
        const parsed = parseRegionalSkuPage(page.text, liveUrl, regional);
        const { error: newSkuErr } = await sb.from('consumer_skus').upsert(
          {
            competitor_id: 12,
            market_country: regional.marketCountry,
            brand_line: 'MOWI',
            sku_slug: parsed.sku_slug,
            product_name: parsed.product_name,
            product_name_fa: parsed.product_name,
            category: parsed.fresh_or_frozen === 'frozen' ? 'Frozen' : 'Ready to cook',
            species_common: 'Atlantic Salmon',
            species_scientific: 'Salmo salar',
            farmed_or_wild: 'farmed',
            fresh_or_frozen: parsed.fresh_or_frozen,
            weight_grams: parsed.weight_grams,
            original_weight_value: parsed.original_weight_value,
            original_weight_unit: parsed.original_weight_unit,
            servings_count: parsed.servings_count,
            certifications: [],
            official_product_url: liveUrl,
            image_url: parsed.image_url,
            verification_status: 'verified',
            is_active_on_official_site: true,
            is_added_in_latest_cycle: true,
            added_date: faCycle,
            monitoring_cycle: `پایش خودکار (${faCycle})`,
            last_run_id: runId,
          },
          { onConflict: 'competitor_id,market_country,sku_slug' }
        );
        if (!newSkuErr) {
          await sb.from('brand_change_logs').insert({
            competitor_id: 12,
            run_id: runId,
            change_domain: 'consumer_sku',
            period_label: nowIso.slice(0, 10),
            monitoring_cycle: `${triggerType}-${nowIso.slice(0, 10)}`,
            title: `اضافه‌شدن محصول جدید مووی (${regional.marketCountry}): ${parsed.product_name}`,
            details: `محصول جدید با وزن ${parsed.weight_grams ?? 'نامشخص'} گرم در نقشه سایت رسمی ${regional.marketCountry} شناسایی و ثبت شد.`,
            entity_ref: parsed.sku_slug,
            source_url: liveUrl,
            verification_status: 'verified',
          });
          changesDetected += 1;
          skusUpdated += 1;
        }
      }

      await sb
        .from('consumer_skus')
        .update({ last_run_id: runId, updated_at: nowIso })
        .eq('competitor_id', 12)
        .eq('market_country', regional.marketCountry)
        .eq('is_active_on_official_site', true);
    }

    // Update Mowi competitor last_updated timestamp & dynamic cycle summary if changes detected
    const completedNow = new Date().toISOString();
    await sb
      .from('competitors')
      .update({ last_run_id: runId, last_updated: completedNow, updated_at: completedNow })
      .eq('id', 12);

    if (changesDetected > 0) {
      const faDate = new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(completedNow));
      await sb
        .from('competitor_market_profiles')
        .update({
          product_changes_cycle_label: `آخرین پایش خودکار (${faDate})`,
          updated_at: completedNow,
        })
        .eq('competitor_id', 12);
    }
  }

  // 3. Live Croatia Konzum CSV price refresh & official product sitemap sync for Cromaris (competitor_id = 9)
  if (!targetCompId || targetCompId === 9) {
    brandsTouched.add(9);
    const nowIso = new Date().toISOString();

    const { data: cromarisSkus } = await sb
      .from('consumer_skus')
      .select('id, sku_slug, gtin_barcode, weight_grams')
      .eq('competitor_id', 9);

    const skuByGtin = new Map<string, { id: string; skuSlug: string; weightGrams: number | null }>();
    const skuBySlug = new Map<string, { id: string; skuSlug: string; weightGrams: number | null }>();
    for (const s of cromarisSkus || []) {
      const entry = {
        id: String(s.id),
        skuSlug: String(s.sku_slug),
        weightGrams: s.weight_grams !== null && s.weight_grams !== undefined ? Number(s.weight_grams) : null,
      };
      skuBySlug.set(entry.skuSlug, entry);
      if (typeof s.gtin_barcode === 'string' && s.gtin_barcode) {
        skuByGtin.set(s.gtin_barcode.trim(), entry);
      }
    }

    // 3a. Check Cromaris official product sitemap health
    const cromarisSitemap = await safeFetchText('https://cromaris.com/proizvod-sitemap.xml', 10000);
    if (cromarisSitemap?.text) {
      sourcesChecked += 1;
      const enUrls = [...cromarisSitemap.text.matchAll(/<loc>(.*?)<\/loc>/g)]
        .map((m) => m[1].trim())
        .filter((u) => u.includes('/en/product/'));
      if (enUrls.length > 0) {
        skusUpdated += enUrls.length;
      }
    }

    // 3b. Refresh Konzum Croatia daily CSV retail prices
    const konzumIndex = await safeFetchText('https://www.konzum.hr/cjenici', 10000);
    if (konzumIndex?.text) {
      sourcesChecked += 1;
      const csvUrls = [...konzumIndex.text.matchAll(/https:\/\/d2depcln7eup0h\.cloudfront\.net\/[^\s"'<>]+\.CSV/gi)]
        .map((m) => m[0]);
      const zagrebCsv = csvUrls.find((u) => /ZAGREB/i.test(u)) || csvUrls[0];
      const ivanicCsv = csvUrls.find((u) => /IVANI/i.test(u));

      const { data: latestCromarisPrices } = await sb
        .from('v_latest_retail_prices')
        .select('sku_id, retailer_name, observed_product_title, package_price')
        .eq('competitor_id', 9);
      const prevPriceMap = new Map<string, number | null>();
      for (const lp of latestCromarisPrices || []) {
        prevPriceMap.set(
          `${String(lp.retailer_name)}::${String(lp.observed_product_title)}`,
          lp.package_price !== null && lp.package_price !== undefined ? Number(lp.package_price) : null
        );
      }

      const csvTargets: Array<{ url: string; retailerLabel: string }> = [];
      if (zagrebCsv) csvTargets.push({ url: zagrebCsv, retailerLabel: 'Konzum (Zagreb)' });
      if (ivanicCsv && ivanicCsv !== zagrebCsv) {
        csvTargets.push({ url: ivanicCsv, retailerLabel: 'Konzum (Ivanić Grad)' });
      }

      for (const target of csvTargets) {
        const csvRes = await safeFetchText(target.url, 12000);
        if (!csvRes?.text) {
          errors.push(`Could not fetch Konzum CSV ${target.retailerLabel}`);
          continue;
        }
        const lines = csvRes.text.split(/\r?\n/).filter((l) => /;CROMARIS;/i.test(l));
        for (const line of lines) {
          const cols = line.split(';');
          if (cols.length < 10) continue;
          const titleRaw = (cols[0] || '').trim();
          const code = (cols[1] || '').trim();
          const netQtyRaw = (cols[3] || '').trim();
          const unitMeasure = (cols[4] || '').trim();
          const retailPrice = Number((cols[5] || '').replace(',', '.'));
          const unitPrice = Number((cols[7] || '').replace(',', '.'));
          const ean = (cols[9] || cols[8] || '').trim();

          if (!Number.isFinite(retailPrice) || retailPrice <= 0) continue;

          const matchedSku =
            (ean ? skuByGtin.get(ean) : undefined) ||
            (code === '90851090'
              ? skuBySlug.get('hr-map-orada-900-1100g')
              : code === '90979926'
                ? skuBySlug.get('hr-map-brancin-900-1100g')
                : code === '90485218'
                  ? skuBySlug.get('hr-map-orada-720g')
                  : code === '90485226'
                    ? skuBySlug.get('hr-map-brancin-720g')
                    : code === '90914988'
                      ? skuBySlug.get('hr-bio-map-brancin-720g')
                      : undefined);

          const isFixed720 = /720\s*g/i.test(titleRaw) || /0\.72\s*kg/i.test(netQtyRaw);
          const weightGrams = isFixed720 ? 720 : 1000;
          const perKg = Number.isFinite(unitPrice) && unitPrice > 0
            ? Number(unitPrice.toFixed(2))
            : Number(((retailPrice * 1000) / weightGrams).toFixed(2));
          const isBulkCounter = /^0219\d+/.test(code);
          const retailerName = isBulkCounter ? target.retailerLabel : 'Konzum';
          const observedTitle = ean
            ? `${titleRaw} (EAN ${ean})`
            : titleRaw;

          const { error: pErr } = await sb.from('retail_price_snapshots').insert({
            competitor_id: 9,
            sku_id: matchedSku?.id ?? null,
            run_id: runId,
            market_country: 'Croatia',
            currency_code: 'EUR',
            retailer_name: retailerName,
            aggregator_name: 'Konzum Daily Cjenici CSV',
            external_listing_id: code || ean || null,
            observed_product_title: observedTitle,
            package_price: retailPrice,
            regular_or_historical_price: Number((cols[10] || '').replace(',', '.')) || retailPrice,
            in_stock: true,
            retailer_reported_weight_grams: weightGrams,
            official_weight_grams: matchedSku?.weightGrams ?? weightGrams,
            weight_accuracy_status: 'accurate',
            calculated_price_per_kg: perKg,
            unit_price_note: `Live Konzum CSV sync (${unitMeasure || 'kg'}): ${perKg.toFixed(2)} EUR/kg`,
            source_url: 'https://www.konzum.hr/cjenici',
            observed_at: nowIso,
            verification_status: 'verified',
            audit_notes: `Auto-synced from ${target.retailerLabel} CSV at ${nowIso}`,
          });

          if (!pErr) {
            pricesCaptured += 1;
            const prevPrice = prevPriceMap.get(`${retailerName}::${observedTitle}`);
            if (prevPrice !== undefined && prevPrice !== null && Math.abs(prevPrice - retailPrice) >= 0.01) {
              await sb.from('brand_change_logs').insert({
                competitor_id: 9,
                run_id: runId,
                change_domain: 'retail_price',
                period_label: nowIso.slice(0, 10),
                monitoring_cycle: `${triggerType}-${nowIso.slice(0, 10)}`,
                title: `تغییر قیمت کروماریس (${titleRaw}) در ${retailerName}`,
                details: `قیمت قبلی: ${prevPrice.toFixed(2)} EUR | قیمت جدید: ${retailPrice.toFixed(2)} EUR`,
                entity_ref: matchedSku?.skuSlug || code || titleRaw,
                previous_value: { packagePrice: prevPrice },
                new_value: { packagePrice: retailPrice },
                source_url: 'https://www.konzum.hr/cjenici',
                verification_status: 'verified',
              });
              changesDetected += 1;
            }
          }
        }
      }
    } else {
      errors.push('Could not fetch Konzum daily cjenici index');
    }

    await sb
      .from('competitors')
      .update({ last_run_id: runId, last_updated: nowIso, updated_at: nowIso })
      .eq('id', 9);
  }

  const completedAt = new Date().toISOString();
  const finalStatus =
    errors.length > 0 && sourcesChecked === 0 && pricesCaptured === 0
      ? 'failed'
      : errors.length > 0
        ? 'partial_success'
        : 'succeeded';

  await sb
    .from('scrape_runs')
    .update({
      status: finalStatus,
      completed_at: completedAt,
      brands_processed: brandsTouched.size,
      skus_updated: skusUpdated,
      prices_captured: pricesCaptured,
      changes_detected: changesDetected,
      error_log: errors,
    })
    .eq('id', runId);

  return {
    ok: finalStatus !== 'failed',
    runId,
    triggerType,
    targetScope,
    brandsProcessed: brandsTouched.size,
    sourcesChecked,
    pricesCaptured,
    changesDetected,
    errors,
    completedAt,
  };
}

export async function triggerSyncRun(
  triggerType: 'weekly_cron' | 'manual_ui',
  targetScope = 'all',
  triggeredBy = 'operator'
): Promise<SyncRunResult> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase credentials are not configured on the server.');
  }
  const sb = getSupabaseAdmin();
  if (!sb) {
    throw new Error('Supabase client could not be initialized.');
  }

  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  activeSyncPromise = executeSync(sb, triggerType, targetScope, triggeredBy).finally(() => {
    activeSyncPromise = null;
  });

  return activeSyncPromise;
}

let cronStarted = false;

export function startWeeklySyncScheduler(): void {
  if (cronStarted) return;
  cronStarted = true;

  // Every Monday at 06:00 UTC
  cron.schedule('0 6 * * 1', async () => {
    if (!isSupabaseConfigured()) return;
    try {
      await triggerSyncRun('weekly_cron', 'all', 'node-cron-weekly');
    } catch (err) {
      console.error('[weekly-cron] Sync error:', err instanceof Error ? err.message : err);
    }
  });
}
