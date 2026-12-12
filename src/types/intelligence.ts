import type { Competitor, PriceRow } from '../data/barramundiData';

export type VerificationStatus = 'verified' | 'uncertain' | 'conflicting' | 'missing';

export interface ConsumerSkuRecord {
  id: string;
  competitorId: number;
  marketCountry: string;
  brandLine?: string | null;
  skuSlug: string;
  productName: string;
  productNameFa?: string | null;
  category?: string | null;
  speciesCommon?: string | null;
  speciesScientific?: string | null;
  farmedOrWild?: string | null;
  productFormat?: string | null;
  freshOrFrozen?: string | null;
  weightGrams?: number | null;
  originalWeightValue?: number | null;
  originalWeightUnit?: string | null;
  servingsCount?: number | null;
  ingredientsText?: string | null;
  nutritionSummary?: string | null;
  cookingInstructions?: string | null;
  originText?: string | null;
  explicitSkuPackaging?: string | null;
  explicitShelfLifeDays?: number | null;
  certifications: string[];
  officialProductUrl?: string | null;
  imageUrl?: string | null;
  evidenceExcerpt?: string | null;
  auditNotes?: string | null;
  verificationStatus: VerificationStatus;
  isActiveOnOfficialSite: boolean;
  isAddedInLatestCycle?: boolean;
  addedDate?: string | null;
  monitoringCycle?: string | null;
  gtinBarcode?: string | null;
}

export interface B2bProductSpecRecord {
  id: string;
  competitorId: number;
  businessSegment: string;
  specName: string;
  speciesCommon?: string | null;
  speciesScientific?: string | null;
  conditionFreshFrozen?: string | null;
  sizeGradeRange?: string | null;
  trimAndCutSpecs?: string | null;
  shelfLifeFreshDays?: number | null;
  shelfLifeMapDays?: number | null;
  shelfLifeFrozenMonths?: number | null;
  packagingFormats: string[];
  origins: string[];
  certifications: string[];
  sourceUrl: string;
  evidenceExcerpt?: string | null;
  verificationStatus: VerificationStatus;
}

export interface CompanyPackagingPolicyRecord {
  id: string;
  competitorId: number;
  policyTitle: string;
  policyScope: string;
  effectiveOrUpdatedDate?: string | null;
  targetYear?: number | null;
  targetMetrics: Record<string, unknown>;
  summaryText: string;
  sourceUrl: string;
  verificationStatus: VerificationStatus;
  conflictNote?: string | null;
}

export interface SourceDirectoryRecord {
  id: string;
  competitorId: number;
  sourceTitle: string;
  sourceUrl: string;
  sourceType: string;
  ownership: 'official' | 'third_party';
  countryLanguage: string;
  informationAvailable?: string | null;
  accessibilityStatus: string;
  isAutomatable: boolean;
  researchPriority: 'high' | 'medium' | 'low';
  lastCheckedAt: string;
}

export interface SourcePdfRecord {
  id: string;
  competitorId: number;
  documentTitle: string;
  pdfUrl: string;
  pageCount?: number | null;
  fileSizeBytes?: number | null;
  relevantSections?: string | null;
  publicationDate?: string | null;
  extractedSummary?: string | null;
}

export interface BrandChangeLogRecord {
  id: string;
  competitorId: number;
  changeDomain:
    | 'visual_identity'
    | 'packaging_design'
    | 'packaging_tech'
    | 'consumer_sku'
    | 'b2b_spec'
    | 'retail_price'
    | 'new_product'
    | 'certification_policy'
    | 'market_position';
  periodLabel: string;
  monitoringCycle?: string | null;
  title: string;
  details: string;
  entityRef?: string | null;
  sourceUrl?: string | null;
  verificationStatus: VerificationStatus;
  detectedAt: string;
}

export const DOMAIN_LABELS: Record<BrandChangeLogRecord['changeDomain'] | 'all', string> = {
  all: 'همه حوزه‌ها',
  visual_identity: 'هویت بصری',
  packaging_design: 'طراحی بسته‌بندی',
  packaging_tech: 'فناوری بسته‌بندی',
  consumer_sku: 'محصولات (SKU)',
  b2b_spec: 'مشخصات B2B',
  retail_price: 'قیمت خرده‌فروشی',
  new_product: 'محصول جدید',
  certification_policy: 'سیاست‌ها و گواهی',
  market_position: 'جایگاه بازار و منابع',
};

export interface RetailObservationMeta {
  marketCountry: string;
  currencyCode: string;
  retailerName: string;
  aggregatorName?: string | null;
  externalListingId?: string | null;
  packagePrice?: number | null;
  regularOrHistoricalPrice?: number | null;
  loyaltyPrice?: number | null;
  loyaltyProgramName?: string | null;
  inStock: boolean;
  retailerReportedWeightGrams?: number | null;
  officialWeightGrams?: number | null;
  weightAccuracyStatus: string;
  calculatedPricePerKg?: number | null;
  observedAt: string;
  auditNotes?: string | null;
}

export interface ExtendedPriceRow extends PriceRow {
  meta?: RetailObservationMeta;
}

export interface ExtendedCompetitorIntelligence {
  consumerSkus: ConsumerSkuRecord[];
  b2bSpecs: B2bProductSpecRecord[];
  companyPolicies: CompanyPackagingPolicyRecord[];
  sources: SourceDirectoryRecord[];
  pdfs: SourcePdfRecord[];
  changeLogs: BrandChangeLogRecord[];
  productChangesSummaryFa?: string | null;
  productChangesCycleLabel?: string | null;
}

export interface EnrichedCompetitorRecord extends Competitor {
  intelligence?: ExtendedCompetitorIntelligence;
}

export interface ScrapeRunSummary {
  id: string;
  triggerType: 'weekly_cron' | 'manual_ui' | 'initial_seed' | 'quarterly_audit';
  status: 'running' | 'succeeded' | 'partial_success' | 'failed';
  targetScope: string;
  startedAt: string;
  completedAt?: string | null;
  brandsProcessed: number;
  skusUpdated: number;
  pricesCaptured: number;
  changesDetected: number;
  triggeredBy?: string | null;
}

export interface DashboardApiResponse {
  mode: 'supabase' | 'fallback';
  supabaseConfigured: boolean;
  supabaseTablesReady: boolean;
  supabaseDiagnostic?: string;
  competitors: EnrichedCompetitorRecord[];
  prices: ExtendedPriceRow[];
  recentRuns: ScrapeRunSummary[];
  weeklyScheduleCron: string;
}

export interface AuthStatus {
  envConfigured: boolean;
  claimed: boolean;
  supabaseConfigured: boolean;
  supabaseTablesReady: boolean;
  supabaseDiagnostic?: string;
}
