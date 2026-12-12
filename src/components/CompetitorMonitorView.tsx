import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  Edit3,
  ExternalLink,
  FileText,
  Fish,
  Globe,
  History,
  Image as ImageIcon,
  Instagram,
  Layers,
  LayoutGrid,
  Linkedin,
  Maximize2,
  Package,
  Plus,
  Printer,
  QrCode,
  Recycle,
  Scale,
  Scissors,
  Search,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Store,
  Tag,
  Thermometer,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import {
  BRAND_MARKET_RATIOS,
  BrandColorSwatch,
  BrandTimelineItem,
  COMPETITOR_BRAND_MAP,
  COMPETITOR_REGION_MAP,
  Competitor,
  CompetitorMarketPosition,
  CompetitorNewProduct,
  CompetitorResearch,
  EnrichedCompetitor,
  MOWI_EXPORT_DOMESTIC_RATIO,
  MOWI_SALES_RATIO,
  CROMARIS_EXPORT_DOMESTIC_RATIO,
  CROMARIS_SALES_RATIO,
  PackagingGalleryItem,
  PackagingTechItem,
  PackagingTypeItem,
  PriceRow,
  ProductCutItem,
  SocialLinkItem,
  createEmptyResearch,
  isBarramundiFreshPlainFilletRow,
  isCompetitorFreshPlainFilletRow,
  median,
} from '../data/barramundiData';
import type {
  ConsumerSkuRecord,
  EnrichedCompetitorRecord,
  VerificationStatus,
} from '../types/intelligence';
import {
  CatalogPdfDocuments,
  safeHttpUrl,
  StatusPill,
} from './CompetitorIntelligenceTab';

interface CompetitorMonitorViewProps {
  competitors: EnrichedCompetitorRecord[];
  prices: PriceRow[];
  selectedId: number;
  onSelectId: (id: number) => void;
  onUpdateCompetitor: (id: number, patch: Partial<Competitor>) => void;
  onAddCompetitor: (newComp: Omit<Competitor, 'id' | 'lastUpdated'>) => number;
}

type TabKey = 'pk' | 'tc' | 'market' | 'id' | 'np';
type ViewMode = 'tabs' | 'overview' | 'compare';

const TABS: [TabKey, string][] = [
  ['pk', 'محصولات برند'],
  ['tc', 'فناوری‌ها'],
  ['market', 'جایگاه بازار و تحلیل‌ها'],
  ['id', 'هویت بصری'],
];

interface ResilientMediaImageProps {
  src?: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
  objectFit?: 'cover' | 'contain';
}

const ResilientMediaImage: React.FC<ResilientMediaImageProps> = ({
  src,
  alt,
  fallbackLabel,
  className = '',
  objectFit = 'cover',
}) => {
  const [failed, setFailed] = useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-[var(--sf2)] p-4 text-center text-[var(--mu)] ${className}`}
      >
        <Package className="h-7 w-7 opacity-45" />
        <span className="line-clamp-2 text-[11px]">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`aspect-[4/3] w-full ${
        objectFit === 'contain' ? 'bg-white object-contain p-2' : 'object-cover'
      } ${className}`}
    />
  );
};

interface CompetitorLogoProps {
  src?: string;
  name: string;
  fallbackMono: string;
  brandTint?: string;
  isSelected?: boolean;
  size?: 'sm' | 'lg';
}

const CompetitorLogo: React.FC<CompetitorLogoProps> = ({
  src,
  name,
  fallbackMono,
  brandTint,
  isSelected = false,
  size = 'sm',
}) => {
  const [failed, setFailed] = useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  const boxSize =
    size === 'lg'
      ? 'h-14 w-20 rounded-xl px-2 py-1.5'
      : 'h-8 w-10 rounded-lg px-1 py-0.5';

  if (src && !failed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden border bg-white transition-colors ${boxSize} ${
          isSelected ? 'border-[var(--ac)]/50' : 'border-[var(--bd)]'
        }`}
      >
        <img
          src={src}
          alt={`لوگوی ${name}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      className={`font-mono-nums flex shrink-0 items-center justify-center font-bold tracking-tight transition-colors ${boxSize} ${
        size === 'lg' ? 'text-xs' : 'text-[10px]'
      } ${
        brandTint
          ? 'border-transparent text-white'
          : isSelected
            ? 'border-transparent bg-[var(--ac)] text-white'
            : 'border border-[var(--bd)] bg-[var(--sf2)] text-[var(--mu)]'
      }`}
      style={brandTint ? { backgroundColor: brandTint } : undefined}
    >
      {fallbackMono}
    </span>
  );
};

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}

function extractFallbackSwatches(text: string): BrandColorSwatch[] {
  const matches = text.match(/#[0-9a-fA-F]{6}\b/g);
  if (!matches) return [];
  const unique = [...new Set(matches.map((h) => h.toUpperCase()))];
  return unique.map((hex) => ({ hex, name: hex }));
}

const MOWI_VERIFIED_REGIONAL_PORTALS: SocialLinkItem[] = [
  { platform: 'website', label: 'وب‌سایت جهانی Mowi', url: 'https://mowi.com' },
  { platform: 'website', label: 'پورتال جهانی برند مصرفی', url: 'https://mowisalmon.com' },
  { platform: 'website', label: 'پورتال مصرف‌کننده آمریکا (US)', url: 'https://mowisalmon.us' },
  { platform: 'website', label: 'پورتال مصرف‌کننده بریتانیا (UK)', url: 'https://mowisalmon.co.uk' },
  { platform: 'website', label: 'پورتال مصرف‌کننده فرانسه (FR)', url: 'https://mowi-saumon.fr' },
  { platform: 'website', label: 'پورتال مصرف‌کننده آلمان (DE)', url: 'https://mowi-lachs.de' },
  { platform: 'website', label: 'پورتال مصرف‌کننده ایتالیا (IT)', url: 'https://salmonemowi.it' },
  { platform: 'website', label: 'پورتال مصرف‌کننده لهستان (PL)', url: 'https://mowisalmon.pl' },
  { platform: 'instagram', label: 'اینستاگرام رسمی (@mowisalmon)', url: 'https://www.instagram.com/mowisalmon/' },
  { platform: 'linkedin', label: 'لینکدین شرکتی (Mowi)', url: 'https://www.linkedin.com/company/mowi/' },
];

function renderSocialIcon(platform: SocialLinkItem['platform']) {
  switch (platform) {
    case 'instagram':
      return <Instagram className="h-3.5 w-3.5 shrink-0" />;
    case 'linkedin':
      return <Linkedin className="h-3.5 w-3.5 shrink-0" />;
    case 'website':
      return <Globe className="h-3.5 w-3.5 shrink-0" />;
    default:
      return <ExternalLink className="h-3.5 w-3.5 shrink-0" />;
  }
}

function formatTimelineLines(items?: BrandTimelineItem[]): string {
  if (!items?.length) return '';
  return items
    .map((item) => [item.period, item.title, item.details].join(' | '))
    .join('\n');
}

function parseTimelineLines(text: string): BrandTimelineItem[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 3) {
        return {
          period: parts[0],
          title: parts[1],
          details: parts.slice(2).join(' | '),
        };
      }
      if (parts.length === 2) {
        return { period: parts[0], title: parts[1], details: '' };
      }
      return { period: 'به‌روزرسانی', title: parts[0], details: '' };
    });
}

function formatPackagingTypeLines(items?: PackagingTypeItem[]): string {
  if (!items?.length) return '';
  return items
    .map((item) => {
      const base = [item.name, item.weightRange || '', item.description];
      if (item.imageUrl) base.push(item.imageUrl);
      return base.join(' | ');
    })
    .join('\n');
}

function parsePackagingTypeLines(text: string): PackagingTypeItem[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 4) {
        const maybeUrl = parts[parts.length - 1];
        const looksLikeUrl = /^(https?:\/\/|\/|data:image\/)/i.test(maybeUrl);
        return {
          name: parts[0],
          weightRange: parts[1] || undefined,
          description: looksLikeUrl
            ? parts.slice(2, -1).join(' | ')
            : parts.slice(2).join(' | '),
          imageUrl: looksLikeUrl ? maybeUrl : undefined,
        };
      }
      if (parts.length === 3) {
        return {
          name: parts[0],
          weightRange: parts[1] || undefined,
          description: parts[2],
        };
      }
      if (parts.length === 2) {
        return { name: parts[0], description: parts[1] };
      }
      return { name: parts[0], description: '' };
    });
}

function formatTechLines(items?: PackagingTechItem[]): string {
  if (!items?.length) return '';
  return items.map((item) => [item.name, item.description].join(' | ')).join('\n');
}

function parseTechLines(text: string): PackagingTechItem[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 2) {
        return { name: parts[0], description: parts.slice(1).join(' | ') };
      }
      return { name: parts[0], description: '' };
    });
}

function formatCutLines(items?: ProductCutItem[]): string {
  if (!items?.length) return '';
  return items
    .map((item) =>
      item.details ? `${item.cutType} | ${item.details}` : item.cutType
    )
    .join('\n');
}

function parseCutLines(text: string): ProductCutItem[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 2) {
        return {
          cutType: parts[0],
          details: parts.slice(1).join(' | ') || undefined,
        };
      }
      return { cutType: parts[0] };
    });
}

function readFileAsCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 960;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatMarketLabelFa(marketCountry: string): string {
  switch (marketCountry) {
    case 'United Kingdom':
      return 'بریتانیا (UK)';
    case 'United States':
      return 'آمریکا (US)';
    case 'France':
      return 'فرانسه (FR)';
    case 'Germany':
      return 'آلمان (DE)';
    case 'Norway':
      return 'نروژ';
    case 'Italy':
      return 'ایتالیا';
    case 'Poland':
      return 'لهستان';
    default:
      return marketCountry || 'نامشخص';
  }
}

function formatFreshStateFa(freshOrFrozen?: string | null): string | null {
  switch (freshOrFrozen) {
    case 'fresh':
      return 'تازه (Fresh / Chilled)';
    case 'chilled_smoked':
      return 'دودی سرد (Chilled Smoked)';
    case 'thaw_and_cook':
      return 'منجمد / آماده طبخ پس از یخ‌زدایی (Thaw & Cook)';
    case 'frozen':
      return 'منجمد (Frozen)';
    default:
      return null;
  }
}

function formatSkuWeightInGramsFa(sku: ConsumerSkuRecord): string {
  if (sku.weightGrams !== null && sku.weightGrams !== undefined && sku.weightGrams > 0) {
    const cleanGrams = Math.round(sku.weightGrams * 10) / 10;
    if (
      sku.originalWeightValue !== null &&
      sku.originalWeightValue !== undefined &&
      sku.originalWeightUnit &&
      sku.originalWeightUnit.toLowerCase() !== 'g'
    ) {
      return `${cleanGrams} گرم (${sku.originalWeightValue} ${sku.originalWeightUnit})`;
    }
    return `${cleanGrams} گرم`;
  }
  return 'در سایت رسمی درج نشده';
}

function formatSkuProductTypeFa(sku: ConsumerSkuRecord): string {
  const cat = (sku.category || '').trim();
  const isOrganic =
    /^organic$/i.test(cat) ||
    sku.certifications.some((c) => /organic|bio/i.test(c)) ||
    /\b(organic|bio)\b/i.test(sku.productName);

  if (isOrganic) {
    if (sku.freshOrFrozen === 'chilled_smoked' || /ready to eat/i.test(cat)) {
      return 'ارگانیک · آماده مصرف (Organic / BIO)';
    }
    return 'ارگانیک · آماده طبخ (Organic / BIO)';
  }
  if (/frozen/i.test(cat) || sku.freshOrFrozen === 'frozen') {
    return 'منجمد · آماده طبخ (Frozen)';
  }
  if (/ready.?to.?cook/i.test(cat)) {
    return 'ردی تو کوک / آماده طبخ (Ready to Cook)';
  }
  if (/ready.?to.?eat/i.test(cat)) {
    return 'ردی تو ایت / آماده مصرف (Ready to Eat)';
  }
  if (/single/i.test(cat)) {
    return 'تک‌پُرشِن / آماده طبخ (Single Portion)';
  }
  if (/family/i.test(cat)) {
    return 'بسته اقتصادی خانوادگی (Family Value Pack)';
  }
  return cat || 'درج‌نشده';
}

function formatSkuPiecesCountFa(sku: ConsumerSkuRecord): string {
  if (sku.servingsCount !== null && sku.servingsCount !== undefined && sku.servingsCount > 0) {
    const fmt = (sku.productFormat || '').toLowerCase();
    if (/sushi/i.test(fmt) || /sushi/i.test(sku.skuSlug)) {
      return `${sku.servingsCount} تکه سوشی`;
    }
    if (
      sku.freshOrFrozen === 'chilled_smoked' &&
      (sku.marketCountry === 'United Kingdom' ||
        sku.marketCountry === 'France' ||
        sku.marketCountry === 'Germany') &&
      !/smok-75|smøk|bite-breaks|kubes/i.test(sku.skuSlug)
    ) {
      return `${sku.servingsCount} برش (اسلایس)`;
    }
    return `${sku.servingsCount} قطعه`;
  }
  if (/side/i.test(sku.productFormat || '') || /side/i.test(sku.productName)) {
    return '۱ فیله کامل (Side)';
  }
  return 'در سایت رسمی درج نشده';
}

function formatSkuLinkHost(url?: string | null): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'صفحه رسمی محصول';
  }
}

function resolveSkuPackagingTechText(sku: ConsumerSkuRecord): string {
  const exp = (sku.explicitSkuPackaging || '').toLowerCase();
  if (exp.includes('cedar plank')) {
    return 'سینی/تخته چوبی خیس‌خورده (Pre-Soaked Western Red Cedar Plank) همراه با پوشش محافظ وکیوم';
  }
  if (exp.includes('modified atmosphere packaging') || exp.includes('schutzatmosphäre')) {
    return 'سینی/بسته با اتمسفر اصلاح‌شده (MAP · بسته‌بندی تحت گاز محافظ برای حفظ تازگی)';
  }
  if (exp.includes('schuberverpackung') || exp.includes('cardboard sleeve')) {
    return 'اسلیو مقوایی قابل جداسازی + فیلم وکیوم حرارتی آب‌بندی‌شده (مناسب مایکروویو، فر و ایرفرایر)';
  }
  if (sku.freshOrFrozen === 'chilled_smoked' && sku.marketCountry === 'United Kingdom') {
    return 'بسته فیلم وکیوم آسان‌بازشو (Easy-peel Pack · جداسازی آسان ۴ برش) + کد QR ردیابی';
  }
  if (sku.marketCountry === 'United Kingdom') {
    return 'اسکین‌پک خلأ در سینی (VSP · کارخانه Rosyth اسکاتلند) با اسلیو مقوایی و کد QR ردیابی';
  }
  if (sku.freshOrFrozen === 'chilled_smoked') {
    return 'بسته‌بندی محافظ سرد (وکیوم/ترموفرم) با کد ردیابی برند';
  }
  return 'بسته‌بندی کارخانه‌ای وکیوم/ترموفرم محافظ (Factory-sealed Pack)';
}

function splitCardLines(
  raw?: string | null,
  options?: { splitComma?: boolean }
): string[] {
  const text = (raw || '').trim();
  if (!text || text === '—') return ['—'];

  const items: string[] = [];
  let current = '';
  let depth = 0;

  const pushCurrent = () => {
    const cleaned = current.trim();
    if (cleaned) items.push(cleaned);
    current = '';
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') {
      depth++;
      current += ch;
      continue;
    }
    if (ch === ')' && depth > 0) {
      depth--;
      current += ch;
      continue;
    }

    if (depth === 0) {
      if (ch === '\n' || ch === '·' || ch === '؛' || ch === ';') {
        pushCurrent();
        continue;
      }
      if (ch === '+' && (i === 0 || text[i - 1] === ' ') && text[i + 1] === ' ') {
        pushCurrent();
        continue;
      }
      if (ch === '/' && text[i - 1] === ' ' && text[i + 1] === ' ') {
        const rightRest = text.slice(i + 2).trimStart();
        const nextSplit = rightRest.search(/\s+\/\s+|\s+\+\s+/);
        const rightSegment =
          nextSplit === -1 ? rightRest : rightRest.slice(0, nextSplit);
        const isShortAcronym = /^[A-Za-z0-9\-]{1,10}$/.test(rightSegment.trim());
        if (!isShortAcronym) {
          pushCurrent();
          continue;
        }
      }
      if (
        options?.splitComma &&
        (ch === ',' || ch === '،') &&
        text[i + 1] === ' '
      ) {
        pushCurrent();
        continue;
      }
    }

    current += ch;
  }

  pushCurrent();
  return items.length > 0 ? items : [text];
}

function renderStackedLines(
  raw?: string | null,
  options?: { mono?: boolean; splitComma?: boolean; className?: string }
) {
  const lines = splitCardLines(raw, { splitComma: options?.splitComma });
  const baseCls = `${options?.mono ? 'font-mono-nums ' : ''}${options?.className ?? 'font-semibold text-[var(--tx)]'}`;

  if (lines.length <= 1) {
    return (
      <div className={`mt-1.5 leading-relaxed ${baseCls}`}>{lines[0]}</div>
    );
  }

  return (
    <ul className={`mt-2 space-y-1.5 ${baseCls}`}>
      {lines.map((line, i) => (
        <li key={i} className="flex items-start gap-2 leading-relaxed">
          <span
            aria-hidden="true"
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
          />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

function formatWeightRangeLines(raw?: string | null): string[] {
  const chunks = splitCardLines(raw);
  const result: string[] = [];
  for (const chunk of chunks) {
    const match = chunk.match(/^(.*?)\s*\(([^()]*\|[^()]*)\)\s*(.*)$/);
    if (match) {
      const prefix = match[1].trim();
      const pipeParts = match[2]
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean);
      const suffix = match[3].trim();
      if (prefix) result.push(prefix);
      result.push(...pipeParts);
      if (suffix) result.push(suffix);
    } else if (chunk && chunk !== '—') {
      result.push(chunk);
    }
  }
  return result;
}

function detectPriceMedianSpeciesLabel(
  rows: PriceRow[],
  competitorGroup?: string
): string {
  const speciesSet = new Set<string>();
  for (const r of rows) {
    const text = `${r.product || ''} ${r.type || ''}`.toLowerCase();
    let matched = false;
    if (/(brancin|spigola|dicentrarchus|european\s*sea\s*bass)/i.test(text)) {
      speciesSet.add('سی‌باس اروپایی');
      matched = true;
    }
    if (/(orad|orat|sparus|gilthead|seabream|sea\s*bream)/i.test(text)) {
      speciesSet.add('سی‌بریم');
      matched = true;
    }
    if (/(zubatac|dentex)/i.test(text)) {
      speciesSet.add('دنتکس');
      matched = true;
    }
    if (/(hama|meagre|argyrosomus)/i.test(text)) {
      speciesSet.add('میگر');
      matched = true;
    }
    if (/sockeye/i.test(text)) {
      speciesSet.add('سالمون ساک‌آی');
      matched = true;
    } else if (
      /(atlantic\s*salmon|scottish\s*salmon|salmo\s*salar|salmon|سالمون)/i.test(
        text
      )
    ) {
      speciesSet.add('سالمون آتلانتیک');
      matched = true;
    }
    if (
      /(barramundi|baramundi|باراماندی|باراموندی|siakap|lates\s*calcarifer|asian\s*seabass|infinity\s*blue)/i.test(
        text
      )
    ) {
      speciesSet.add('باراماندی');
      matched = true;
    }
    if (!matched && competitorGroup === 'باراماندی') {
      speciesSet.add('باراماندی');
    }
  }
  if (speciesSet.size === 0) return '';
  const list = Array.from(speciesSet);
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} و ${list[1]}`;
  return `${list.slice(0, -1).join('، ')} و ${list[list.length - 1]}`;
}

export interface ParsedSpeciesInfo {
  englishName: string;
  persianShortName: string;
}

export function parseSpeciesWithPersianShortName(rawSpecies: string): ParsedSpeciesInfo {
  const cleanBase = rawSpecies.replace(/\s*\([^)]*\)/g, '').trim() || rawSpecies;
  const s = rawSpecies.toLowerCase();

  let english = cleanBase;
  let fa = '';

  if (
    s.includes('sea bass') ||
    s.includes('seabass') ||
    s.includes('dicentrarchus') ||
    s.includes('brancin') ||
    s.includes('branzino')
  ) {
    english = 'European Sea Bass';
    fa = 'سی‌باس';
  } else if (
    s.includes('seabream') ||
    s.includes('sea bream') ||
    s.includes('sparus') ||
    s.includes('orada') ||
    s.includes('orata')
  ) {
    english = 'Gilthead Seabream';
    fa = 'سی‌بریم';
  } else if (s.includes('sockeye')) {
    english = 'Sockeye Salmon';
    fa = 'سالمون ساکای';
  } else if (
    s.includes('atlantic salmon') ||
    s.includes('salmo salar') ||
    (s.includes('salmon') && !s.includes('sockeye')) ||
    s.includes('سالمون')
  ) {
    english = 'Atlantic Salmon';
    fa = 'سالمون';
  } else if (s.includes('meagre') || s.includes('argyrosomus') || s.includes('hama')) {
    english = 'Meagre / Hama';
    fa = 'میگر';
  } else if (s.includes('dentex') || s.includes('zubatac')) {
    english = 'Common Dentex / Zubatac';
    fa = 'دنتکس';
  } else if (s.includes('amberjack') || s.includes('seriola')) {
    english = 'Greater Amberjack';
    fa = 'امبرجک';
  } else if (
    s.includes('barramundi') ||
    s.includes('lates calcarifer') ||
    s.includes('siakap') ||
    s.includes('asian sea bass') ||
    s.includes('باراماندی')
  ) {
    english = 'Barramundi';
    fa = 'باراماندی';
  } else if (s.includes('trout') || s.includes('قزل')) {
    english = 'Rainbow Trout';
    fa = 'قزل‌آلا';
  } else if (s.includes('turbot') || s.includes('توربوت')) {
    english = 'Turbot';
    fa = 'توربوت';
  } else if (s.includes('cod') || s.includes('کاد')) {
    english = 'Atlantic Cod';
    fa = 'ماهی کاد';
  } else if (s.includes('halibut') || s.includes('هالیبوت')) {
    english = 'Halibut';
    fa = 'هالیبوت';
  } else {
    english = cleanBase;
  }

  return { englishName: english, persianShortName: fa };
}

export function resolveOnlineStoreLink(
  storeName: string,
  priceRows: PriceRow[],
  sources: Array<{ sourceUrl?: string; sourceTitle?: string }>,
  websiteFallback?: string
): string | undefined {
  const s = storeName.toLowerCase();
  const cleanStore = storeName.replace(/\s*\(.*?\)/g, '').trim().toLowerCase();

  // Direct specific store overrides to avoid fallback to homepage or aggregator duplicates
  if (s.includes('metro')) return 'https://www.metro-cc.hr/';
  if (s.includes('italy') || s.includes('italia') || s.includes('esselunga'))
    return 'https://www.esselungaacasa.it/ecommerce/nav/supermercato/freschi/pescheria/pesce-fresco-confezionato/filetto-di-spigola-cromaris.html';
  if (s.includes('central european') || s.includes('supermarket') || s.includes('spar') || s.includes('interspar'))
    return 'https://www.spar.hr/';

  // 1. Direct matched row in prices
  const matchedRow = priceRows.find(
    (r) => r.store && r.store.toLowerCase().includes(cleanStore) && r.link
  );
  if (matchedRow?.link) return matchedRow.link;

  // 2. Direct matched source
  const matchedSource = sources.find(
    (src) =>
      src.sourceUrl &&
      ((src.sourceTitle && src.sourceTitle.toLowerCase().includes(cleanStore)) ||
        src.sourceUrl.toLowerCase().includes(cleanStore))
  );
  if (matchedSource?.sourceUrl) return matchedSource.sourceUrl;

  // 3. Known retail / distributor destinations
  if (s.includes('konzum')) return 'https://www.konzum.hr/cjenici';
  if (s.includes('škrtica') || s.includes('skrtica')) return 'https://www.skrtica.hr/proizvodi/zubatac-cromaris-kg-dff49bb7';
  if (s.includes('tesco')) return 'https://www.tesco.com/';
  if (s.includes('asda')) return 'https://www.asda.com/';
  if (s.includes('sainsbury')) return 'https://www.sainsburys.co.uk/';
  if (s.includes('ocado')) return 'https://www.ocado.com/';
  if (s.includes('waitrose')) return 'https://www.waitrose.com/';
  if (s.includes('knuspr')) return 'https://www.knuspr.de/';
  if (s.includes('cortilia')) return 'https://www.cortilia.it/';
  if (s.includes('target')) return 'https://www.target.com/';
  if (s.includes('instacart')) return 'https://www.instacart.com/';
  if (s.includes('amazon')) return 'https://www.amazon.co.uk/';
  if (s.includes('carrefour')) return 'https://www.carrefour.fr/';

  return websiteFallback || undefined;
}

function stripWeightsFromProductName(raw: string): string {
  return (raw || '')
    .replace(/\([^)]*(?:\d+\s*(?:g|gr|kg|oz|lb|lbs|ml|eur|usd|gbp|sar|aed|qar|ean|گرم|کیلوگرم)|ean)[^)]*\)/gi, '')
    .replace(/\b\d+(?:[.,]\d+)?\s*(?:[-–]\s*\d+(?:[.,]\d+)?)?\s*(?:g|gr|kg|oz|lb|lbs|ml|گرم|کیلوگرم)\b\+?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getProductPersianDetails(
  r: PriceRow,
  brandFallback?: string
): { nameFa: string; cutFa: string } {
  const p = (r.product || '').toLowerCase();
  const t = (r.type || '').toLowerCase();
  const brand = (r.brand || brandFallback || '').toLowerCase();

  // 1. Cromaris & Mediterranean species
  if (
    brand.includes('cromaris') ||
    p.includes('brancin') ||
    p.includes('orada') ||
    p.includes('zubatac') ||
    p.includes('spigola') ||
    p.includes('orata') ||
    p.includes('dentex') ||
    p.includes('hama') ||
    p.includes('meagre')
  ) {
    const isFillet = p.includes('file') || p.includes('fillet');
    const isSteak = p.includes('steak') || p.includes('odrezak');
    const isBio = p.includes('bio') || t.includes('organic');
    const isSmoked = p.includes('dimljen') || p.includes('smoked') || t.includes('دودی');
    const isCleaned =
      p.includes('očiš') ||
      p.includes('ocis') ||
      p.includes('očip') ||
      p.includes('cleaned') ||
      p.includes('gutted');

    let speciesFa = 'ماهی دریایی';
    if (
      p.includes('brancin & orada') ||
      p.includes('brancin i orada') ||
      (p.includes('brancin') && (p.includes('orad') || p.includes('orat')))
    ) {
      speciesFa = 'ماهی سی‌باس و سی‌بریم';
    } else if (
      p.includes('brancin') ||
      p.includes('spigola') ||
      p.includes('sea bass') ||
      p.includes('seabass')
    ) {
      speciesFa = 'ماهی سی‌باس';
    } else if (
      p.includes('orad') ||
      p.includes('orat') ||
      p.includes('seabream') ||
      p.includes('sea bream')
    ) {
      speciesFa = 'ماهی سی‌بریم';
    } else if (p.includes('zubatac') || p.includes('dentex')) {
      return {
        nameFa: `ماهی دنتکس کامل شکم‌خالی`,
        cutFa: 'کامل شکم‌خالی',
      };
    } else if (p.includes('hama') || p.includes('meagre')) {
      speciesFa = 'ماهی میگر';
    }

    const bioSuffix = isBio ? ' ارگانیک' : '';

    if (isSmoked && isSteak) {
      return {
        nameFa: `استیک دودی ${speciesFa}${bioSuffix}`,
        cutFa: 'استیک دودی',
      };
    }

    if (isSmoked) {
      return {
        nameFa: `فیله دودی ${speciesFa}${bioSuffix}`,
        cutFa: 'فیله دودی',
      };
    }

    if (isFillet) {
      return {
        nameFa: `فیله ${speciesFa}${bioSuffix}`,
        cutFa: 'فیله شده',
      };
    }

    if (isSteak) {
      return {
        nameFa: `استیک ${speciesFa}${bioSuffix}`,
        cutFa: 'استیکی',
      };
    }

    if (isCleaned) {
      return {
        nameFa: `${speciesFa}${bioSuffix} کامل پاک‌شده`,
        cutFa: 'کامل پاک‌شده',
      };
    }

    return {
      nameFa: `${speciesFa}${bioSuffix} کامل پاک‌نشده`,
      cutFa: 'کامل پاک‌نشده',
    };
  }

  // 2. Salmon (Mowi etc.)
  if (
    brand.includes('mowi') ||
    p.includes('salmon') ||
    p.includes('lachs') ||
    p.includes('saumon')
  ) {
    const isSteak = p.includes('steak') || p.includes('odrezak');
    const isSlices = p.includes('slice') || p.includes('ورق');
    const isPortion = p.includes('portion') || p.includes('پرشن');
    const isFillet =
      p.includes('fillet') ||
      p.includes('filet') ||
      p.includes('file') ||
      p.includes('bistro');
    const isSmoked =
      p.includes('smoked') || p.includes('räucher') || p.includes('fumé');
    const isFrozen = p.includes('frozen') || t.includes('frozen') || t.includes('منجمد');
    const isBio = p.includes('organic') || p.includes('bio') || t.includes('organic');
    const isMarinated =
      p.includes('butter') ||
      p.includes('herb') ||
      p.includes('piri') ||
      p.includes('marinat') ||
      p.includes('plank');
    const isWholeCleaned = p.includes('cleaned') || p.includes('gutted');
    const isWhole = p.includes('whole');

    const bioSuffix = isBio ? ' ارگانیک' : '';
    const tempSuffix = isFrozen ? ' منجمد' : ' تازه';

    if (isSmoked && isSteak) {
      return {
        nameFa: `استیک دودی ماهی سالمون${bioSuffix}`,
        cutFa: 'استیک دودی',
      };
    }
    if (isSmoked && isSlices) {
      return {
        nameFa: `فیله دودی ورقه‌ای ماهی سالمون${bioSuffix}`,
        cutFa: 'فیله دودی ورقه‌ای',
      };
    }
    if (isSmoked) {
      return {
        nameFa: `فیله دودی ماهی سالمون${bioSuffix}`,
        cutFa: 'فیله دودی',
      };
    }
    if (isSteak) {
      return {
        nameFa: `استیک ماهی سالمون${bioSuffix}${tempSuffix}`,
        cutFa: 'استیکی',
      };
    }
    if (isPortion) {
      return {
        nameFa: `قطعه فیله ماهی سالمون${bioSuffix}${isMarinated ? ' مرینیت‌شده' : tempSuffix}`,
        cutFa: 'قطعه فیله (پرشن)',
      };
    }
    if (isFillet) {
      return {
        nameFa: `فیله ماهی سالمون${bioSuffix}${isMarinated ? ' مرینیت‌شده' : tempSuffix}`,
        cutFa: 'فیله شده',
      };
    }
    if (isWholeCleaned) {
      return {
        nameFa: `ماهی سالمون${bioSuffix} کامل پاک‌شده`,
        cutFa: 'کامل پاک‌شده',
      };
    }
    if (isWhole) {
      return {
        nameFa: `ماهی سالمون${bioSuffix} کامل پاک‌نشده`,
        cutFa: 'کامل پاک‌نشده',
      };
    }
    return {
      nameFa: `ماهی سالمون${bioSuffix} کامل پاک‌نشده`,
      cutFa: 'کامل پاک‌نشده',
    };
  }

  // 3. Barramundi / Asian Seabass (Australis, Cone Bay, Humpty Doo, NAQUA, MainStream, etc.)
  if (
    p.includes('barramundi') ||
    p.includes('baramundi') ||
    p.includes('asian seabass') ||
    p.includes('sliced seabass') ||
    p.includes('siakap') ||
    p.includes('cá chẽm') ||
    p.includes('kakap putih') ||
    p.includes('paramonde') ||
    p.includes('金目鱸') ||
    p.includes('ปลากะพงขาว') ||
    brand.includes('australis') ||
    brand.includes('cone bay') ||
    brand.includes('humpty') ||
    brand.includes('mainstream') ||
    brand.includes('naqua')
  ) {
    const isPortion = p.includes('portion') || t.includes('پرشن');
    const isSlice = p.includes('slice') || t.includes('ورق');
    const isSteak =
      (p.includes('steak') && !p.includes('fillet')) || t.includes('استیک');
    const isFillet =
      p.includes('fillet') ||
      p.includes('filet') ||
      p.includes('file') ||
      p.includes('phi lê') ||
      t.includes('فیله');
    const isSkinless =
      p.includes('skinless') || p.includes('skin-off') || t.includes('بدون پوست');
    const isSkinOn =
      p.includes('skin on') ||
      p.includes('skin-on') ||
      p.includes('with skin') ||
      t.includes('با پوست');
    const isSmoked = p.includes('smoked') || t.includes('دودی');
    const isMarinated =
      p.includes('marinat') ||
      p.includes('butter') ||
      p.includes('teochew') ||
      t.includes('ماریناد') ||
      t.includes('طعم‌دار');
    const isFrozen =
      p.includes('frozen') || p.includes('iqf') || t.includes('منجمد');
    const isWholeCleaned =
      p.includes('cleaned') || p.includes('gutted') || t.includes('پاک‌شده');
    const isWhole = p.includes('whole') || t.includes('کامل');

    const tempSuffix = isFrozen ? ' منجمد' : ' تازه';
    const skinNote = isSkinless ? ' بدون پوست' : isSkinOn ? ' با پوست' : '';

    if (isSmoked && isSteak) {
      return {
        nameFa: 'استیک دودی ماهی باراموندی',
        cutFa: 'استیک دودی',
      };
    }
    if (isSmoked) {
      return {
        nameFa: 'فیله دودی ماهی باراموندی',
        cutFa: 'فیله دودی',
      };
    }
    if (isSteak) {
      return {
        nameFa: `استیک ماهی باراموندی${tempSuffix}`,
        cutFa: 'استیکی',
      };
    }
    if (isPortion) {
      return {
        nameFa: `قطعه فیله ماهی باراموندی${skinNote}${isMarinated ? ' مرینیت‌شده' : tempSuffix}`,
        cutFa: 'قطعه فیله (پرشن)',
      };
    }
    if (isSlice) {
      return {
        nameFa: `فیله ورقه‌ای ماهی باراموندی${skinNote}${tempSuffix}`,
        cutFa: 'فیله ورقه‌ای',
      };
    }
    if (isFillet || isSkinOn || isSkinless) {
      return {
        nameFa: `فیله ماهی باراموندی${skinNote}${isMarinated ? ' مرینیت‌شده' : tempSuffix}`,
        cutFa: isSkinless
          ? 'فیله بدون پوست'
          : isSkinOn
            ? 'فیله با پوست'
            : 'فیله شده',
      };
    }
    if (isWholeCleaned) {
      return {
        nameFa: `ماهی باراموندی کامل پاک‌شده${tempSuffix}`,
        cutFa: 'کامل پاک‌شده',
      };
    }
    if (isWhole) {
      return {
        nameFa: `ماهی باراموندی کامل پاک‌نشده${tempSuffix}`,
        cutFa: 'کامل پاک‌نشده',
      };
    }
    if (isMarinated) {
      return {
        nameFa: 'ماهی باراموندی کامل مرینیت‌شده',
        cutFa: 'کامل مرینیت‌شده',
      };
    }
    return {
      nameFa: 'ماهی باراموندی کامل',
      cutFa: 'کامل',
    };
  }

  // 4. General fallback (always strip weights/units)
  const isFillet = p.includes('fillet') || p.includes('file') || t.includes('فیله');
  const isSteak = p.includes('steak') || t.includes('استیک');
  const isCleaned = p.includes('cleaned') || p.includes('gutted') || t.includes('پاک‌شده');
  const cleanName = stripWeightsFromProductName(r.product || '');
  return {
    nameFa: cleanName || 'محصول دریایی',
    cutFa: isFillet
      ? 'فیله شده'
      : isSteak
        ? 'استیکی'
        : isCleaned
          ? 'کامل پاک‌شده'
          : 'کامل پاک‌نشده',
  };
}

const CUT_DISPLAY_ORDER = [
  'فیله شده',
  'برش قطعه فیله (پرشن)',
  'استیکی',
  'برش افقی',
  'ورقه‌ای (اسلایس)',
  'مکعبی (کوبس)',
  'کامل شکم‌خالی',
  'تن پاک بدون سر و دم',
  'پاک نشده',
];

function collectCutLabelsFromText(raw: string, out: Set<string>): void {
  const t = raw.trim();
  if (!t || /^نامشخص$/i.test(t)) return;

  const isCube = /\b(kubes|cube bites?)\b/i.test(t) || t.includes('مکعبی');
  if (isCube) {
    out.add('مکعبی (کوبس)');
  }

  const isSlice =
    !isCube &&
    (/\b(slices?|sliced|räucherlachs|saumon fum[ée]|gravlax|cold[- ]smoked)\b/i.test(t) ||
      t.includes('اسلایس') ||
      t.includes('ورقه‌ای'));
  if (isSlice) {
    out.add('ورقه‌ای (اسلایس)');
  }

  const isPortion = /\b(portions?|pav[eé])\b/i.test(t) || t.includes('پرشن');
  if (isPortion) {
    out.add('برش قطعه فیله (پرشن)');
  }

  const hasExplicitFillet =
    /\b(whole fillets?|fillets?\s*pbi|classic fillets?|skin\s*fillets?|map\s*fillets?|organic.*fillets?|bistro.*fillets?|smoked.*fillet)\b/i.test(
      t
    ) || t.includes('فیله کامل');

  const isFillet =
    hasExplicitFillet ||
    (!isSlice &&
      !isCube &&
      !isPortion &&
      (/\b(fillets?|filet|fileti|filetto|filetti|lachsfilet|trimmed side|salmon side|trim\s*[a-e])\b/i.test(
        t
      ) ||
        t.includes('phi lê') ||
        t.includes('فیله') ||
        t.includes('یک طرف')));
  if (isFillet) {
    out.add('فیله شده');
  }

  if (/\b(steaks?|tranci|odrezak)\b/i.test(t) || t.includes('استیک')) {
    out.add('استیکی');
  }

  if (/\b(butterfly|split)\b/i.test(t) || t.includes('برش افقی')) {
    out.add('برش افقی');
  }

  if (/\b(headless|h&g)\b/i.test(t) || t.includes('بدون سر و دم') || t.includes('تن پاک')) {
    out.add('تن پاک بدون سر و دم');
  }

  if (
    /\b(gutted|cleaned|očiš|ocis|očip|g&s|hog)\b/i.test(t) ||
    t.includes('شکم‌خالی') ||
    t.includes('پاک‌شده')
  ) {
    out.add('کامل شکم‌خالی');
  }

  if (
    /\bwhole\s+round\b/i.test(t) ||
    t.includes('پاک‌نشده') ||
    t.includes('پاک نشده') ||
    t.includes('uncleaned')
  ) {
    out.add('پاک نشده');
  }
}

export function extractRealProductCuts(competitor: {
  ps: PriceRow[];
  intelligence?: {
    consumerSkus?: ConsumerSkuRecord[];
    b2bSpecs?: Array<{
      specName?: string;
      trimAndCutSpecs?: string | null;
    }>;
  };
  research?: CompetitorResearch;
}): string[] {
  const found = new Set<string>();

  const skus = (competitor.intelligence?.consumerSkus || []).filter(
    (s) => s.isActiveOnOfficialSite !== false
  );
  for (const s of skus) {
    collectCutLabelsFromText(`${s.productFormat || ''} ${s.productName || ''}`, found);
  }

  const b2b = competitor.intelligence?.b2bSpecs || [];
  for (const b of b2b) {
    collectCutLabelsFromText(`${b.trimAndCutSpecs || ''} ${b.specName || ''}`, found);
  }

  for (const r of competitor.ps || []) {
    collectCutLabelsFromText(`${r.product || ''} ${r.type || ''}`, found);
  }

  if (found.size === 0) {
    for (const c of competitor.research?.brandProfile?.productCuts || []) {
      collectCutLabelsFromText(`${c.cutType || ''} ${c.details || ''}`, found);
    }
  }

  return Array.from(found).sort((a, b) => {
    const ia = CUT_DISPLAY_ORDER.indexOf(a);
    const ib = CUT_DISPLAY_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

type SkuPackagingGroupKey =
  | 'fresh'
  | 'frozen'
  | 'marinated'
  | 'smoked'
  | 'cooked'
  | 'rte_sushi';

const SKU_PACKAGING_GROUPS: Array<{
  key: SkuPackagingGroupKey;
  indexLabel: string;
  title: string;
  subtitle: string;
}> = [
  {
    key: 'fresh',
    indexLabel: '۰۱',
    title: 'تازه',
    subtitle: 'فیله‌ها و برش‌های ساده تازه',
  },
  {
    key: 'frozen',
    indexLabel: '۰۲',
    title: 'منجمد',
    subtitle: 'محصولات منجمد نیازمند یخ‌زدایی پیش از طبخ',
  },
  {
    key: 'marinated',
    indexLabel: '۰۳',
    title: 'مرینیت شده',
    subtitle: 'محصولات تازه طعم‌دار، مرینیت‌شده و همراه با کره یا سس سبزیجات',
  },
  {
    key: 'smoked',
    indexLabel: '۰۴',
    title: 'دودی',
    subtitle: 'محصولات دودی سرد، دودی گرم و لایت‌اسموک',
  },
  {
    key: 'cooked',
    indexLabel: '۰۵',
    title: 'پخته شده',
    subtitle: 'محصولات پخته‌شده در دمای پایین و آماده مصرف غیر دودی',
  },
  {
    key: 'rte_sushi',
    indexLabel: '۰۶',
    title: 'سوشی، رپ و اونیگیری',
    subtitle: 'محصولات آماده مصرف خرده‌فروشی',
  },
];

function classifySkuPackagingGroup(sku: ConsumerSkuRecord): SkuPackagingGroupKey {
  const nameAndSlug = `${sku.productName} ${sku.skuSlug}`;
  const combined = `${nameAndSlug} ${sku.productFormat || ''} ${sku.category || ''}`;
  const isNotSmoked = /pas[- ]fum[eé]/i.test(nameAndSlug);
  const imgUrl = sku.imageUrl || '';
  const cook = sku.cookingInstructions || '';
  const url = sku.officialProductUrl || '';

  if (/\b(sushi|wrap|wraps|onigiri)\b/i.test(combined)) {
    return 'rte_sushi';
  }

  if (
    /traiteur/i.test(combined) ||
    /cuit basse temp[ée]rature/i.test(`${sku.evidenceExcerpt || ''} ${sku.productNameFa || ''}`)
  ) {
    return 'cooked';
  }

  if (/marinierter-lachs/i.test(url) || /(marinierter|friluft)/i.test(combined)) {
    return 'marinated';
  }

  if (
    sku.freshOrFrozen === 'chilled_smoked' ||
    (!isNotSmoked && /(smoked|saumon[- ]fum[eé]|räucher|raeucher|smøk|bite[- ]breaks)/i.test(combined))
  ) {
    return 'smoked';
  }

  if (
    sku.freshOrFrozen === 'frozen' ||
    /thaw before cooking|tiefgefroren|\(tk\)/i.test(`${cook} ${combined}`) ||
    /_FZ_|fingerfood-tk|burger-tk|viking-burger|cube-bites|sizzle-sticks/i.test(`${imgUrl} ${url} ${sku.skuSlug}`) ||
    (sku.freshOrFrozen === 'thaw_and_cook' &&
      !/_FNF_/i.test(imgUrl) &&
      !/mowi-single-portions/i.test(url))
  ) {
    return 'frozen';
  }

  if (
    /(gravlax|pas[- ]fum[eé]|mariniert|red[- ]thai|mediterran|friluft|infused|infusions|seasoned|butter|bistro|honey.?maple|sweet.?bourbon|tuscan.?herb|garlic.?herb|ginger.?chilli|korean.?bbq|marinad|flavour|flavor|piri)/i.test(
      combined
    )
  ) {
    return 'marinated';
  }

  return 'fresh';
}

export const CompetitorMonitorView: React.FC<CompetitorMonitorViewProps> = ({
  competitors,
  prices,
  selectedId,
  onSelectId,
  onUpdateCompetitor,
  onAddCompetitor,
}) => {
  const [search, setSearch] = useState('');
  const [selectedRegions, setSelectedRegions] = useState<Set<string>>(
    new Set()
  );
  const [isRegionOpen, setIsRegionOpen] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>('tabs');
  const [activeTab, setActiveTab] = useState<TabKey>('pk');
  const [selectedProductTypes, setSelectedProductTypes] = useState<Set<string>>(
    new Set()
  );
  const [packagingMarketFilter, setPackagingMarketFilter] = useState<string>('ALL');
  const [packagingGroupFilter, setPackagingGroupFilter] = useState<
    SkuPackagingGroupKey | 'ALL'
  >('ALL');
  const [openPackagingGroups, setOpenPackagingGroups] = useState<
    Set<SkuPackagingGroupKey>
  >(() => new Set(['fresh']));
  const togglePackagingGroupOpen = (groupKey: SkuPackagingGroupKey) => {
    setOpenPackagingGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupKey)) {
        next.delete(groupKey);
      } else {
        next.add(groupKey);
      }
      return next;
    });
  };
  const [packagingOnlyNewFilter, setPackagingOnlyNewFilter] = useState<boolean>(false);
  const [expandedSkuKeys, setExpandedSkuKeys] = useState<Set<string>>(() => new Set());
  const toggleSkuExpanded = (skuKey: string) => {
    setExpandedSkuKeys((prev) => {
      const next = new Set(prev);
      if (next.has(skuKey)) {
        next.delete(skuKey);
      } else {
        next.add(skuKey);
      }
      return next;
    });
  };
  const [showSourcesList, setShowSourcesList] = useState(false);
  const [compareIds, setCompareIds] = useState<number[]>([12, 7, 5]);

  // Add Competitor Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCompForm, setNewCompForm] = useState({
    name: '',
    country: '',
    group: 'باراماندی',
    pri: 'اول',
    note: '',
    logoUrl: '',
  });

  // Editing states
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [metaDraft, setMetaDraft] = useState({ status: '', note: '' });
  const [isEditingTab, setIsEditingTab] = useState(false);
  const [researchDraft, setResearchDraft] = useState<CompetitorResearch>(
    createEmptyResearch()
  );

  // Draft sub-forms inside edit mode
  const [newSwatch, setNewSwatch] = useState({ hex: '#0E8A8F', name: '' });
  const [newGalleryItem, setNewGalleryItem] = useState({
    title: '',
    caption: '',
    imageUrl: '',
  });
  const [identityChangesText, setIdentityChangesText] = useState('');
  const [packagingTypesText, setPackagingTypesText] = useState('');
  const [labelSpecsText, setLabelSpecsText] = useState('');
  const [technologiesText, setTechnologiesText] = useState('');
  const [techChangesText, setTechChangesText] = useState('');
  const [speciesText, setSpeciesText] = useState('');
  const [productCutsText, setProductCutsText] = useState('');
  const [onlineStoresText, setOnlineStoresText] = useState('');

  const [newProductForm, setNewProductForm] = useState<
    Omit<CompetitorNewProduct, 'id'>
  >({
    name: '',
    category: '',
    launchDate: '',
    monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
    isAddedInLatestCycle: true,
    market: '',
    notes: '',
    imageUrl: '',
  });

  // Lightbox preview modal
  const [lightbox, setLightbox] = useState<{
    imageUrl: string;
    title: string;
    caption?: string;
  } | null>(null);

  const enrichedCompetitors = useMemo(() => {
    const mapped = competitors.map((c) => {
      const cs = c.country
        .split(/[،/]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const rg = [...new Set(cs.map((x) => COMPETITOR_REGION_MAP[x] || 'سایر'))];
      const mappedBrands = COMPETITOR_BRAND_MAP[c.id] || [];
      const linkedFromPrices = prices.filter((r) => mappedBrands.includes(r.brand));
      const combined = [...(c.marketProducts || []), ...linkedFromPrices];
      const seenIds = new Set<number>();
      const ps = combined.filter((row) => {
        if (!Number.isFinite(row.usd) || row.usd <= 0) return false;
        if (seenIds.has(row.id)) return false;
        seenIds.add(row.id);
        return true;
      });
      return { ...c, cs, rg, ps };
    });

    const isComplete = (status?: string) =>
      status === 'تکمیل‌شده' || status === 'تکمیل';

    return [...mapped].sort((a, b) => {
      const aComplete = isComplete(a.status) ? 0 : 1;
      const bComplete = isComplete(b.status) ? 0 : 1;
      return aComplete - bComplete;
    });
  }, [competitors, prices]);

  const barramundiBenchmarkPrices = useMemo(
    () => prices.filter((p) => isBarramundiFreshPlainFilletRow(p, competitors)),
    [prices, competitors]
  );

  const globalBenchmark = useMemo(() => {
    const vals = barramundiBenchmarkPrices.map((p) => p.usd);
    if (!vals.length) return { min: 0, med: 0, max: 0 };
    return {
      min: Math.min(...vals),
      med: median(vals),
      max: Math.max(...vals),
    };
  }, [barramundiBenchmarkPrices]);

  const query = search.toLowerCase().trim();

  const matchesCompetitor = (c: EnrichedCompetitor, ignoreRegion = false) => {
    if (query && !`${c.name} ${c.country}`.toLowerCase().includes(query)) {
      return false;
    }
    if (
      !ignoreRegion &&
      selectedRegions.size > 0 &&
      !c.rg.some((r) => selectedRegions.has(r))
    ) {
      return false;
    }
    return true;
  };

  const allRegions = useMemo(
    () => [...new Set(enrichedCompetitors.flatMap((c) => c.rg))],
    [enrichedCompetitors]
  );

  const filteredList = useMemo(
    () => enrichedCompetitors.filter((c) => matchesCompetitor(c)),
    [enrichedCompetitors, selectedRegions, query]
  );

  const selectedCompetitor = useMemo(() => {
    return (
      enrichedCompetitors.find((c) => c.id === selectedId) ||
      enrichedCompetitors[0]
    );
  }, [enrichedCompetitors, selectedId]);

  const currentIdxInFiltered = useMemo(
    () => filteredList.findIndex((c) => c.id === selectedCompetitor.id),
    [filteredList, selectedCompetitor.id]
  );

  const handleSelectCompetitor = (id: number) => {
    onSelectId(id);
    setSelectedProductTypes(new Set());
    setPackagingMarketFilter('ALL');
    setPackagingGroupFilter('ALL');
    setOpenPackagingGroups(new Set(['fresh']));
    setPackagingOnlyNewFilter(false);
    setIsEditingMeta(false);
    setIsEditingTab(false);
    if (viewMode === 'compare') {
      setViewMode('tabs');
    }
  };

  const handleToggleCompareId = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleCreateCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompForm.name.trim() || !newCompForm.country.trim()) return;
    const createdId = onAddCompetitor({
      name: newCompForm.name.trim(),
      country: newCompForm.country.trim(),
      group: newCompForm.group.trim() || 'سایر',
      pri: newCompForm.pri,
      status: 'بررسی نشده',
      note: newCompForm.note.trim(),
      logoUrl: newCompForm.logoUrl.trim() || undefined,
    });
    setNewCompForm({
      name: '',
      country: '',
      group: 'باراماندی',
      pri: 'اول',
      note: '',
      logoUrl: '',
    });
    setIsAddModalOpen(false);
    onSelectId(createdId);
    setViewMode('tabs');
  };

  const toggleRegion = (region: string) => {
    setSelectedRegions((prev) => {
      const next = new Set(prev);
      if (next.has(region)) next.delete(region);
      else next.add(region);
      return next;
    });
  };

  const handleStartEditMeta = () => {
    setMetaDraft({
      status: selectedCompetitor.status,
      note: selectedCompetitor.note,
    });
    setIsEditingMeta(true);
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCompetitor(selectedCompetitor.id, {
      status: metaDraft.status,
      note: metaDraft.note.trim(),
    });
    setIsEditingMeta(false);
  };

  const currentResearch: CompetitorResearch =
    selectedCompetitor.research || createEmptyResearch();

  React.useEffect(() => {
    setPackagingMarketFilter('ALL');
    setPackagingGroupFilter('ALL');
    setOpenPackagingGroups(new Set(['fresh']));
    setShowSourcesList(false);
  }, [selectedCompetitor.id]);

  const handleStartEditTab = () => {
    const empty = createEmptyResearch();
    const cloned: CompetitorResearch = JSON.parse(
      JSON.stringify(currentResearch)
    );
    if (!cloned.brandProfile) {
      cloned.brandProfile = empty.brandProfile;
    }
    if (!cloned.visualIdentity.swatches) {
      cloned.visualIdentity.swatches = extractFallbackSwatches(
        cloned.visualIdentity.brandColors
      );
    }
    if (!cloned.visualIdentity.logoUrl && selectedCompetitor.logoUrl) {
      cloned.visualIdentity.logoUrl = selectedCompetitor.logoUrl;
    }
    if (!cloned.packaging.gallery) {
      cloned.packaging.gallery = [];
    }
    if (!cloned.marketPosition) {
      cloned.marketPosition = empty.marketPosition;
    }

    setIdentityChangesText(
      formatTimelineLines(cloned.visualIdentity.identityChanges)
    );
    setPackagingTypesText(
      formatPackagingTypeLines(cloned.packaging.packagingTypes)
    );
    setLabelSpecsText((cloned.packaging.labelSpecs || []).join('\n'));
    setTechnologiesText(formatTechLines(cloned.packagingTech.technologies));
    setTechChangesText(formatTimelineLines(cloned.packagingTech.techChanges));
    setSpeciesText((cloned.brandProfile?.species || []).join('، '));
    setProductCutsText(formatCutLines(cloned.brandProfile?.productCuts));
    setOnlineStoresText((cloned.brandProfile?.onlineStores || []).join('\n'));

    setResearchDraft(cloned);
    setIsEditingTab(true);
  };

  const handleSaveTab = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBrandProfile = {
      ...(researchDraft.brandProfile || {}),
      species: speciesText
        .split(/[،,\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
      productCuts: parseCutLines(productCutsText),
      onlineStores: onlineStoresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const nextResearch: CompetitorResearch = {
      ...researchDraft,
      brandProfile: parsedBrandProfile,
      visualIdentity: {
        ...researchDraft.visualIdentity,
        identityChanges: parseTimelineLines(identityChangesText),
      },
      packaging: {
        ...researchDraft.packaging,
        packagingTypes: parsePackagingTypeLines(packagingTypesText),
        labelSpecs: labelSpecsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      packagingTech: {
        ...researchDraft.packagingTech,
        technologies: parseTechLines(technologiesText),
        techChanges: parseTimelineLines(techChangesText),
      },
    };
    onUpdateCompetitor(selectedCompetitor.id, { research: nextResearch });
    setIsEditingTab(false);
  };

  const handleAddSwatchToDraft = () => {
    if (!newSwatch.hex) return;
    setResearchDraft((prev) => ({
      ...prev,
      visualIdentity: {
        ...prev.visualIdentity,
        swatches: [
          ...(prev.visualIdentity.swatches || []),
          {
            hex: newSwatch.hex.toUpperCase(),
            name: newSwatch.name.trim() || newSwatch.hex.toUpperCase(),
          },
        ],
      },
    }));
    setNewSwatch({ hex: '#0E8A8F', name: '' });
  };

  const handleRemoveSwatchFromDraft = (idx: number) => {
    setResearchDraft((prev) => ({
      ...prev,
      visualIdentity: {
        ...prev.visualIdentity,
        swatches: (prev.visualIdentity.swatches || []).filter(
          (_, i) => i !== idx
        ),
      },
    }));
  };

  const handleAddGalleryItemToDraft = () => {
    if (!newGalleryItem.imageUrl.trim() || !newGalleryItem.title.trim()) return;
    const item: PackagingGalleryItem = {
      id: `pkg-${Date.now()}`,
      title: newGalleryItem.title.trim(),
      caption: newGalleryItem.caption.trim() || undefined,
      imageUrl: newGalleryItem.imageUrl.trim(),
    };
    setResearchDraft((prev) => ({
      ...prev,
      packaging: {
        ...prev.packaging,
        gallery: [...(prev.packaging.gallery || []), item],
      },
    }));
    setNewGalleryItem({ title: '', caption: '', imageUrl: '' });
  };

  const handleRemoveGalleryItemFromDraft = (id: string) => {
    setResearchDraft((prev) => ({
      ...prev,
      packaging: {
        ...prev.packaging,
        gallery: (prev.packaging.gallery || []).filter((g) => g.id !== id),
      },
    }));
  };

  const handleUploadPackagingImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsCompressedDataUrl(file);
    setNewGalleryItem((prev) => ({
      ...prev,
      imageUrl: dataUrl,
      title: prev.title || file.name.replace(/\.[^.]+$/, ''),
    }));
  };

  const handleUploadNewProductImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsCompressedDataUrl(file);
    setNewProductForm((prev) => ({ ...prev, imageUrl: dataUrl }));
  };

  const handleAddNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.name.trim()) return;
    const updated: CompetitorResearch = {
      ...currentResearch,
      newProducts: [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: newProductForm.name.trim(),
          category: newProductForm.category.trim(),
          launchDate: newProductForm.launchDate.trim(),
          monitoringCycle: newProductForm.monitoringCycle?.trim() || 'پایش جدید',
          isAddedInLatestCycle: Boolean(newProductForm.isAddedInLatestCycle),
          market: newProductForm.market?.trim() || undefined,
          notes: newProductForm.notes.trim(),
          imageUrl: newProductForm.imageUrl?.trim() || undefined,
        },
        ...currentResearch.newProducts,
      ],
    };
    onUpdateCompetitor(selectedCompetitor.id, { research: updated });
    setNewProductForm({
      name: '',
      category: '',
      launchDate: '',
      monitoringCycle: 'پایش ۲۰۲۵–۲۰۲۶',
      isAddedInLatestCycle: true,
      market: '',
      notes: '',
      imageUrl: '',
    });
    setIsEditingTab(false);
  };

  const handleRemoveNewProduct = (prodId: string) => {
    const updated: CompetitorResearch = {
      ...currentResearch,
      newProducts: currentResearch.newProducts.filter((p) => p.id !== prodId),
    };
    onUpdateCompetitor(selectedCompetitor.id, { research: updated });
  };

  const productTypes = useMemo(
    () => [...new Set(selectedCompetitor.ps.map((r) => r.type))],
    [selectedCompetitor.ps]
  );

  const visibleProducts = useMemo(() => {
    if (selectedProductTypes.size === 0) return selectedCompetitor.ps;
    return selectedCompetitor.ps.filter((r) =>
      selectedProductTypes.has(r.type)
    );
  }, [selectedCompetitor.ps, selectedProductTypes]);

  const priceWeights = useMemo(() => {
    const list = selectedCompetitor.ps
      .map((r) => r.g)
      .filter((w): w is number => typeof w === 'number' && w > 0);
    if (selectedCompetitor.ps.some((r) => r.product?.includes('1100'))) {
      list.push(1100);
    }
    return list;
  }, [selectedCompetitor.ps]);

  const officialSkuWeightEntries = useMemo(() => {
    const skus = selectedCompetitor.intelligence?.consumerSkus || [];
    const seen = new Map<number, string>();
    skus.forEach((s) => {
      if (typeof s.weightGrams === 'number' && s.weightGrams > 0) {
        const rounded = Math.round(s.weightGrams);
        if (!seen.has(rounded)) {
          const ozTag =
            s.originalWeightUnit === 'oz' && s.originalWeightValue
              ? ` (${s.originalWeightValue}oz)`
              : '';
          seen.set(rounded, `${rounded}g${ozTag}`);
        }
      }
      if (s.skuSlug?.includes('900-1100g') || s.productName?.includes('1100')) {
        seen.set(1100, '1100g');
      }
    });
    return Array.from(seen.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([grams, label]) => ({ grams, label }));
  }, [selectedCompetitor.intelligence?.consumerSkus]);

  const weights = useMemo(
    () => [...priceWeights, ...officialSkuWeightEntries.map((e) => e.grams)],
    [priceWeights, officialSkuWeightEntries]
  );

  const storeCount = useMemo(
    () => new Set(selectedCompetitor.ps.map((r) => r.store)).size,
    [selectedCompetitor.ps]
  );

  const brandProfile = currentResearch.brandProfile;
  const resolvedSpecies = brandProfile?.species || [];
  const resolvedCutItems = useMemo<string[]>(
    () => extractRealProductCuts(selectedCompetitor),
    [selectedCompetitor]
  );

  const resolvedOnlineStores = useMemo(() => {
    if (brandProfile?.onlineStores?.length) return brandProfile.onlineStores;
    return [...new Set(selectedCompetitor.ps.map((r) => r.store))];
  }, [brandProfile?.onlineStores, selectedCompetitor.ps]);

  const displayedSwatches = useMemo(() => {
    if (currentResearch.visualIdentity.swatches?.length) {
      return currentResearch.visualIdentity.swatches;
    }
    return extractFallbackSwatches(currentResearch.visualIdentity.brandColors);
  }, [
    currentResearch.visualIdentity.swatches,
    currentResearch.visualIdentity.brandColors,
  ]);

  const quickLinks = useMemo<SocialLinkItem[]>(() => {
    const isMowi =
      selectedCompetitor.id === 12 ||
      selectedCompetitor.name.toUpperCase().includes('MOWI') ||
      selectedCompetitor.name.includes('مووی');

    const baseLinks = currentResearch.visualIdentity.socialLinks || [];

    if (isMowi) {
      const seenUrls = new Set<string>();
      const result: SocialLinkItem[] = [];

      for (const portal of MOWI_VERIFIED_REGIONAL_PORTALS) {
        const norm = portal.url.replace(/\/+$/, '').toLowerCase();
        seenUrls.add(norm);
        result.push(portal);
      }

      for (const item of baseLinks) {
        const norm = item.url.replace(/\/+$/, '').toLowerCase();
        if (!seenUrls.has(norm)) {
          seenUrls.add(norm);
          result.push(item);
        }
      }

      return result;
    }

    if (baseLinks.length) {
      return baseLinks;
    }
    if (currentResearch.visualIdentity.website) {
      return [
        {
          platform: 'website',
          label: 'وب‌سایت رسمی',
          url: currentResearch.visualIdentity.website,
        },
      ];
    }
    return [];
  }, [
    selectedCompetitor.id,
    selectedCompetitor.name,
    currentResearch.visualIdentity.socialLinks,
    currentResearch.visualIdentity.website,
  ]);

  const visualIdentityChangeLogs = useMemo(
    () =>
      (selectedCompetitor.intelligence?.changeLogs || []).filter(
        (c) =>
          c.changeDomain === 'visual_identity' ||
          c.changeDomain === 'packaging_design'
      ),
    [selectedCompetitor.intelligence?.changeLogs]
  );

  const packagingTechChangeLogs = useMemo(
    () =>
      (selectedCompetitor.intelligence?.changeLogs || []).filter(
        (c) => c.changeDomain === 'packaging_tech'
      ),
    [selectedCompetitor.intelligence?.changeLogs]
  );

  const marketPolicyChangeLogs = useMemo(
    () =>
      (selectedCompetitor.intelligence?.changeLogs || []).filter(
        (c) =>
          c.changeDomain === 'certification_policy' ||
          c.changeDomain === 'market_position'
      ),
    [selectedCompetitor.intelligence?.changeLogs]
  );

  const hasVisualIdentityData = Boolean(
    currentResearch.visualIdentity.website ||
      currentResearch.visualIdentity.socialMedia ||
      currentResearch.visualIdentity.brandColors ||
      displayedSwatches.length > 0 ||
      currentResearch.visualIdentity.logoNotes ||
      visualIdentityChangeLogs.length > 0 ||
      (currentResearch.visualIdentity.identityChanges?.length ?? 0) > 0
  );

  const activeOfficialSkus = useMemo(
    () =>
      (selectedCompetitor.intelligence?.consumerSkus || []).filter(
        (s) => s.isActiveOnOfficialSite
      ),
    [selectedCompetitor.intelligence?.consumerSkus]
  );

  const nonFishSkus = useMemo(
    () =>
      activeOfficialSkus.filter((s) =>
        /(plant-based|chicken|non-seafood|no fish)/i.test(s.speciesCommon || '')
      ),
    [activeOfficialSkus]
  );

  const officialMarketsBreakdown = useMemo(() => {
    const byMarket = new Map<string, ConsumerSkuRecord[]>();
    activeOfficialSkus.forEach((sku) => {
      const market = sku.marketCountry || 'سایر';
      const list = byMarket.get(market) || [];
      list.push(sku);
      byMarket.set(market, list);
    });

    const sources = selectedCompetitor.intelligence?.sources || [];

    return Array.from(byMarket.entries()).map(([marketCountry, list]) => {
      const cleanMarket = marketCountry.toLowerCase();
      const matchedCatalogSource = sources.find(
        (src) =>
          src.ownership === 'official' &&
          src.sourceType === 'product_catalog' &&
          (src.countryLanguage.toLowerCase().includes(cleanMarket) ||
            (cleanMarket === 'united kingdom' && src.sourceUrl.includes('.co.uk')) ||
            (cleanMarket === 'united states' && src.sourceUrl.includes('.us/')) ||
            (cleanMarket === 'france' && src.sourceUrl.includes('.fr/')) ||
            (cleanMarket === 'germany' && src.sourceUrl.includes('.de/')))
      );
      let fallbackCatalogUrl: string | undefined;
      const firstSkuUrl = list.find((s) => s.officialProductUrl)?.officialProductUrl;
      if (firstSkuUrl) {
        try {
          const origin = new URL(firstSkuUrl).origin;
          const pathSuffix =
            cleanMarket === 'france'
              ? '/produits/'
              : cleanMarket === 'germany'
                ? '/produkte/'
                : '/products/';
          fallbackCatalogUrl = `${origin}${pathSuffix}`;
        } catch {
          fallbackCatalogUrl = firstSkuUrl;
        }
      }
      return {
        marketCountry,
        labelFa: formatMarketLabelFa(marketCountry),
        count: list.length,
        catalogUrl:
          matchedCatalogSource?.sourceUrl ||
          fallbackCatalogUrl ||
          currentResearch.visualIdentity.website ||
          undefined,
      };
    });
  }, [
    activeOfficialSkus,
    selectedCompetitor.intelligence?.sources,
    currentResearch.visualIdentity.website,
  ]);

  const filteredPackagingSkus = useMemo(() => {
    let list = activeOfficialSkus;
    if (packagingMarketFilter !== 'ALL') {
      list = list.filter((s) => s.marketCountry === packagingMarketFilter);
    }
    if (packagingOnlyNewFilter) {
      list = list.filter((s) => s.isAddedInLatestCycle);
    }
    return list;
  }, [activeOfficialSkus, packagingMarketFilter, packagingOnlyNewFilter]);

  const hasPackagingData = Boolean(
    activeOfficialSkus.length > 0 ||
      (selectedCompetitor.intelligence?.consumerSkus?.length ?? 0) > 0 ||
      (selectedCompetitor.intelligence?.b2bSpecs?.length ?? 0) > 0 ||
      currentResearch.packaging.format ||
      currentResearch.packaging.weightRange ||
      currentResearch.packaging.designNotes ||
      (currentResearch.packaging.gallery?.length ?? 0) > 0 ||
      (currentResearch.packaging.labelSpecs?.length ?? 0) > 0
  );

  const hasPackagingTechData = Boolean(
    currentResearch.packagingTech.technology ||
      currentResearch.packagingTech.shelfLife ||
      currentResearch.packagingTech.chilledShelfLife ||
      currentResearch.packagingTech.frozenShelfLife ||
      currentResearch.packagingTech.storageCondition ||
      currentResearch.packagingTech.trayMaterial ||
      currentResearch.packagingTech.traceability ||
      currentResearch.packagingTech.notes ||
      packagingTechChangeLogs.length > 0 ||
      (currentResearch.packagingTech.technologies?.length ?? 0) > 0 ||
      (currentResearch.packagingTech.techChanges?.length ?? 0) > 0 ||
      (selectedCompetitor.intelligence?.companyPolicies?.length ?? 0) > 0 ||
      (selectedCompetitor.intelligence?.sources?.length ?? 0) > 0 ||
      (selectedCompetitor.intelligence?.pdfs?.length ?? 0) > 0
  );

  const marketPos: CompetitorMarketPosition = currentResearch.marketPosition || {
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
  };

  const isSelectedMowi =
    selectedCompetitor.id === 12 || /mowi/i.test(selectedCompetitor.name);
  const brandRatioBundle = BRAND_MARKET_RATIOS[selectedCompetitor.id];

  const effectiveSalesRatio =
    marketPos.salesRatio ||
    brandRatioBundle?.salesRatio ||
    (isSelectedMowi ? MOWI_SALES_RATIO : undefined);

  const effectiveExportRatio =
    marketPos.exportDomesticRatio ||
    brandRatioBundle?.exportDomesticRatio ||
    (isSelectedMowi ? MOWI_EXPORT_DOMESTIC_RATIO : undefined);

  const hasScaleOrOriginData = Boolean(
    marketPos.annualVolume ||
      marketPos.marketShare ||
      marketPos.farmingOrigins ||
      marketPos.targetMarkets
  );

  const hasSwotData = Boolean(
    marketPos.swot.strengths.length > 0 ||
      marketPos.swot.weaknesses.length > 0 ||
      marketPos.swot.opportunities.length > 0 ||
      marketPos.swot.threats.length > 0
  );

  const hasMarketPositionData = Boolean(
    hasScaleOrOriginData ||
      marketPos.channels.length > 0 ||
      effectiveSalesRatio ||
      effectiveExportRatio ||
      marketPos.certifications.length > 0 ||
      hasSwotData ||
      resolvedSpecies.length > 0 ||
      resolvedOnlineStores.length > 0 ||
      marketPolicyChangeLogs.length > 0 ||
      brandProfile?.skuCountLabel
  );

  const isCromarisSelected =
    selectedCompetitor.id === 9 || /cromaris/i.test(selectedCompetitor.name);

  const competitorPriceStats = useMemo(() => {
    const freshPlainRows = selectedCompetitor.ps.filter((p) => {
      if (!isCompetitorFreshPlainFilletRow(p, competitors)) return false;
      if (isCromarisSelected) {
        return /(brancin|spigola|sea\s*bass|seabass)/i.test(p.product || '');
      }
      return true;
    });
    const vals = freshPlainRows.map((p) => p.usd);
    if (!vals.length) return null;
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const med = median(vals);
    const diffPct =
      globalBenchmark.med > 0
        ? Math.round(((med - globalBenchmark.med) / globalBenchmark.med) * 100)
        : 0;
    return { min, med, max, diffPct, count: vals.length };
  }, [selectedCompetitor.ps, isCromarisSelected, competitors, globalBenchmark.med]);

  const comparedCompetitors = useMemo(
    () =>
      compareIds
        .map((id) => enrichedCompetitors.find((c) => c.id === id))
        .filter((c): c is EnrichedCompetitor => Boolean(c)),
    [compareIds, enrichedCompetitors]
  );

  const primaryBrandColor =
    displayedSwatches.find((s) => !isLightHex(s.hex))?.hex || 'var(--hd)';

  const logoBadgeText =
    currentResearch.visualIdentity.logoMark ||
    selectedCompetitor.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

  const renderVisualIdentityView = () =>
    hasVisualIdentityData ? (
      <div className="space-y-6 text-xs">
        {displayedSwatches.length > 0 && (
          <div>
            <div className="mb-3 font-semibold text-[var(--mu)]">
              پالت رنگ برند
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {displayedSwatches.map((swatch, idx) => (
                <div
                  key={`${swatch.hex}-${idx}`}
                  className="overflow-hidden rounded-lg border border-[var(--bd)] bg-[var(--sf)]"
                >
                  <div
                    className="h-14 w-full border-b border-[var(--bd)]"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="px-2.5 py-2">
                    <div className="truncate font-semibold text-[var(--tx)]">
                      {swatch.name}
                    </div>
                    <div
                      dir="ltr"
                      className="font-mono-nums mt-0.5 text-left text-[11px] text-[var(--mu)]"
                    >
                      {swatch.hex}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(quickLinks.length > 0 || currentResearch.visualIdentity.socialMedia) && (
          <div className="border-t border-[var(--bd)] pt-5">
            <div className="mb-3 font-semibold text-[var(--mu)]">
              وب‌سایت و شبکه‌های اجتماعی
            </div>
            {quickLinks.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {quickLinks.map((item) => (
                  <a
                    key={item.url + item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-xs font-medium text-[var(--tx)] transition-colors duration-150 hover:border-[var(--ac)] hover:bg-[var(--acs)]"
                  >
                    {renderSocialIcon(item.platform)}
                    <span>{item.label}</span>
                    <ExternalLink className="h-3 w-3 text-[var(--mu)]" />
                  </a>
                ))}
              </div>
            )}
            {currentResearch.visualIdentity.socialMedia && (
              <p className="mt-2.5 text-[var(--mu)]">
                {currentResearch.visualIdentity.socialMedia}
              </p>
            )}
          </div>
        )}

        {currentResearch.visualIdentity.logoNotes && (
          <div className="border-t border-[var(--bd)] pt-5">
            <div className="mb-1.5 font-semibold text-[var(--mu)]">
              تحلیل لوگو و لحن بصری
            </div>
            <p className="max-w-3xl leading-relaxed text-[var(--tx)]">
              {currentResearch.visualIdentity.logoNotes}
            </p>
          </div>
        )}

        {(() => {
          interface UnifiedChangeCard {
            id: string;
            domainLabel: string;
            periodLabel: string;
            title: string;
            details?: string;
            monitoringCycle?: string | null;
            verificationStatus?: VerificationStatus;
            sourceUrl?: string | null;
            sortWeight: number;
          }

          const cards: UnifiedChangeCard[] = [];
          const seenKeys = new Set<string>();

          // Helper to extract 4-digit Gregorian year from text (supporting Persian & English numerals)
          const parseSortYear = (periodStr?: string, extraText?: string): number => {
            const combined = `${periodStr || ''} ${extraText || ''}`;
            const normalized = combined
              .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
              .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
              .toLowerCase();
            if (normalized.includes('sena') || normalized.includes('بوستون')) {
              return 2024;
            }
            const matches = normalized.match(/\b(19\d{2}|20\d{2})\b/g);
            if (matches && matches.length > 0) {
              const years = matches.map(Number).filter((y) => y >= 1950 && y <= 2035);
              if (years.length > 0) {
                return Math.max(...years);
              }
            }
            return 2000;
          };

          const normalizeKey = (title: string, period: string) => {
            const cleanTitle = title
              .toLowerCase()
              .replace(/[^a-z0-9\u0600-\u06FF]/g, '')
              .replace(/جهانی/g, '');
            const cleanPeriod = period
              .toLowerCase()
              .replace(/[^a-z0-9\u0600-\u06FF]/g, '');
            return `${cleanPeriod}_${cleanTitle.slice(0, 15)}`;
          };

          // 1. Process visualIdentityChangeLogs from intelligence
          for (const cl of visualIdentityChangeLogs) {
            const key = normalizeKey(cl.title, cl.periodLabel || '');
            seenKeys.add(key);
            const periodDisplay =
              cl.periodLabel === 'SENA America Redesign'
                ? '۲۰۲۴ (نمایشگاه SENA)'
                : cl.periodLabel || 'دوره پایش';
            cards.push({
              id: `log-${cl.id}`,
              domainLabel:
                cl.changeDomain === 'packaging_design'
                  ? 'طراحی بسته‌بندی'
                  : 'هویت بصری',
              periodLabel: periodDisplay,
              title: cl.title,
              details: cl.details,
              monitoringCycle: cl.monitoringCycle,
              verificationStatus: cl.verificationStatus,
              sourceUrl: cl.sourceUrl,
              sortWeight: parseSortYear(cl.periodLabel, `${cl.title} ${cl.monitoringCycle || ''}`),
            });
          }

          // 2. Process identityChanges from research
          const rawExtra = currentResearch.visualIdentity.identityChanges || [];
          for (let idx = 0; idx < rawExtra.length; idx++) {
            const ch = rawExtra[idx];
            const key = normalizeKey(ch.title, ch.period || '');
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              cards.push({
                id: `extra-${ch.period}-${idx}`,
                domainLabel: ch.title.includes('بسته‌بندی')
                  ? 'طراحی بسته‌بندی'
                  : 'هویت بصری و ری‌برندینگ',
                periodLabel: ch.period,
                title: ch.title,
                details: ch.details,
                sourceUrl: (ch as BrandTimelineItem).sourceUrl,
                sortWeight: parseSortYear(ch.period, `${ch.title} ${ch.details || ''}`),
              });
            }
          }

          if (cards.length === 0) return null;

          // REVERSE CHRONOLOGICAL SORT: Newest (closest) date to oldest (farthest) date
          cards.sort((a, b) => b.sortWeight - a.sortWeight);

          return (
            <div className="border-t border-[var(--bd)] pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)] md:text-[17px]">
                  <History className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                  <span>تغییرات هویت بصری، ری‌برندینگ و طراحی بسته‌بندی</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] text-[var(--mu)]">
                    چیدمان: از تاریخ نزدیک‌تر به دورتر
                  </span>
                  <span className="font-mono-nums text-[11px] text-[var(--mu)]">
                    {cards.length} مورد تغییر ثبت‌شده
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {cards.map((card) => {
                  const safeUrl = safeHttpUrl(card.sourceUrl);
                  return (
                    <div
                      key={card.id}
                      className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-3.5 space-y-1.5 transition-colors hover:border-[var(--ac)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ac)]">
                            {card.domainLabel}
                          </span>
                          <span className="font-mono-nums text-[11px] font-bold text-[var(--ac)]">
                            {card.periodLabel}
                          </span>
                          <span className="font-bold text-[var(--tx)]">
                            {card.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {card.monitoringCycle && (
                            <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] text-[var(--mu)]">
                              {card.monitoringCycle}
                            </span>
                          )}
                          {card.verificationStatus && (
                            <StatusPill status={card.verificationStatus} />
                          )}
                        </div>
                      </div>
                      {card.details && (
                        <p className="text-[12px] leading-relaxed text-[var(--mu)]">
                          {card.details}
                        </p>
                      )}
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className="inline-flex items-center gap-1 text-[11px] text-[var(--ac)] hover:underline pt-0.5"
                        >
                          <span>مشاهده منبع و مستند مرجع</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    ) : (
      <div className="rounded-lg border border-dashed border-[var(--bd)] py-8 text-center text-xs text-[var(--mu)]">
        وب‌سایت، شبکه‌های اجتماعی، لوگو، تغییرات و رنگ‌های برند هنوز ثبت نشده‌اند.
      </div>
    );

  const renderPackagingView = () =>
    hasPackagingData ? (
      <div className="space-y-6 text-xs">
        {activeOfficialSkus.length > 0 ? (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-base font-bold text-[var(--tx)]">
                  گالری بسته‌بندی محصولات رسمی برند (مطابق کارت SKU)
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--mu)]">
                  <span>تمامی {activeOfficialSkus.length} محصول رسمی استخراج‌شده از سایت‌های برند (بدون حذف یا تجمیع؛ بدون قیمت)</span>
                  {activeOfficialSkus.some((s) => s.isAddedInLatestCycle) && (
                    <button
                      type="button"
                      aria-pressed={packagingOnlyNewFilter}
                      onClick={() => {
                        setPackagingOnlyNewFilter((prev) => !prev);
                        setPackagingGroupFilter('ALL');
                      }}
                      title={
                        packagingOnlyNewFilter
                          ? 'کلیک برای نمایش همه محصولات'
                          : 'کلیک برای فیلتر و نمایش فقط محصولات جدید این پایش'
                      }
                      className={`no-print inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                        packagingOnlyNewFilter
                          ? 'border-[var(--ok)] bg-[var(--ok)] text-white shadow-sm ring-2 ring-[var(--ok)]/25'
                          : 'border-[var(--ok)]/35 bg-[var(--ok)]/15 text-[var(--ok)] hover:border-[var(--ok)] hover:bg-[var(--ok)]/25'
                      }`}
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>
                        {activeOfficialSkus.filter((s) => s.isAddedInLatestCycle).length} محصول جدید با نشان مشخص در این پایش
                      </span>
                      {packagingOnlyNewFilter && (
                        <span className="mr-1 rounded bg-white/20 px-1 py-0.2 text-[9px]">
                          فیلتر فعال · نمایش همه ×
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </div>
              {officialMarketsBreakdown.length > 1 && (
                <div className="no-print flex flex-wrap items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPackagingMarketFilter('ALL')}
                    className={`rounded-md border px-2.5 py-1 transition-colors cursor-pointer ${
                      packagingMarketFilter === 'ALL'
                        ? 'border-[var(--ac)] bg-[var(--acs)] font-semibold text-[var(--ac)]'
                        : 'border-[var(--bd)] bg-[var(--sf2)] text-[var(--mu)] hover:text-[var(--tx)]'
                    }`}
                  >
                    همه ({activeOfficialSkus.length})
                  </button>
                  {officialMarketsBreakdown.map((mk) => (
                    <button
                      key={mk.marketCountry}
                      type="button"
                      onClick={() => setPackagingMarketFilter(mk.marketCountry)}
                      className={`rounded-md border px-2.5 py-1 transition-colors cursor-pointer ${
                        packagingMarketFilter === mk.marketCountry
                          ? 'border-[var(--ac)] bg-[var(--acs)] font-semibold text-[var(--ac)]'
                          : 'border-[var(--bd)] bg-[var(--sf2)] text-[var(--mu)] hover:text-[var(--tx)]'
                      }`}
                    >
                      {mk.labelFa} ({mk.count})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(() => {
              const hasCooked = activeOfficialSkus.some(
                (sku) => classifySkuPackagingGroup(sku) === 'cooked'
              );
              const hasRteSushi = activeOfficialSkus.some(
                (sku) => classifySkuPackagingGroup(sku) === 'rte_sushi'
              );
              const activeGroups = SKU_PACKAGING_GROUPS.filter((g) => {
                if (g.key === 'cooked') return hasCooked;
                if (g.key === 'rte_sushi') return hasRteSushi;
                return true;
              }).map((grp, idx) => ({
                ...grp,
                indexLabel: `۰${idx + 1}`,
              }));

              const grouped = activeGroups.map((grp) => ({
                ...grp,
                items: filteredPackagingSkus.filter(
                  (sku) => classifySkuPackagingGroup(sku) === grp.key
                ),
              }));

              const visibleGroups =
                packagingGroupFilter === 'ALL'
                  ? packagingOnlyNewFilter
                    ? grouped.filter((g) => g.items.length > 0)
                    : grouped
                  : grouped.filter((g) => g.key === packagingGroupFilter);

              return (
                <div className="space-y-6">
                  {/* Clickable Category Filter Buttons */}
                  <div className="no-print space-y-2 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-[11px] text-[var(--mu)]">
                      <span>(برای فیلتر یا لغو فیلتر کلیک کنید):</span>
                      {packagingGroupFilter !== 'ALL' && (
                        <button
                          type="button"
                          onClick={() => setPackagingGroupFilter('ALL')}
                          className="rounded-md border border-[var(--ac)] bg-[var(--sf)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ac)] transition-colors hover:bg-[var(--acs)] cursor-pointer"
                        >
                          نمایش همه دسته‌ها ({filteredPackagingSkus.length})
                        </button>
                      )}
                    </div>
                    <div
                      className={`grid grid-cols-2 gap-2 ${
                        grouped.length >= 6
                          ? 'sm:grid-cols-3 lg:grid-cols-6'
                          : grouped.length === 5
                            ? 'sm:grid-cols-3 lg:grid-cols-5'
                            : 'sm:grid-cols-4'
                      }`}
                    >
                      {grouped.map((grp) => {
                        const isSelected = packagingGroupFilter === grp.key;
                        return (
                          <button
                            key={grp.key}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              const next = packagingGroupFilter === grp.key ? 'ALL' : grp.key;
                              setPackagingGroupFilter(next);
                              if (next !== 'ALL') {
                                setOpenPackagingGroups((openPrev) => {
                                  const copy = new Set(openPrev);
                                  copy.add(next);
                                  return copy;
                                });
                              }
                            }}
                            className={`flex items-center justify-between rounded-md border px-3 py-2 text-right transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[var(--ac)] bg-[var(--acs)] ring-1 ring-[var(--ac)]/30'
                                : packagingGroupFilter !== 'ALL'
                                  ? 'border-[var(--bd)] bg-[var(--sf)] opacity-70 hover:opacity-100 hover:border-[var(--ac)]/50'
                                  : 'border-[var(--bd)] bg-[var(--sf)] hover:border-[var(--ac)]/60 hover:bg-[var(--acs)]/40'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`font-bold truncate ${
                                  isSelected ? 'text-[var(--ac)]' : 'text-[var(--tx)]'
                                }`}
                              >
                                {grp.title}
                              </span>
                            </div>
                            <span className="font-mono-nums shrink-0 text-[11px] font-semibold text-[var(--ac)]">
                              {grp.items.length} SKU
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ordered Category Sections: تازه -> منجمد -> مرینیت شده -> دودی (only first expanded by default) */}
                  {visibleGroups.map((grp) => {
                    const isSectionOpen = openPackagingGroups.has(grp.key);
                    return (
                    <div
                      key={grp.key}
                      className="space-y-3 border-t border-[var(--bd)] pt-4 first:border-t-0 first:pt-0"
                    >
                      <button
                        type="button"
                        aria-expanded={isSectionOpen}
                        onClick={() => togglePackagingGroupOpen(grp.key)}
                        className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-1.5 text-right transition-colors hover:border-[var(--bd)] hover:bg-[var(--sf2)]/70 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h4 className="text-sm font-bold text-[var(--tx)]">
                            {grp.title}
                          </h4>
                          <span className="text-[11px] text-[var(--mu)]">
                            · {grp.subtitle}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono-nums text-[11px] font-semibold text-[var(--mu)]">
                            {grp.items.length} محصول
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-[var(--mu)] transition-transform duration-200 ${
                              isSectionOpen ? 'rotate-180 text-[var(--ac)]' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isSectionOpen && (grp.items.length > 0 ? (
                        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {grp.items.map((sku) => {
                            const skuKey = sku.id || `${sku.marketCountry}-${sku.skuSlug}`;
                            const isExpanded = expandedSkuKeys.has(skuKey);
                            const productTypeLabel = formatSkuProductTypeFa(sku);
                            const weightGramsLabel = formatSkuWeightInGramsFa(sku);
                            const piecesLabel = formatSkuPiecesCountFa(sku);
                            const certsLabel =
                              sku.certifications.length > 0
                                ? sku.certifications.join('، ')
                                : 'در صفحه محصول درج نشده';
                            const techText = resolveSkuPackagingTechText(sku);
                            const linkHost = formatSkuLinkHost(sku.officialProductUrl);

                            return (
                              <article
                                key={skuKey}
                                className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all duration-200 ${
                                  sku.isAddedInLatestCycle
                                    ? 'border-[var(--ok)]/60 bg-[var(--sf2)] shadow-sm'
                                    : 'border-[var(--bd)] bg-[var(--sf2)]'
                                }`}
                              >
                                {sku.isAddedInLatestCycle && (
                                  <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 rounded-md bg-[var(--ok)] px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                                    <Sparkles className="h-3 w-3 shrink-0" />
                                    <span>محصول جدید</span>
                                    {sku.addedDate && (
                                      <span className="font-mono-nums font-semibold opacity-95">
                                        ({sku.addedDate})
                                      </span>
                                    )}
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    if (sku.imageUrl) {
                                      setLightbox({
                                        imageUrl: sku.imageUrl,
                                        title: sku.productNameFa || sku.productName,
                                        caption: `${sku.productName} · ${weightGramsLabel} · ${piecesLabel}`,
                                      });
                                    }
                                  }}
                                  className={`relative block w-full overflow-hidden border-b border-[var(--bd)] bg-white text-right ${
                                    sku.imageUrl ? 'cursor-pointer' : 'cursor-default'
                                  }`}
                                >
                                  {sku.marketCountry && (
                                    <span className="pointer-events-none absolute top-2 left-2 z-20 rounded border border-slate-200 bg-slate-100/95 px-1.5 py-0.5 text-[9px] font-semibold leading-none text-slate-700 shadow-xs">
                                      {formatMarketLabelFa(sku.marketCountry)}
                                    </span>
                                  )}
                                  <ResilientMediaImage
                                    src={sku.imageUrl || undefined}
                                    alt={sku.productName}
                                    fallbackLabel={sku.productName}
                                    objectFit="contain"
                                    className="h-40 w-full transition-transform duration-300 group-hover:scale-[1.03]"
                                  />
                                  {sku.imageUrl && (
                                    <span className="no-print absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                                      <Maximize2 className="h-2.5 w-2.5" />
                                      <span>بزرگ‌نمایی</span>
                                    </span>
                                  )}
                                </button>

                                <dl className="flex flex-1 flex-col gap-1.5 p-3 text-[11px] leading-relaxed">
                                  {/* ۱. اسم محصول به انگلیسی / زبان اصلی */}
                                  <div className="border-b border-[var(--bd)]/60 pb-1.5">
                                    <dt className="text-[10px] font-medium text-[var(--mu)]">
                                      نام محصول (اصلی / انگلیسی):
                                    </dt>
                                    <dd
                                      dir="ltr"
                                      className="text-left text-[12px] font-bold leading-snug text-[var(--tx)]"
                                    >
                                      {sku.productName}
                                    </dd>
                                  </div>

                                  {/* ۲. اسم محصول به فارسی */}
                                  <div className="border-b border-[var(--bd)]/60 pb-1.5">
                                    <dt className="text-[10px] font-medium text-[var(--mu)]">
                                      نام محصول (فارسی):
                                    </dt>
                                    <dd className="font-semibold text-[var(--tx)]">
                                      {sku.productNameFa || sku.productName}
                                    </dd>
                                  </div>

                                  {/* ۳. وزن به گرم */}
                                  <div className="flex items-baseline justify-between gap-2 pt-0.5">
                                    <dt className="shrink-0 text-[10px] text-[var(--mu)]">وزن (گرم):</dt>
                                    <dd className="font-mono-nums text-left font-semibold text-[var(--tx)]">
                                      {weightGramsLabel}
                                    </dd>
                                  </div>

                                  {sku.gtinBarcode && (
                                    <div className="flex items-baseline justify-between gap-2 pt-0.5 border-t border-[var(--bd)]/40 mt-1">
                                      <dt className="shrink-0 text-[10px] text-[var(--mu)]">بارکد GTIN:</dt>
                                      <dd dir="ltr" className="font-mono text-left font-semibold text-[var(--tx)] text-[10px] tracking-wider select-all">
                                        {sku.gtinBarcode}
                                      </dd>
                                    </div>
                                  )}

                                  {isExpanded && (
                                    <div className="mt-1 space-y-1.5 border-t border-[var(--bd)] pt-2">
                                      {sku.isAddedInLatestCycle && (
                                        <div className="flex items-center justify-between gap-2 rounded-md bg-[var(--ok)]/10 px-2 py-1 text-[var(--ok)] font-medium">
                                          <dt className="text-[10px] font-bold">وضعیت پایش:</dt>
                                          <dd className="font-mono-nums text-[10px] font-bold">
                                            معرفی در آخرین پایش ({sku.addedDate || '۲۰۲۵–۲۰۲۶'})
                                          </dd>
                                        </div>
                                      )}

                                      <div className="flex items-baseline justify-between gap-2">
                                        <dt className="shrink-0 text-[10px] text-[var(--mu)]">نوع محصول:</dt>
                                        <dd className="text-left font-medium text-[var(--ac)]">
                                          {productTypeLabel}
                                        </dd>
                                      </div>

                                      <div className="flex items-baseline justify-between gap-2">
                                        <dt className="shrink-0 text-[10px] text-[var(--mu)]">تعداد قطعه:</dt>
                                        <dd className="font-mono-nums text-left font-semibold text-[var(--tx)]">
                                          {piecesLabel}
                                        </dd>
                                      </div>

                                      {sku.originText && (
                                        <div className="flex items-baseline justify-between gap-2">
                                          <dt className="shrink-0 text-[10px] text-[var(--mu)]">منشأ:</dt>
                                          <dd dir="ltr" className="text-left text-[var(--tx)]">
                                            {sku.originText}
                                          </dd>
                                        </div>
                                      )}

                                      <div className="flex items-baseline justify-between gap-2">
                                        <dt className="shrink-0 text-[10px] text-[var(--mu)]">لینک محصول:</dt>
                                        <dd className="text-left">
                                          {sku.officialProductUrl ? (
                                            <a
                                              href={sku.officialProductUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 font-medium text-[var(--ac)] underline decoration-[var(--ac)]/40 underline-offset-2 hover:opacity-80"
                                            >
                                              <span dir="ltr">{linkHost}</span>
                                              <ExternalLink className="h-3 w-3 shrink-0" />
                                            </a>
                                          ) : (
                                            <span className="text-[var(--mu)]">درج‌نشده</span>
                                          )}
                                        </dd>
                                      </div>

                                      <div className="flex items-baseline justify-between gap-2">
                                        <dt className="shrink-0 text-[10px] text-[var(--mu)]">گواهی‌ها:</dt>
                                        <dd className="text-left font-medium text-[var(--tx)]">
                                          {certsLabel}
                                        </dd>
                                      </div>

                                      {sku.ingredientsText && (
                                        <div className="border-t border-[var(--bd)]/60 pt-1.5 text-[10px] leading-relaxed">
                                          <dt className="mb-0.5 font-semibold text-[var(--mu)]">ترکیبات:</dt>
                                          <dd dir="ltr" className="text-left text-[var(--mu)]">
                                            {sku.ingredientsText}
                                          </dd>
                                        </div>
                                      )}

                                      <div className="border-t border-[var(--bd)]/60 pt-1.5 text-[10px] leading-relaxed">
                                        <dt className="mb-0.5 inline-flex items-center gap-1 font-semibold text-[var(--ac)]">
                                          <Layers className="h-3 w-3 shrink-0" />
                                          <span>فناوری بسته‌بندی:</span>
                                        </dt>
                                        <dd className="text-[var(--mu)]">{techText}</dd>
                                      </div>

                                      {sku.auditNotes && (
                                        <div className="rounded-md border border-[var(--bd)] bg-[var(--sf)] px-2 py-1.5 text-[10px] leading-relaxed">
                                          <dt className="mb-0.5 font-semibold text-[var(--tx)]">یادداشت ممیزی:</dt>
                                          <dd dir="ltr" className="text-left text-[var(--mu)]">
                                            {sku.auditNotes}
                                          </dd>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    aria-expanded={isExpanded}
                                    onClick={() => toggleSkuExpanded(skuKey)}
                                    className="no-print mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ac)] transition-colors hover:border-[var(--ac)]/60 hover:bg-[var(--acs)] cursor-pointer"
                                  >
                                    <span>{isExpanded ? 'بستن جزئیات' : 'مشاهده جزئیات'}</span>
                                    <ChevronDown
                                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                        isExpanded ? 'rotate-180' : ''
                                      }`}
                                    />
                                  </button>
                                </dl>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-lg border border-dashed border-[var(--bd)] py-4 text-center text-[11px] text-[var(--mu)]">
                          در این فیلتر بازاری محصولی در دسته «{grp.title}» ثبت نشده است.
                        </div>
                      ))}
                    </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        ) : (
          (currentResearch.packaging.gallery?.length ?? 0) > 0 && (
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-semibold text-[var(--mu)]">
                  گالری بسته‌بندی محصولات
                </span>
                <span className="font-mono-nums text-[11px] text-[var(--mu)]">
                  {currentResearch.packaging.gallery!.length} تصویر
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {currentResearch.packaging.gallery!.map((item) => (
                  <div
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf2)]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          imageUrl: item.imageUrl,
                          title: item.title,
                          caption: item.caption,
                        })
                      }
                      className="relative block w-full cursor-pointer overflow-hidden border-b border-[var(--bd)] text-right"
                    >
                      <ResilientMediaImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="h-40 w-full transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="no-print absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-2.5 w-2.5" />
                        <span>بزرگ‌نمایی</span>
                      </span>
                    </button>
                    <div className="p-3">
                      <div className="font-bold text-[var(--tx)]">{item.title}</div>
                      {item.caption && (
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--mu)]">
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}

        <CatalogPdfDocuments
          intelligence={selectedCompetitor.intelligence}
          competitorName={selectedCompetitor.name}
        />

        {(currentResearch.packaging.labelSpecs?.length ?? 0) > 0 && (
          <div className="border-t border-[var(--bd)] pt-5">
            <div className="mb-3 flex items-center gap-2 text-base font-bold text-[var(--tx)]">
              <Tag className="h-4 w-4 shrink-0 text-[var(--ac)]" />
              <span>مشخصات درج‌شده روی برچسب</span>
            </div>
            <ul className="divide-y divide-[var(--bd)] rounded-lg border border-[var(--bd)]">
              {currentResearch.packaging.labelSpecs!.map((spec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 px-3.5 py-2.5 leading-relaxed text-[var(--tx)]"
                >
                  <span className="font-mono-nums mt-0.5 shrink-0 text-[10px] font-semibold text-[var(--ac)]">
                    {String(idx + 1).padStart(2, '۰')}
                  </span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t border-[var(--bd)] pt-5">
          {renderProductChangesView()}
        </div>
      </div>
    ) : (
      <div className="rounded-lg border border-dashed border-[var(--bd)] py-8 text-center text-xs text-[var(--mu)]">
        محصولات برند و مشخصات روی برچسب هنوز ثبت نشده‌اند.
      </div>
    );

  const renderPackagingTechView = () =>
    hasPackagingTechData ? (
      <div className="space-y-6 text-xs">
        {/* Unified 3x2 Technical Spec Matrix */}
        <div className="grid grid-cols-1 divide-y divide-[var(--bd)] overflow-hidden rounded-xl border border-[var(--bd)] sm:grid-cols-2 lg:grid-cols-3 lg:divide-x lg:divide-x-reverse">
          {[
            {
              icon: Layers,
              label: 'فناوری بسته‌بندی',
              value: currentResearch.packagingTech.technology || '—',
              mono: true,
            },
            {
              icon: Clock,
              label: 'ماندگاری تازه (Chilled)',
              value:
                currentResearch.packagingTech.chilledShelfLife ||
                currentResearch.packagingTech.shelfLife ||
                '—',
              mono: true,
            },
            {
              icon: Snowflake,
              label: 'ماندگاری منجمد / دودی',
              value: currentResearch.packagingTech.frozenShelfLife || '—',
              mono: true,
            },
            {
              icon: Thermometer,
              label: 'دمای نگهداری',
              value: currentResearch.packagingTech.storageCondition || '—',
              mono: true,
            },
            {
              icon: Recycle,
              label: 'ساختار و بازیافت سینی',
              value: currentResearch.packagingTech.trayMaterial || '—',
              mono: false,
            },
            {
              icon: QrCode,
              label: 'ردیابی دیجیتال روی بسته',
              value: currentResearch.packagingTech.traceability || '—',
              mono: false,
            },
          ].map((spec, idx) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.label}
                className={`p-3.5 ${idx >= 3 ? 'lg:border-t lg:border-[var(--bd)]' : ''}`}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--mu)]">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--ac)]" />
                  <span>{spec.label}</span>
                </div>
                {renderStackedLines(spec.value, { mono: spec.mono })}
              </div>
            );
          })}
        </div>

        {(currentResearch.packagingTech.technologies?.length ?? 0) > 0 && (
          <div className="border-t border-[var(--bd)] pt-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[var(--mu)]">
                <Layers className="h-3.5 w-3.5 text-[var(--ac)]" />
                <span>فناوری‌های مورد استفاده در بسته‌بندی</span>
              </span>
              <span className="font-mono-nums text-[11px] text-[var(--mu)]">
                {currentResearch.packagingTech.technologies!.length} فناوری
              </span>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {currentResearch.packagingTech.technologies!.map((tech, idx) => (
                <div
                  key={`${tech.name}-${idx}`}
                  className="border-b border-[var(--bd)] pb-3"
                >
                  <div className="font-bold text-[var(--tx)]">{tech.name}</div>
                  {tech.description && (
                    <p className="mt-1 leading-relaxed text-[var(--mu)]">
                      {tech.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {(() => {
          const seenTitles = new Set(
            packagingTechChangeLogs.map((cl) => cl.title.trim())
          );
          const extraTechChanges = (
            currentResearch.packagingTech.techChanges || []
          ).filter((ch) => !seenTitles.has(ch.title.trim()));
          const totalCount =
            packagingTechChangeLogs.length + extraTechChanges.length;
          if (totalCount === 0) return null;

          return (
            <div className="border-t border-[var(--bd)] pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)] md:text-[17px]">
                  <History className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                  <span>تغییرات فناوری بسته‌بندی</span>
                </div>
                <span className="font-mono-nums text-[11px] text-[var(--mu)]">
                  {totalCount} مورد تغییر ثبت‌شده
                </span>
              </div>

              <div className="space-y-2">
                {packagingTechChangeLogs.map((cl) => {
                  const safeUrl = safeHttpUrl(cl.sourceUrl);
                  return (
                    <div
                      key={cl.id}
                      className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ac)]">
                            فناوری بسته‌بندی
                          </span>
                          <span className="font-mono-nums text-[11px] font-bold text-[var(--ac)]">
                            {cl.periodLabel || 'دوره جاری'}
                          </span>
                          <span className="font-bold text-[var(--tx)]">{cl.title}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {cl.monitoringCycle && (
                            <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] text-[var(--mu)]">
                              {cl.monitoringCycle}
                            </span>
                          )}
                          <StatusPill status={cl.verificationStatus} />
                        </div>
                      </div>
                      <p className="text-[12px] leading-relaxed text-[var(--mu)]">
                        {cl.details}
                      </p>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className="inline-flex items-center gap-1 text-[11px] text-[var(--ac)] hover:underline"
                        >
                          <span>مشاهده منبع و مستند مرجع</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  );
                })}

                {extraTechChanges.map((ch, idx) => (
                  <div
                    key={`${ch.period}-${idx}`}
                    className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-nums text-[11px] font-bold text-[var(--ac)]">
                        {ch.period}
                      </span>
                      <span className="font-bold text-[var(--tx)]">{ch.title}</span>
                    </div>
                    {ch.details && (
                      <p className="text-[12px] leading-relaxed text-[var(--mu)]">
                        {ch.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {currentResearch.packagingTech.notes && (
          <div className="border-t border-[var(--bd)] pt-4">
            <div className="mb-1 font-semibold text-[var(--mu)]">
              جزئیات فنی و خطوط تولید
            </div>
            <p className="max-w-3xl leading-relaxed text-[var(--tx)]">
              {currentResearch.packagingTech.notes}
            </p>
          </div>
        )}

        {(selectedCompetitor.intelligence?.companyPolicies?.length ?? 0) > 0 && (
          <div className="border-t border-[var(--bd)] pt-5 space-y-2.5">
            <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)]">
              <FileText className="h-4 w-4 shrink-0 text-[var(--ac)]" />
              <span>سیاست‌های کلان بسته‌بندی و پایداری (مجزا از SKUهای منفرد)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {selectedCompetitor.intelligence!.companyPolicies.map((pol) => {
                const safeUrl = safeHttpUrl(pol.sourceUrl);
                return (
                  <div
                    key={pol.id}
                    className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div dir="ltr" className="text-left font-bold text-[var(--tx)]">
                        {pol.policyTitle}
                      </div>
                      <StatusPill status={pol.verificationStatus} />
                    </div>
                    <div className="text-[11px] text-[var(--mu)]">
                      محدوده: {pol.policyScope} {pol.targetYear ? `· افق ${pol.targetYear}` : ''}
                    </div>
                    <p className="leading-relaxed text-[var(--tx)]">{pol.summaryText}</p>
                    {pol.conflictNote && (
                      <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-500">
                        {pol.conflictNote}
                      </p>
                    )}
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--ac)] hover:underline"
                      >
                        <span>مشاهده سند مرجع</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {((selectedCompetitor.intelligence?.sources?.length ?? 0) > 0 ||
          (selectedCompetitor.intelligence?.pdfs?.length ?? 0) > 0) && (
          <div className="border-t border-[var(--bd)] pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)]">
                <Globe className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                <span>
                  دایرکتوری منابع تاییدشده (
                  {selectedCompetitor.intelligence?.sources?.length ?? 0} وب‌سایت ·{' '}
                  {selectedCompetitor.intelligence?.pdfs?.length ?? 0} PDF)
                </span>
              </div>
              {(selectedCompetitor.intelligence?.sources?.length ?? 0) > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSourcesList((prev) => !prev)}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-1 text-[11px] font-medium text-[var(--ac)] hover:bg-[var(--acs)] cursor-pointer"
                >
                  <span>
                    {showSourcesList
                      ? 'بستن فهرست وب‌سایت‌ها'
                      : `مشاهده ${selectedCompetitor.intelligence!.sources.length} وب‌سایت مرجع`}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showSourcesList ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}
            </div>

            {(selectedCompetitor.intelligence?.pdfs?.length ?? 0) > 0 && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {selectedCompetitor.intelligence!.pdfs.map((pdf) => {
                  const safeUrl = safeHttpUrl(pdf.pdfUrl);
                  return (
                    <div
                      key={pdf.id}
                      className="rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span dir="ltr" className="font-semibold text-[var(--tx)]">
                          {pdf.documentTitle}
                        </span>
                        <span className="rounded bg-[var(--acs)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ac)]">
                          PDF
                        </span>
                      </div>
                      {(pdf.extractedSummary || pdf.relevantSections) && (
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--mu)]">
                          {pdf.extractedSummary || pdf.relevantSections}
                        </p>
                      )}
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ac)] hover:underline"
                        >
                          <span>دانلود مستقیم PDF</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {showSourcesList &&
              (selectedCompetitor.intelligence?.sources?.length ?? 0) > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {selectedCompetitor.intelligence!.sources.map((src) => {
                    const safeUrl = safeHttpUrl(src.sourceUrl);
                    return (
                      <div
                        key={src.id}
                        className="rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-semibold text-[var(--tx)]">
                            {src.sourceTitle}
                          </span>
                          <span className="shrink-0 text-[10px] text-[var(--mu)]">
                            {src.ownership === 'official' ? 'رسمی' : 'خرده‌فروشی / ثالث'}
                          </span>
                        </div>
                        {src.informationAvailable && (
                          <p className="line-clamp-2 text-[10px] text-[var(--mu)]">
                            {src.informationAvailable}
                          </p>
                        )}
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                          >
                            <span className="truncate max-w-[210px]">{src.sourceUrl}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
          </div>
        )}
      </div>
    ) : (
      <div className="rounded-lg border border-dashed border-[var(--bd)] py-8 text-center text-xs text-[var(--mu)]">
        فناوری‌ها، انواع بسته‌بندی (اتمسفر اصلاح‌شده، وکیوم، اسکین‌پک و…) و تغییرات فناوری هنوز ثبت نشده است.
      </div>
    );

  const renderProductChangesView = () => {
    const rawChanges = selectedCompetitor.intelligence?.changeLogs || [];
    const productChanges = rawChanges.filter(
      (c) =>
        c.changeDomain === 'consumer_sku' ||
        c.changeDomain === 'new_product' ||
        c.changeDomain === 'retail_price'
    );

    const isMowi =
      selectedCompetitor.id === 12 || /mowi/i.test(selectedCompetitor.name);
    const dbSummaryFa = selectedCompetitor.intelligence?.productChangesSummaryFa?.trim();
    const dbCycleLabel = selectedCompetitor.intelligence?.productChangesCycleLabel?.trim();

    return (
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)] md:text-[17px]">
            <History className="h-4 w-4 shrink-0 text-[var(--ac)]" />
            <span>تغییرات محصولات</span>
          </div>
          <span className="font-mono-nums text-[11px] font-semibold text-[var(--ac)]">
            {dbCycleLabel || 'آخرین پایش و به‌روزرسانی (دوره ۲۰۲۵–۲۰۲۶)'}
          </span>
        </div>

        {/* Executive Textual Report Container */}
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bd)] pb-2.5">
            <div className="flex items-center gap-2 font-bold text-[var(--tx)]">
              <FileText className="h-4 w-4 text-[var(--ac)]" />
              <span>گزارش متنی تغییرات در آخرین به‌روزرسانی</span>
            </div>
            <span className="rounded-md bg-[var(--acs)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ac)]">
              همگام‌سازی و استخراج تاییدشده
            </span>
          </div>

          <div className="space-y-3 text-[12px] leading-relaxed text-[var(--tx)]">
            {dbSummaryFa ? (
              dbSummaryFa
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((para, i) => (
                  <p key={i} className="whitespace-pre-line text-[var(--mu)]">
                    {para}
                  </p>
                ))
            ) : isMowi ? (
              <>
                <div className="space-y-1">
                  <div className="font-bold text-[var(--ac)]">
                    ۱. معرفی ۵ محصول مصرفی جدید در آخرین چرخه پایش (۲۰۲۵–۲۰۲۶) به‌علاوه توسعه لاین رستورانی:
                  </div>
                  <p className="text-[var(--mu)]">
                    در آخرین چرخه به‌روزرسانی پایش، فیله سالمون تازه آماده طبخ در فر با سس کره لیمو و سبزیجات معطر (<span dir="ltr" className="font-semibold text-[var(--tx)]">MOWI Bistro Salmon Fillets with Lemon & Herb Butter 240g</span>) در سینی مقاوم فر (MAP) در بریتانیا (Asda و Sainsbury’s) عرضه شد. همچنین در پورتال آمریکا چهار محصول جدید شامل بسته‌های ۱۰ اونسی منجمد نیازمند یخ‌زدایی پیش از طبخ (Thaw & Cook) با طعم‌های <span dir="ltr" className="font-semibold text-[var(--tx)]">Korean BBQ Style 10oz</span>، <span dir="ltr" className="font-semibold text-[var(--tx)]">Tuscan Herb 10oz</span> و <span dir="ltr" className="font-semibold text-[var(--tx)]">Sweet Bourbon on a Plank 10oz</span> به‌همراه بسته خانوادگی ۴ عددی تازه <span dir="ltr" className="font-semibold text-[var(--tx)]">Scottish Atlantic Salmon 4-Pack</span> ثبت شدند و لاین خدمات غذایی رستورانی (<span dir="ltr" className="font-semibold text-[var(--tx)]">MOWI Signature</span>) با گواهی ASC تثبیت گردید.
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-[var(--ac)]">
                    ۲. تدقیق اوزان بسته و رفع مغایرت‌های فروشگاهی:
                  </div>
                  <p className="text-[var(--mu)]">
                    در پایش فروشگاهی اخیر، عرضه اختصاصی فیله سالمون روی تخته چوب سدر با وزن ۱۰ اونس (۲۸۳ گرم) در فروشگاه‌های Target آمریکا رصد و ثبت شد که با نسخه استاندارد ۱۲ اونسی (۳۴۰ گرم) سایت رسمی تفکیک گردید. همچنین وزن خالص فیله‌های سری Infusions بریتانیا (سیر و سبزیجات / زنجبیل و لیمو) بر روی ۲۲۰ گرم تدقیق و تثبیت شد.
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-[var(--ac)]">
                    ۳. ارتقای فناوری بسته‌بندی و رهگیری دیجیتال:
                  </div>
                  <p className="text-[var(--mu)]">
                    فناوری اسکین‌پک خلأ در سینی (VSP) برای ارتقای ماندگاری فیله‌های تازه بدون انجماد در کارخانه Rosyth اسکاتلند با سرعت ۱۰۰ تا ۱۲۰ بسته در دقیقه تثبیت شده و چاپ کدهای QR هوشمند دیجیتال (<span dir="ltr" className="font-semibold text-[var(--tx)]">GS1 Digital Link</span>) روی بسته‌بندی‌ها امکان رهگیری مستقیم مزرعه پرورشی، تاریخ صید و اصالت محصول را برای مصرف‌کننده فراهم ساخته است.
                  </p>
                </div>
              </>
            ) : (
              <p className="text-[var(--mu)]">
                در آخرین چرخه پایش، اطلاعات محصولات، وزن‌ها، قیمت‌های فروشگاهی و مشخصات رسمی {selectedCompetitor.name} بررسی و به‌روزرسانی شد و تغییرات جدید پورتفولیو در این بخش ثبت گردید.
              </p>
            )}
          </div>
        </div>

        {/* Detailed Itemized Change Log Entries */}
        {productChanges.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--mu)]">
              <span>ریز وقایع و تغییرات ثبت‌شده در پایش محصولات:</span>
              <span className="font-mono-nums text-[10px]">{productChanges.length} مورد</span>
            </div>
            <div className="divide-y divide-[var(--bd)] rounded-lg border border-[var(--bd)] bg-[var(--sf)]">
              {productChanges.map((ch, idx) => {
                const safeUrl = safeHttpUrl(ch.sourceUrl);
                return (
                  <div
                    key={ch.id || `${ch.title}-${idx}`}
                    className="grid grid-cols-1 gap-1.5 p-3 sm:grid-cols-[140px_1fr] sm:gap-4 items-start"
                  >
                    <div className="space-y-1">
                      <span className="font-mono-nums text-[10px] font-bold text-[var(--ac)]">
                        {ch.periodLabel || 'دوره جاری'}
                      </span>
                      <div>
                        <span className="inline-block rounded bg-[var(--sf2)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--mu)]">
                          {ch.changeDomain === 'consumer_sku'
                            ? 'محصولات (SKU)'
                            : ch.changeDomain === 'new_product'
                              ? 'محصول جدید'
                              : ch.changeDomain === 'retail_price'
                                ? 'قیمت خرده‌فروشی'
                                : ch.changeDomain}
                        </span>
                      </div>
                      <StatusPill status={ch.verificationStatus} />
                    </div>
                    <div>
                      <div className="font-bold text-[var(--tx)] text-[12px]">{ch.title}</div>
                      {ch.details && (
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--mu)]">
                          {ch.details}
                        </p>
                      )}
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className="mt-1 inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                        >
                          <span>مشاهده منبع و مستند مرجع</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const getMarketPositionSourceLink = (
    field: 'volume' | 'certifications' | 'sales_ratio' | 'target_markets' | 'origins'
  ): { url: string; label: string } | null => {
    const sources = selectedCompetitor.intelligence?.sources || [];
    const pdfs = selectedCompetitor.intelligence?.pdfs || [];
    const isMowi = selectedCompetitor.id === 12 || /mowi/i.test(selectedCompetitor.name);

    if (isMowi) {
      if (field === 'volume') {
        const pdf = pdfs.find(
          (p) => p.documentTitle.includes('Annual Report') || p.documentTitle.includes('Q3')
        );
        return {
          url: pdf?.pdfUrl || 'https://mowi.com/investors/reports/',
          label: 'گزارش سالانه و مالی رسمی Mowi ASA',
        };
      }
      if (field === 'sales_ratio') {
        const pdf = pdfs.find((p) => p.documentTitle.includes('Annual Report'));
        return {
          url: pdf?.pdfUrl || 'https://mowi.com/products/trading-bulk-sales/',
          label: 'گزارش ساختار و نسبت فروش رسمی Mowi ASA',
        };
      }
      if (field === 'certifications') {
        const src = sources.find(
          (s) => s.sourceUrl.includes('certifications') || s.sourceUrl.includes('sustainability')
        );
        return {
          url: src?.sourceUrl || 'https://mowi.com/us/sustainability/certifications/',
          label: 'صفحه رسمی گواهی‌ها و پایداری Mowi',
        };
      }
      if (field === 'target_markets' || field === 'origins') {
        const src = sources.find(
          (s) => s.sourceUrl.includes('global-presence') || s.sourceUrl.includes('our-structure')
        );
        return {
          url: src?.sourceUrl || 'https://mowi.com/about-us/global-presence/',
          label: 'نقشه حضور جهانی و مزارع پرورش Mowi',
        };
      }
    }

    const isCromaris = selectedCompetitor.id === 9 || /cromaris/i.test(selectedCompetitor.name);
    if (isCromaris) {
      const sustainabilityReport =
        pdfs.find((p) => p.documentTitle.includes('Sustainability Report'))?.pdfUrl ||
        sources.find((s) => s.sourceTitle.includes('Sustainability Report'))?.sourceUrl ||
        'https://cromaris.com/wp-content/uploads/2026/04/sustainability-report-2025-spreads.pdf';
      const ascFarmingPdf =
        pdfs.find((p) => p.documentTitle.includes('ASC Farming'))?.pdfUrl ||
        'https://cromaris.com/wp-content/uploads/2025/08/ASC-farming_ASC00956_valid-to-02.08.2028.pdf';

      if (field === 'volume') {
        return {
          url: sustainabilityReport,
          label: 'گزارش پایداری ۲۰۲۵ کروماریس و گزارش سالانه گروه آدریس (حجم ۱۳,۲۶۷ تن)',
        };
      }
      if (field === 'sales_ratio') {
        return {
          url: sustainabilityReport,
          label: 'گزارش پایداری و سالانه ۲۰۲۵ کروماریس (سهم ۴۶٪ محصولات متمایز و VAP در برابر ۵۴٪ فله و هورکا)',
        };
      }
      if (field === 'origins') {
        return {
          url: sustainabilityReport,
          label: 'گزارش پایداری ۲۰۲۵ کروماریس (مزارع آدریاتیک، هچری نین و کارخانه زادار) و گواهی ASC',
        };
      }
      if (field === 'target_markets') {
        return {
          url: sustainabilityReport,
          label: 'گزارش پایداری ۲۰۲۵ کروماریس (Stream 55: ۱۶ بازار صادراتی · ۸۴٪ صادرات)',
        };
      }
      if (field === 'certifications') {
        return {
          url: ascFarmingPdf,
          label: 'گواهی رسمی ASC مزارع کروماریس (ASC00956)',
        };
      }
    }

    if (field === 'certifications') {
      const src = sources.find((s) => /cert|sustain|eco|asc|gap/i.test(s.sourceUrl + s.sourceTitle));
      if (src) return { url: src.sourceUrl, label: src.sourceTitle };
    }
    if (field === 'volume' || field === 'sales_ratio') {
      const pdf = pdfs[0];
      if (pdf) return { url: pdf.pdfUrl, label: pdf.documentTitle };
      const src = sources.find(
        (s) =>
          !/italia|subsidiary/i.test(s.sourceUrl) &&
          /investor|report|about|financial|scale/i.test(s.sourceUrl + s.sourceTitle)
      );
      if (src) return { url: src.sourceUrl, label: src.sourceTitle };
    }
    if (field === 'target_markets' || field === 'origins') {
      const src = sources.find(
        (s) =>
          !/italia|subsidiary/i.test(s.sourceUrl) &&
          /about|global|market|presence|country|farm|sustainability/i.test(
            s.sourceUrl + s.sourceTitle
          )
      );
      if (src) return { url: src.sourceUrl, label: src.sourceTitle };
    }

    const website = currentResearch.visualIdentity.website || selectedCompetitor.officialWebsite;
    if (website) return { url: website, label: 'وب‌سایت رسمی برند' };
    return null;
  };

  const renderMarketPositionView = () => {
    const volumeSource = getMarketPositionSourceLink('volume');
    const certSource = getMarketPositionSourceLink('certifications');
    const salesRatioSource =
      getMarketPositionSourceLink('sales_ratio') ||
      (effectiveSalesRatio?.sourceUrl
        ? {
            url: effectiveSalesRatio.sourceUrl,
            label: effectiveSalesRatio.sourceLabel || 'منبع رسمی برند',
          }
        : null);
    const exportRatioSource =
      effectiveExportRatio?.sourceUrl
        ? {
            url: effectiveExportRatio.sourceUrl,
            label: effectiveExportRatio.sourceLabel || 'منبع رسمی برند',
          }
        : getMarketPositionSourceLink('target_markets');
    const targetMarketsSource = getMarketPositionSourceLink('target_markets');
    const originsSource = getMarketPositionSourceLink('origins');

    const hasPortfolioCards = Boolean(
      brandProfile?.skuCountLabel ||
        resolvedSpecies.length > 0 ||
        resolvedOnlineStores.length > 0
    );

    return hasMarketPositionData ? (
      <div className="space-y-6 text-xs">
        {/* Standardized Brand Portfolio Summary */}
        {hasPortfolioCards && (
          <div className="grid grid-cols-1 divide-y divide-[var(--bd)] overflow-hidden rounded-xl border border-[var(--bd)] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-x-reverse">
            <div className="p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--mu)]">
                <Package className="h-3.5 w-3.5 text-[var(--ac)]" />
                <span>تعداد محصولات تحت برند</span>
              </div>
              <div className="mt-1.5 font-bold text-[var(--tx)]">
                {activeOfficialSkus.length > 0
                  ? `${activeOfficialSkus.length} محصول رسمی (آخرین پایش)`
                  : brandProfile?.skuCountLabel ||
                    `${selectedCompetitor.ps.length} محصول`}
              </div>
              {officialMarketsBreakdown.length > 0 ? (
                <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[var(--mu)]">
                  {officialMarketsBreakdown.map((mk) => (
                    <li key={mk.marketCountry} className="flex items-start gap-1.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                      />
                      <span>
                        {mk.count} محصول در {mk.labelFa.replace(/\s*\(.*?\)/, '')}
                      </span>
                    </li>
                  ))}
                  <li className="pt-0.5 text-[10px] opacity-80">
                    منبع: نقشه سایت رسمی محصولات {selectedCompetitor.name}
                  </li>
                </ul>
              ) : brandProfile?.skuCountNote ? (
                renderStackedLines(brandProfile.skuCountNote, {
                  className: 'text-[11px] text-[var(--mu)]',
                })
              ) : null}
            </div>

            <div className="p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--mu)]">
                <Fish className="h-3.5 w-3.5 text-[var(--ac)]" />
                <span>گونه‌های محصول</span>
              </div>
              {resolvedSpecies.length > 0 ? (
                <ul className="mt-1.5 space-y-1 font-semibold text-[var(--tx)]">
                  {resolvedSpecies.map((sp, sIdx) => {
                    const { englishName, persianShortName } = parseSpeciesWithPersianShortName(sp);
                    return (
                      <li key={`${sp}-${sIdx}`} className="flex items-start gap-1.5 leading-relaxed">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                        />
                        <span>
                          <span dir="ltr" className="font-semibold text-[var(--tx)]">
                            {englishName}
                          </span>
                          {persianShortName ? (
                            <>
                              {' '}
                              <span className="text-[9px] font-normal text-[var(--mu)]">
                                {persianShortName}
                              </span>
                            </>
                          ) : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-1.5 font-semibold text-[var(--tx)]">ثبت‌نشده</div>
              )}
              {nonFishSkus.length > 0 && (
                <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--ac)] font-medium">
                  + {nonFishSkus.length} محصول غیرماهی
                </p>
              )}
            </div>

            <div className="p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--mu)]">
                <Store className="h-3.5 w-3.5 text-[var(--ac)]" />
                <span>فروشگاه‌های آنلاین</span>
              </div>
              <div className="mt-1.5 font-semibold text-[var(--tx)]">
                {resolvedOnlineStores.length} فروشگاه آنلاین
              </div>
              {brandProfile?.ownStoreNote &&
                renderStackedLines(brandProfile.ownStoreNote, {
                  className: 'text-[11px] text-[var(--mu)]',
                })}
            </div>
          </div>
        )}

        {/* Dual Ratio Comparison: Retail vs Bulk & Export vs Domestic */}
        {(effectiveSalesRatio || effectiveExportRatio) && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {effectiveSalesRatio && (
              <div className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)]/50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-[var(--tx)]">
                    <Store className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    <span>نسبت فروش خرده‌فروشی (VAP) در برابر فله و عمده</span>
                  </div>
                  {(effectiveSalesRatio.sourceUrl || salesRatioSource) && (
                    <a
                      href={effectiveSalesRatio.sourceUrl || salesRatioSource?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={effectiveSalesRatio.sourceLabel || salesRatioSource?.label}
                      className="inline-flex items-center gap-1 shrink-0 rounded bg-[var(--ac)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--ac)] hover:bg-[var(--ac)]/20 transition-colors"
                    >
                      <span>{effectiveSalesRatio.sourceLabel || 'منبع رسمی'}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>

                {typeof effectiveSalesRatio.retailPercent === 'number' &&
                typeof effectiveSalesRatio.wholesalePercent === 'number' ? (
                  <div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bd)]/60">
                      <div
                        className="h-full bg-[var(--ac)] transition-all duration-300"
                        style={{ width: `${effectiveSalesRatio.retailPercent}%` }}
                        title={`خرده‌فروشی / VAP: ${effectiveSalesRatio.retailPercent}٪`}
                      />
                      <div
                        className="h-full bg-[var(--mu)]/55 transition-all duration-300"
                        style={{ width: `${effectiveSalesRatio.wholesalePercent}%` }}
                        title={`عمده و فله: ${effectiveSalesRatio.wholesalePercent}٪`}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between font-mono-nums text-[11px] font-semibold">
                      <span className="text-[var(--ac)]">
                        خرده‌فروشی / VAP: {effectiveSalesRatio.retailPercent}٪
                      </span>
                      <span className="text-[var(--mu)]">
                        فله و عمده: {effectiveSalesRatio.wholesalePercent}٪
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-[var(--bd)] bg-[var(--sf)]/70 px-2.5 py-1.5 text-[11px] text-[var(--mu)]">
                    نسبت عددی دقیق در گزارش‌های عمومی منتشر نشده است (تحلیل کیفی کانال‌ها)
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--bd)] bg-[var(--sf)] p-2.5">
                    <div className="text-[10px] font-medium text-[var(--mu)]">
                      خرده‌فروشی و بسته‌بندی (Retail / VAP)
                    </div>
                    <div className="mt-1 text-[11px] font-semibold leading-relaxed text-[var(--tx)]">
                      {effectiveSalesRatio.retailVapPercentage}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--bd)] bg-[var(--sf)] p-2.5">
                    <div className="text-[10px] font-medium text-[var(--mu)]">
                      فله، عمده و هورکا (Bulk / HoReCa)
                    </div>
                    <div className="mt-1 text-[11px] font-semibold leading-relaxed text-[var(--tx)]">
                      {effectiveSalesRatio.wholesaleBulkPercentage}
                    </div>
                  </div>
                </div>

                {effectiveSalesRatio.details && (
                  <p className="text-[11px] leading-relaxed text-[var(--mu)]">
                    {effectiveSalesRatio.details}
                  </p>
                )}
              </div>
            )}

            {effectiveExportRatio && (
              <div className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)]/50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-[var(--tx)]">
                    <Globe className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    <span>نسبت صادرات در برابر فروش داخلی</span>
                  </div>
                  {(effectiveExportRatio.sourceUrl || exportRatioSource) && (
                    <a
                      href={effectiveExportRatio.sourceUrl || exportRatioSource?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={effectiveExportRatio.sourceLabel || exportRatioSource?.label}
                      className="inline-flex items-center gap-1 shrink-0 rounded bg-[var(--ac)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--ac)] hover:bg-[var(--ac)]/20 transition-colors"
                    >
                      <span>{effectiveExportRatio.sourceLabel || 'منبع رسمی'}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>

                {typeof effectiveExportRatio.exportPercent === 'number' &&
                typeof effectiveExportRatio.domesticPercent === 'number' ? (
                  <div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bd)]/60">
                      <div
                        className="h-full bg-[var(--ac)] transition-all duration-300"
                        style={{ width: `${effectiveExportRatio.exportPercent}%` }}
                        title={`صادرات: ${effectiveExportRatio.exportPercent}٪`}
                      />
                      <div
                        className="h-full bg-amber-500/75 transition-all duration-300"
                        style={{ width: `${effectiveExportRatio.domesticPercent}%` }}
                        title={`فروش داخلی: ${effectiveExportRatio.domesticPercent}٪`}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between font-mono-nums text-[11px] font-semibold">
                      <span className="text-[var(--ac)]">
                        صادرات: {effectiveExportRatio.exportPercent}٪
                      </span>
                      <span className="text-[var(--mu)]">
                        فروش داخلی: {effectiveExportRatio.domesticPercent}٪
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-[var(--bd)] bg-[var(--sf)]/70 px-2.5 py-1.5 text-[11px] text-[var(--mu)]">
                    نسبت عددی دقیق در گزارش‌های عمومی منتشر نشده است (الگوی جغرافیایی فروش)
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--bd)] bg-[var(--sf)] p-2.5">
                    <div className="text-[10px] font-medium text-[var(--mu)]">
                      صادرات (Export)
                    </div>
                    <div className="mt-1 text-[11px] font-semibold leading-relaxed text-[var(--tx)]">
                      {effectiveExportRatio.exportPercentage}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--bd)] bg-[var(--sf)] p-2.5">
                    <div className="text-[10px] font-medium text-[var(--mu)]">
                      فروش داخلی (Domestic)
                    </div>
                    <div className="mt-1 text-[11px] font-semibold leading-relaxed text-[var(--tx)]">
                      {effectiveExportRatio.domesticPercentage}
                    </div>
                  </div>
                </div>

                {effectiveExportRatio.details && (
                  <p className="text-[11px] leading-relaxed text-[var(--mu)]">
                    {effectiveExportRatio.details}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Market Scale & Origins */}
        {hasScaleOrOriginData && (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            <div className="border-b border-[var(--bd)] pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] text-[var(--mu)]">حجم تولید سالانه</dt>
                {volumeSource && (
                  <a
                    href={volumeSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={volumeSource.label}
                    className="inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                  >
                    <span>مستندات منبع</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
              <dd>
                {renderStackedLines(marketPos.annualVolume, {
                  className: 'font-semibold text-[var(--tx)]',
                })}
              </dd>
            </div>
            <div className="border-b border-[var(--bd)] pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] text-[var(--mu)]">سهم بازار</dt>
                {volumeSource && (
                  <a
                    href={volumeSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={volumeSource.label}
                    className="inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                  >
                    <span>مستندات منبع</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
              <dd>
                {renderStackedLines(marketPos.marketShare, {
                  className: 'font-semibold text-[var(--tx)]',
                })}
              </dd>
            </div>
            <div className="border-b border-[var(--bd)] pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] text-[var(--mu)]">کشورهای مبدأ پرورش</dt>
                {originsSource && (
                  <a
                    href={originsSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={originsSource.label}
                    className="inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                  >
                    <span>زنجیره تأمین</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
              <dd>
                {renderStackedLines(marketPos.farmingOrigins, {
                  splitComma: true,
                  className: 'text-[var(--tx)]',
                })}
              </dd>
            </div>
            <div className="border-b border-[var(--bd)] pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] text-[var(--mu)]">بازارهای هدف اصلی</dt>
                {targetMarketsSource && (
                  <a
                    href={targetMarketsSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={targetMarketsSource.label}
                    className="inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                  >
                    <span>نقشه حضور بازار</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
              <dd>
                {renderStackedLines(marketPos.targetMarkets, {
                  splitComma: true,
                  className: 'text-[var(--tx)]',
                })}
              </dd>
            </div>
          </dl>
        )}

        {/* Certifications & Channels */}
        {(marketPos.certifications.length > 0 || marketPos.channels.length > 0) && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--mu)]">
                  <Award className="h-3.5 w-3.5 text-[var(--ac)]" />
                  <span>گواهی‌ها و استانداردهای پایداری</span>
                </div>
                {certSource && (
                  <a
                    href={certSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={certSource.label}
                    className="inline-flex items-center gap-1 text-[10px] text-[var(--ac)] hover:underline"
                  >
                    <span>صفحه رسمی گواهی‌ها</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
              {marketPos.certifications.length > 0 ? (
                <ul className="space-y-1.5">
                  {marketPos.certifications.map((cert) => (
                    <li
                      key={cert}
                      className="flex items-center gap-2 text-[var(--tx)]"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--ok)]" />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-[var(--mu)]">—</span>
              )}
            </div>

            <div>
              <div className="mb-2.5 font-semibold text-[var(--mu)]">
                کانال‌های توزیع و فروش
              </div>
              {marketPos.channels.length > 0 ? (
                <ul className="space-y-1.5">
                  {marketPos.channels.map((ch) => (
                    <li
                      key={ch}
                      className="flex items-start gap-2 text-[var(--tx)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]"
                      />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-[var(--mu)]">—</span>
              )}
            </div>
          </div>
        )}

        {/* Unified 2x2 Hairline SWOT Matrix */}
        {hasSwotData ? (
          <div className="border-t border-[var(--bd)] pt-5">
            <div className="mb-3 font-semibold text-[var(--mu)]">
              تحلیل راهبردی SWOT
            </div>
            <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[var(--bd)] md:grid-cols-2">
              {[
                {
                  key: 'strengths' as const,
                  title: 'نقاط قوت (Strengths)',
                  icon: ShieldCheck,
                  tone: 'text-[var(--ok)]',
                  items: marketPos.swot.strengths,
                },
                {
                  key: 'weaknesses' as const,
                  title: 'نقاط ضعف (Weaknesses)',
                  icon: AlertTriangle,
                  tone: 'text-[var(--wn)]',
                  items: marketPos.swot.weaknesses,
                },
                {
                  key: 'opportunities' as const,
                  title: 'فرصت‌ها (Opportunities)',
                  icon: TrendingUp,
                  tone: 'text-[var(--ac)]',
                  items: marketPos.swot.opportunities,
                },
                {
                  key: 'threats' as const,
                  title: 'تهدیدها (Threats)',
                  icon: ShieldAlert,
                  tone: 'text-rose-600 dark:text-rose-400',
                  items: marketPos.swot.threats,
                },
              ].map((quad, idx) => {
                const Icon = quad.icon;
                return (
                  <div
                    key={quad.key}
                    className={`p-4 ${idx > 0 ? 'border-t border-[var(--bd)]' : ''} ${
                      idx === 1 ? 'md:border-t-0 md:border-r md:border-[var(--bd)]' : ''
                    } ${
                      idx === 3 ? 'md:border-r md:border-[var(--bd)]' : ''
                    }`}
                  >
                    <div
                      className={`mb-2.5 flex items-center gap-1.5 font-bold ${quad.tone}`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{quad.title}</span>
                    </div>
                    {quad.items.length > 0 ? (
                      <ul className="space-y-1.5 text-[var(--tx)]">
                        {quad.items.map((point, i) => (
                          <li key={i} className="flex items-start gap-2 leading-relaxed">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-[11px] text-[var(--mu)]">ثبت نشده</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          !hasScaleOrOriginData &&
          marketPos.certifications.length === 0 &&
          marketPos.channels.length === 0 && (
            <div className="rounded-lg border border-dashed border-[var(--bd)] py-5 text-center text-xs text-[var(--mu)]">
              سایر بخش‌های جایگاه بازار (حجم تولید دقیق، گواهی‌ها و تحلیل SWOT) برای این برند هنوز تکمیل نشده‌اند.
            </div>
          )
        )}

        {marketPolicyChangeLogs.length > 0 && (
          <div className="border-t border-[var(--bd)] pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)] md:text-[17px]">
                <History className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                <span>تغییرات سیاست‌ها، گواهی‌ها و تحلیل راهبردی</span>
              </div>
              <span className="font-mono-nums text-[11px] text-[var(--mu)]">
                {marketPolicyChangeLogs.length} مورد تغییر ثبت‌شده
              </span>
            </div>

            <div className="space-y-2">
              {marketPolicyChangeLogs.map((cl) => {
                const safeUrl = safeHttpUrl(cl.sourceUrl);
                return (
                  <div
                    key={cl.id}
                    className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-3.5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ac)]">
                          {cl.changeDomain === 'certification_policy'
                            ? 'سیاست‌ها و گواهی'
                            : 'جایگاه بازار'}
                        </span>
                        <span className="font-mono-nums text-[11px] font-bold text-[var(--ac)]">
                          {cl.periodLabel || 'دوره جاری'}
                        </span>
                        <span className="font-bold text-[var(--tx)]">{cl.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {cl.monitoringCycle && (
                          <span className="rounded bg-[var(--sf)] px-2 py-0.5 text-[10px] text-[var(--mu)]">
                            {cl.monitoringCycle}
                          </span>
                        )}
                        <StatusPill status={cl.verificationStatus} />
                      </div>
                    </div>
                    <p className="text-[12px] leading-relaxed text-[var(--mu)]">
                      {cl.details}
                    </p>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--ac)] hover:underline"
                      >
                        <span>مشاهده سند مرجع</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    ) : (
      <div className="rounded-lg border border-dashed border-[var(--bd)] py-8 text-center text-xs text-[var(--mu)]">
        جایگاه بازار، گواهی‌ها، کانال‌های فروش و تحلیل SWOT هنوز ثبت نشده‌اند.
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[308px_1fr]">
        {/* Competitor Sidebar: Fixed Search & Flat Region Filter + Scrollable Brand List */}
        <aside className="flex flex-col self-start overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)] lg:sticky lg:top-[68px] lg:max-h-[calc(100vh-84px)]">
          {/* Fixed Top Controls */}
          <div className="shrink-0 border-b border-[var(--bd)] bg-[var(--sf)] p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--mu)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجوی نام شرکت یا کشور…"
                aria-label="جستجوی رقبا"
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] py-2 pr-8 pl-7 text-xs text-[var(--tx)] placeholder:text-[var(--mu)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute top-1/2 left-2 -translate-y-1/2 rounded p-0.5 text-[var(--mu)] hover:text-[var(--tx)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Collapsible Flat Region Filter */}
            <div className="mt-3 border-t border-[var(--bd)] pt-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsRegionOpen((o) => !o)}
                  className="flex flex-1 items-center gap-1.5 text-right text-xs font-bold text-[var(--tx)] hover:text-[var(--ac)] cursor-pointer"
                >
                  <span>منطقه</span>
                  {selectedRegions.size > 0 && !isRegionOpen && (
                    <span className="font-mono-nums text-[11px] font-medium text-[var(--ac)]">
                      · {selectedRegions.size} انتخاب
                    </span>
                  )}
                  <ChevronDown
                    className={`mr-auto h-3.5 w-3.5 text-[var(--mu)] transition-transform duration-150 ${
                      isRegionOpen ? '' : 'rotate-90'
                    }`}
                  />
                </button>
                {selectedRegions.size > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedRegions(new Set())}
                    className="shrink-0 text-[11px] font-medium text-[var(--ac)] hover:underline cursor-pointer"
                  >
                    پاک ×
                  </button>
                )}
              </div>

              {isRegionOpen && (
                <div className="mt-2 space-y-0.5">
                  {allRegions.map((region) => {
                    const count = enrichedCompetitors.filter(
                      (c) => c.rg.includes(region) && matchesCompetitor(c, true)
                    ).length;
                    const active = selectedRegions.has(region);
                    const dimmed = count === 0 && !active;
                    return (
                      <button
                        key={region}
                        type="button"
                        onClick={() => toggleRegion(region)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-right text-xs transition-colors duration-100 cursor-pointer ${
                          active
                            ? 'bg-[var(--acs)] font-semibold text-[var(--tx)]'
                            : 'text-[var(--tx)] hover:bg-[var(--sf2)]'
                        } ${dimmed ? 'opacity-35' : ''}`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                              active
                                ? 'border-[var(--ac)] bg-[var(--ac)] text-white'
                                : 'border-[var(--bd)] bg-[var(--sf)]'
                            }`}
                          >
                            {active && <Check className="h-2.5 w-2.5" />}
                          </span>
                          <span className="truncate">{region}</span>
                        </span>
                        <span className="font-mono-nums shrink-0 text-[11px] text-[var(--mu)]">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Independently Scrollable Competitor List */}
          <div className="flex-1 overflow-y-auto p-2.5">
            <div className="mb-2 flex items-center justify-between px-2 text-[11px] font-bold text-[var(--mu)]">
              <span>نام رقبا</span>
              <div className="flex items-center gap-2">
                <span className="font-mono-nums">
                  {filteredList.length} از {enrichedCompetitors.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="inline-flex items-center gap-0.5 rounded-md border border-[var(--bd)] bg-[var(--sf)] px-2 py-0.5 text-[11px] font-medium text-[var(--ac)] transition-colors hover:bg-[var(--acs)] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>جدید</span>
                </button>
              </div>
            </div>

            {filteredList.length > 0 ? (
              <div className="space-y-0.5">
                {filteredList.map((c) => {
                  const isSelected = c.id === selectedCompetitor.id;
                  const swatches = c.research?.visualIdentity?.swatches;
                  const brandTint =
                    swatches?.find((s) => !isLightHex(s.hex))?.hex || undefined;
                  const mono =
                    c.research?.visualIdentity?.logoMark?.slice(0, 4) ||
                    c.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase();

                  const liveOfficialSkuCount = (c.intelligence?.consumerSkus || []).filter(
                    (s) => s.isActiveOnOfficialSite
                  ).length;
                  const effectiveTotalSkus =
                    liveOfficialSkuCount > 0
                      ? liveOfficialSkuCount
                      : c.research?.brandProfile?.totalSkus;
                  const skuCount =
                    effectiveTotalSkus && effectiveTotalSkus > 0
                      ? effectiveTotalSkus
                      : c.ps.length > 0
                        ? c.ps.length
                        : 0;
                  const skuSummary = skuCount > 0 ? `${skuCount} محصول` : null;
                  const isDone = c.status === 'تکمیل‌شده' || c.status === 'تکمیل';

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCompetitor(c.id)}
                      className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-right transition-colors duration-100 cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--acs)]'
                          : 'hover:bg-[var(--sf2)]'
                      }`}
                    >
                      <CompetitorLogo
                        src={c.research?.visualIdentity?.logoUrl || c.logoUrl}
                        name={c.name}
                        fallbackMono={mono}
                        brandTint={brandTint}
                        isSelected={isSelected}
                        size="sm"
                      />

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-xs ${
                            isSelected
                              ? 'font-bold text-[var(--tx)]'
                              : 'font-medium text-[var(--tx)]'
                          }`}
                        >
                          {c.name}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11px] text-[var(--mu)]">
                          <span>{c.country}</span>
                          {skuSummary && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-nums">{skuSummary}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isDone
                                ? 'font-semibold text-[var(--ok)]'
                                : 'text-[9px] font-light text-rose-500/80 dark:text-rose-400/80'
                            }
                          >
                            {isDone ? 'تکمیل' : 'در حال تکمیل'}
                          </span>
                        </span>
                      </span>

                      <ChevronLeft
                        className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                          isSelected
                            ? 'text-[var(--ac)] opacity-100'
                            : 'text-[var(--mu)] opacity-0 group-hover:opacity-60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[var(--bd)] py-6 text-center text-xs text-[var(--mu)]">
                هیچ رقیبی با این فیلتر پیدا نشد.
              </div>
            )}
          </div>
        </aside>

        {/* Main Competitor Detail / Comparison */}
        <main className="min-w-0 space-y-5">
          {/* Segmented View Switcher & Print Toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex flex-wrap rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-1 text-xs"
              role="group"
              aria-label="حالت نمایش"
            >
              {(
                [
                  ['tabs', 'نمای تب‌بندی', LayoutGrid],
                  ['overview', 'گزارش یکجا', FileText],
                  ['compare', 'مقایسه رقبا', Columns3],
                ] as const
              ).map(([mode, label, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setViewMode(mode);
                    setIsEditingTab(false);
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 font-medium transition-colors duration-150 cursor-pointer ${
                    viewMode === mode
                      ? 'bg-[var(--sf)] font-semibold text-[var(--tx)] shadow-xs'
                      : 'text-[var(--mu)] hover:text-[var(--tx)]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      viewMode === mode ? 'text-[var(--ac)]' : ''
                    }`}
                  />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {viewMode !== 'compare' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3.5 py-2 text-xs font-medium text-[var(--tx)] transition-colors duration-150 hover:bg-[var(--sf2)] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 text-[var(--mu)]" />
                <span>چاپ گزارش / PDF</span>
              </button>
            )}
          </div>

          {viewMode === 'compare' ? (
            /* Side-by-Side Comparison Matrix */
            <section className="space-y-4 rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bd)] pb-3">
                <div>
                  <h1 className="text-base font-bold text-[var(--tx)]">
                    مقایسه هم‌زمان رقبا (حداکثر ۳ برند)
                  </h1>
                  <p className="mt-0.5 text-xs text-[var(--mu)]">
                    روی نام رقبا کلیک کنید تا در ماتریس مقایسه اضافه یا جایگزین شوند.
                  </p>
                </div>
                <span className="font-mono-nums text-xs text-[var(--mu)]">
                  {comparedCompetitors.length} رقیب انتخاب‌شده
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {enrichedCompetitors.map((c) => {
                  const selected = compareIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleToggleCompareId(c.id)}
                      className={`rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--ac)] bg-[var(--ac)] font-semibold text-white'
                          : 'border-[var(--bd)] bg-[var(--sf2)] text-[var(--tx)] hover:bg-[var(--acs)]'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto rounded-lg border border-[var(--bd)]">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[var(--sf2)]">
                      <th className="min-w-[160px] border-b border-[var(--bd)] px-3 py-3 text-right font-semibold text-[var(--mu)]">
                        شاخص مقایسه
                      </th>
                      {comparedCompetitors.map((c) => (
                        <th
                          key={c.id}
                          className="min-w-[210px] border-r border-b border-[var(--bd)] px-3 py-3 text-right font-bold text-[var(--tx)]"
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectCompetitor(c.id)}
                            className="text-right text-[var(--ac)] hover:underline cursor-pointer"
                          >
                            {c.name}
                          </button>
                          <div className="mt-0.5 font-normal text-[11px] text-[var(--mu)]">
                            {c.country}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--bd)]">
                    {[
                      {
                        label: 'وضعیت و آخرین بررسی',
                        render: (c: EnrichedCompetitor) => (
                          <div>
                            <div className="font-medium text-[var(--tx)]">
                              {c.status}
                            </div>
                            {c.lastUpdated && (
                              <div className="mt-0.5 text-[11px] text-[var(--mu)]">
                                {c.lastUpdated}
                              </div>
                            )}
                          </div>
                        ),
                      },
                      {
                        label: 'تعداد محصولات',
                        render: (c: (typeof enrichedCompetitors)[number]) => {
                          const bp = c.research?.brandProfile;
                          const liveOfficialSkuCount = (c.intelligence?.consumerSkus || []).filter(
                            (s) => s.isActiveOnOfficialSite
                          ).length;
                          const skuCount =
                            liveOfficialSkuCount > 0
                              ? bp?.skuCountLabel && bp?.totalSkus === liveOfficialSkuCount
                                ? bp.skuCountLabel
                                : `${liveOfficialSkuCount} محصول برند`
                              : bp?.skuCountLabel ||
                                (bp?.totalSkus
                                  ? `${bp.totalSkus} محصول برند`
                                  : c.ps.length
                                    ? `${c.ps.length} محصول`
                                    : '—');
                          return (
                            <div className="font-semibold text-[var(--tx)]">
                              {skuCount}
                            </div>
                          );
                        },
                      },
                      {
                        label: 'گونه‌های محصول',
                        render: (c: EnrichedCompetitor) => {
                          const species = c.research?.brandProfile?.species || [];
                          if (!species.length) {
                            return <span className="text-[var(--mu)]">ثبت نشده</span>;
                          }
                          return (
                            <ul className="space-y-1">
                              {species.map((sp, idx) => {
                                const { englishName, persianShortName } =
                                  parseSpeciesWithPersianShortName(sp);
                                return (
                                  <li
                                    key={`${sp}-${idx}`}
                                    className="flex items-start gap-1.5"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                    />
                                    <span>
                                      <span dir="ltr">{englishName}</span>
                                      {persianShortName ? (
                                        <>
                                          {' '}
                                          <span className="text-[9px] font-normal text-[var(--mu)]">
                                            {persianShortName}
                                          </span>
                                        </>
                                      ) : null}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          );
                        },
                      },
                      {
                        label: 'فروشگاه‌های آنلاین',
                        render: (c: EnrichedCompetitor) => {
                          const bp = c.research?.brandProfile;
                          const stores = bp?.onlineStores?.length
                            ? bp.onlineStores
                            : [...new Set(c.ps.map((p) => p.store))];
                          if (!stores.length) return <span className="text-[var(--mu)]">—</span>;
                          return (
                            <div className="space-y-1">
                              <div className="font-mono-nums font-semibold">
                                {stores.length} فروشگاه آنلاین
                              </div>
                              <div className="text-[11px] text-[var(--mu)]">
                                {bp?.hasOwnOnlineStore
                                  ? 'شامل فروشگاه اختصاصی برند'
                                  : bp
                                    ? 'بدون فروشگاه مستقیم برند'
                                    : stores.slice(0, 3).join('، ')}
                              </div>
                            </div>
                          );
                        },
                      },
                      {
                        label: 'بازه‌ی قیمت ($/kg)',
                        render: (c: EnrichedCompetitor) => {
                          if (!c.ps.length) return <span className="text-[var(--mu)]">—</span>;
                          const vals = c.ps.map((p) => p.usd);
                          const medianSpecies = detectPriceMedianSpeciesLabel(c.ps, c.group);
                          return (
                            <div dir="rtl" className="text-right">
                              <div className="flex flex-wrap items-baseline gap-1.5 font-bold text-[var(--tx)]">
                                <span>میانه:</span>
                                <span dir="ltr" className="font-mono-nums">
                                  ${median(vals).toFixed(2)}
                                </span>
                                {medianSpecies && (
                                  <span className="text-[11px] font-normal text-[var(--mu)]">
                                    ({medianSpecies})
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-[var(--mu)]">
                                <span dir="ltr" className="font-mono-nums">
                                  ${Math.min(...vals).toFixed(2)} – $
                                  {Math.max(...vals).toFixed(2)}
                                </span>
                                <span className="font-mono-nums">
                                  ({c.ps.length} محصول)
                                </span>
                              </div>
                            </div>
                          );
                        },
                      },
                      {
                        label: 'حجم تولید سالانه',
                        render: (c: EnrichedCompetitor) => {
                          const annualVolume = c.research?.marketPosition?.annualVolume;
                          if (!annualVolume) {
                            return <span className="text-[var(--mu)]">ثبت نشده</span>;
                          }
                          const lines = splitCardLines(annualVolume);
                          if (lines.length <= 1) {
                            return <div>{lines[0]}</div>;
                          }
                          return (
                            <ul className="space-y-1">
                              {lines.map((line, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span
                                    aria-hidden="true"
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                  />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        },
                      },
                      {
                        label: 'سهم بازار',
                        render: (c: EnrichedCompetitor) => {
                          const marketShare = c.research?.marketPosition?.marketShare;
                          if (!marketShare) {
                            return <span className="text-[var(--mu)]">ثبت نشده</span>;
                          }
                          const lines = splitCardLines(marketShare);
                          if (lines.length <= 1) {
                            return <div>{lines[0]}</div>;
                          }
                          return (
                            <ul className="space-y-1">
                              {lines.map((line, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span
                                    aria-hidden="true"
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                  />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        },
                      },
                      {
                        label: 'سهم خرده و عمده',
                        render: (c: EnrichedCompetitor) => {
                          const isMowiBrand =
                            c.id === 12 || /mowi/i.test(c.name);
                          const isCromarisBrand =
                            c.id === 9 || /cromaris/i.test(c.name);
                          const sr =
                            c.research?.marketPosition?.salesRatio ||
                            BRAND_MARKET_RATIOS[c.id]?.salesRatio ||
                            (isMowiBrand ? MOWI_SALES_RATIO : isCromarisBrand ? CROMARIS_SALES_RATIO : undefined);
                          if (
                            !sr ||
                            (!sr.retailVapPercentage && !sr.wholesaleBulkPercentage)
                          ) {
                            return <span className="text-[var(--mu)]">ثبت نشده</span>;
                          }
                          return (
                            <div className="space-y-1.5">
                              {sr.retailVapPercentage && (
                                <div>
                                  <span className="font-semibold text-[var(--ac)]">
                                    خرده‌فروشی / VAP:{' '}
                                  </span>
                                  <span>{sr.retailVapPercentage}</span>
                                </div>
                              )}
                              {sr.wholesaleBulkPercentage && (
                                <div>
                                  <span className="font-semibold text-[var(--mu)]">
                                    عمده و فله:{' '}
                                  </span>
                                  <span>{sr.wholesaleBulkPercentage}</span>
                                </div>
                              )}
                            </div>
                          );
                        },
                      },
                      {
                        label: 'سهم صادرات و فروش داخلی',
                        render: (c: EnrichedCompetitor) => {
                          const isMowiBrand =
                            c.id === 12 || /mowi/i.test(c.name);
                          const isCromarisBrand =
                            c.id === 9 || /cromaris/i.test(c.name);
                          const er =
                            c.research?.marketPosition?.exportDomesticRatio ||
                            BRAND_MARKET_RATIOS[c.id]?.exportDomesticRatio ||
                            (isMowiBrand
                              ? MOWI_EXPORT_DOMESTIC_RATIO
                              : isCromarisBrand
                                ? CROMARIS_EXPORT_DOMESTIC_RATIO
                                : undefined);
                          if (
                            !er ||
                            (!er.exportPercentage && !er.domesticPercentage)
                          ) {
                            return <span className="text-[var(--mu)]">ثبت نشده</span>;
                          }
                          return (
                            <div className="space-y-1.5">
                              {er.exportPercentage && (
                                <div>
                                  <span className="font-semibold text-[var(--ac)]">
                                    صادرات:{' '}
                                  </span>
                                  <span>{er.exportPercentage}</span>
                                </div>
                              )}
                              {er.domesticPercentage && (
                                <div>
                                  <span className="font-semibold text-[var(--mu)]">
                                    فروش داخلی:{' '}
                                  </span>
                                  <span>{er.domesticPercentage}</span>
                                </div>
                              )}
                            </div>
                          );
                        },
                      },
                      {
                        label: 'انواع بسته‌بندی',
                        render: (c: EnrichedCompetitor) => {
                          const pk = c.research?.packaging;
                          if (pk?.packagingTypes?.length) {
                            return (
                              <ul className="space-y-1 font-medium">
                                {pk.packagingTypes.map((t, idx) => (
                                  <li
                                    key={`${t.name}-${idx}`}
                                    className="flex items-start gap-1.5"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                    />
                                    <span>{t.name}</span>
                                  </li>
                                ))}
                              </ul>
                            );
                          }
                          if (pk?.format) {
                            const lines = splitCardLines(pk.format);
                            return lines.length <= 1 ? (
                              <div>{lines[0]}</div>
                            ) : (
                              <ul className="space-y-1">
                                {lines.map((line, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <span
                                      aria-hidden="true"
                                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                    />
                                    <span>{line}</span>
                                  </li>
                                ))}
                              </ul>
                            );
                          }
                          return <span className="text-[var(--mu)]">—</span>;
                        },
                      },
                      {
                        label: 'اوزان بسته‌بندی',
                        render: (c: EnrichedCompetitor) => {
                          const weightRange = c.research?.packaging?.weightRange;
                          if (!weightRange) {
                            return <span className="text-[var(--mu)]">—</span>;
                          }
                          const lines = formatWeightRangeLines(weightRange);
                          if (!lines.length) {
                            return <span className="text-[var(--mu)]">—</span>;
                          }
                          return (
                            <ul className="space-y-1">
                              {lines.map((line, idx) => {
                                const isLatinOnly = !/[\u0600-\u06FF]/.test(line);
                                return (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <span
                                      aria-hidden="true"
                                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                    />
                                    <span
                                      dir={isLatinOnly ? 'ltr' : 'rtl'}
                                      className={
                                        isLatinOnly ? 'font-mono-nums text-left' : ''
                                      }
                                    >
                                      {line}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          );
                        },
                      },
                      {
                        label: 'گواهینامه‌ها',
                        render: (c: EnrichedCompetitor) => {
                          const certs = c.research?.marketPosition?.certifications || [];
                          if (!certs.length) {
                            return <span className="text-[var(--mu)]">ثبت نشده</span>;
                          }
                          return (
                            <ul className="space-y-1">
                              {certs.map((cert, idx) => (
                                <li
                                  key={`${cert}-${idx}`}
                                  className="flex items-start gap-1.5"
                                >
                                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-[var(--ok)]" />
                                  <span>{cert}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        },
                      },
                      {
                        label: 'فناوری و ماندگاری تازه',
                        render: (c: EnrichedCompetitor) => {
                          const tc = c.research?.packagingTech;
                          if (!tc?.technology && !tc?.shelfLife) return '—';
                          return (
                            <div className="space-y-1">
                              {tc.technology && (
                                <div className="font-mono-nums font-semibold">
                                  {tc.technology}
                                </div>
                              )}
                              {(tc.chilledShelfLife || tc.shelfLife) && (
                                <div className="text-[11px] text-[var(--mu)]">
                                  {tc.chilledShelfLife || tc.shelfLife}
                                </div>
                              )}
                            </div>
                          );
                        },
                      },
                      {
                        label: 'محصولات جدید',
                        render: (c: EnrichedCompetitor) => {
                          const list = c.research?.newProducts || [];
                          const latestCount = list.filter((p) => p.isAddedInLatestCycle).length;
                          if (!list.length) {
                            return <span className="text-[var(--mu)]">۰</span>;
                          }
                          return (
                            <div className="space-y-0.5">
                              <span className="font-mono-nums font-semibold text-[var(--ac)]">
                                {list.length} محصول
                              </span>
                              {latestCount > 0 && (
                                <div className="text-[11px] text-[var(--ok)]">
                                  {latestCount} مورد در بازه جدید
                                </div>
                              )}
                            </div>
                          );
                        },
                      },
                      {
                        label: 'نقاط قوت کلیدی',
                        render: (c: EnrichedCompetitor) => {
                          const s = c.research?.marketPosition?.swot?.strengths;
                          if (!s?.length) return '—';
                          return (
                            <ul className="space-y-1">
                              {s.slice(0, 2).map((item, idx) => (
                                <li key={idx}>• {item}</li>
                              ))}
                            </ul>
                          );
                        },
                      },
                    ].map((row) => (
                      <tr key={row.label} className="align-top hover:bg-[var(--sf2)]">
                        <td className="bg-[var(--sf2)]/60 px-3 py-3 font-medium text-[var(--mu)]">
                          {row.label}
                        </td>
                        {comparedCompetitors.map((c) => (
                          <td
                            key={c.id}
                            className="border-r border-[var(--bd)] px-3 py-3 leading-relaxed text-[var(--tx)]"
                          >
                            {row.render(c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <>
              {/* Executive Brand Header */}
              <section className="rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <CompetitorLogo
                      src={
                        currentResearch.visualIdentity.logoUrl ||
                        selectedCompetitor.logoUrl
                      }
                      name={selectedCompetitor.name}
                      fallbackMono={logoBadgeText}
                      brandTint={primaryBrandColor}
                      isSelected
                      size="lg"
                    />

                    <div>
                      <h1 className="text-xl font-bold tracking-tight text-[var(--tx)] md:text-2xl">
                        {selectedCompetitor.name}
                      </h1>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--mu)]">
                        <span className="font-medium text-[var(--tx)]">
                          {selectedCompetitor.country.replace(/\s*\(زیرمجموعه.*?\)/g, '').trim()}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            selectedCompetitor.status === 'تکمیل‌شده' || selectedCompetitor.status === 'تکمیل'
                              ? 'text-[var(--ok)]'
                              : 'text-[var(--wn)]'
                          }`}
                        >
                          وضعیت داده:{' '}
                          {selectedCompetitor.status === 'تکمیل‌شده' || selectedCompetitor.status === 'تکمیل'
                            ? 'تکمیل'
                            : 'ناقص'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2">
                    {!isEditingMeta && (
                      <button
                        type="button"
                        onClick={handleStartEditMeta}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-xs font-medium text-[var(--tx)] transition-colors hover:bg-[var(--sf2)] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[var(--mu)]" />
                        <span>ویرایش وضعیت</span>
                      </button>
                    )}

                    <div className="inline-flex overflow-hidden rounded-lg border border-[var(--bd)] bg-[var(--sf)]">
                      <button
                        type="button"
                        disabled={currentIdxInFiltered < 1}
                        onClick={() => {
                          const prev = filteredList[currentIdxInFiltered - 1];
                          if (prev) handleSelectCompetitor(prev.id);
                        }}
                        className="inline-flex items-center gap-1 whitespace-nowrap border-l border-[var(--bd)] px-2.5 py-1.5 text-xs text-[var(--tx)] transition-colors hover:bg-[var(--sf2)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                        <span>قبلی</span>
                      </button>
                      <button
                        type="button"
                        disabled={
                          currentIdxInFiltered < 0 ||
                          currentIdxInFiltered >= filteredList.length - 1
                        }
                        onClick={() => {
                          const next = filteredList[currentIdxInFiltered + 1];
                          if (next) handleSelectCompetitor(next.id);
                        }}
                        className="inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-xs text-[var(--tx)] transition-colors hover:bg-[var(--sf2)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        <span>بعدی</span>
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {isEditingMeta && (
                  <form
                    onSubmit={handleSaveMeta}
                    className="mt-4 space-y-3 border-t border-[var(--bd)] pt-4 text-xs"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-[var(--mu)]">
                        وضعیت بررسی
                        <select
                          value={metaDraft.status}
                          onChange={(e) =>
                            setMetaDraft((p) => ({ ...p, status: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                        >
                          <option value="بررسی نشده">بررسی نشده</option>
                          <option value="در حال بررسی">در حال بررسی</option>
                          <option value="تکمیل‌شده">تکمیل‌شده</option>
                        </select>
                      </label>

                      <label className="block text-[var(--mu)]">
                        یادداشت مدیریتی
                        <input
                          type="text"
                          value={metaDraft.note}
                          onChange={(e) =>
                            setMetaDraft((p) => ({ ...p, note: e.target.value }))
                          }
                          placeholder="یادداشت درباره این رقیب…"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingMeta(false)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] hover:bg-[var(--sf2)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>انصراف</span>
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--ac)] px-3.5 py-1.5 font-medium text-white hover:opacity-90 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>ذخیره</span>
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* Standardized 5 Competitor KPIs: 3 top, 2 bottom */}
              <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-3">
                {/* KPI 1: Branded SKUs */}
                <div className="flex flex-col rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--mu)]">
                        محصولات رسمی (SKU)
                      </span>
                      <Package className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    </div>
                    <div
                      dir="rtl"
                      className="tabular-nums mt-1.5 text-right text-2xl font-bold tracking-tight text-[var(--tx)]"
                    >
                      {activeOfficialSkus.length > 0
                        ? `${activeOfficialSkus.length} SKU رسمی`
                        : brandProfile?.skuCountLabel || 'نیاز به پایش'}
                    </div>
                  </div>

                  <div className="mt-2 space-y-1.5 border-t border-[var(--bd)] pt-2.5 text-xs leading-relaxed text-[var(--mu)]">
                    {officialMarketsBreakdown.length > 0 ? (
                      <>
                        <div className="text-[var(--tx)]">
                          استخراج‌شده از منابع رسمی و کاتالوگ آنلاین برند:
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 font-mono-nums text-[11px]">
                          {officialMarketsBreakdown.map((mk, mkIdx) => (
                            <React.Fragment key={mk.marketCountry}>
                              {mkIdx > 0 && <span className="text-[var(--bd)]">·</span>}
                              {mk.catalogUrl ? (
                                <a
                                  href={mk.catalogUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[var(--ac)] hover:underline"
                                >
                                  <span>
                                    {mk.labelFa} ({mk.count} SKU)
                                  </span>
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              ) : (
                                <span className="text-[var(--tx)]">
                                  {mk.labelFa} ({mk.count} SKU)
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div>
                        {brandProfile?.skuCountNote ? (
                          brandProfile.skuCountNote
                        ) : currentResearch.visualIdentity.website ? (
                          <a
                            href={currentResearch.visualIdentity.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--ac)] hover:underline"
                          >
                            <span>مشاهده کاتالوگ رسمی برند</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : (
                          'کاتالوگ رسمی تفکیکی این برند هنوز استخراج نشده است'
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* KPI 2: Product Species */}
                <div className="flex flex-col rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--mu)]">
                        گونه‌های محصول
                      </span>
                      <Fish className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    </div>
                    <div className="tabular-nums mt-1.5 text-right text-2xl font-bold tracking-tight text-[var(--tx)]">
                      {resolvedSpecies.length > 0
                        ? `${resolvedSpecies.length} گونه`
                        : 'ثبت‌نشده'}
                    </div>
                  </div>

                  <div className="mt-2 border-t border-[var(--bd)] pt-2.5 text-xs leading-relaxed">
                    {resolvedSpecies.length > 0 ? (
                      <>
                        <ol className="space-y-1 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
                          {resolvedSpecies.map((sp, idx) => {
                            const { englishName, persianShortName } =
                              parseSpeciesWithPersianShortName(sp);
                            return (
                              <li
                                key={`${sp}-${idx}`}
                                className="flex items-center gap-1.5 py-0.5 font-medium text-[var(--tx)]"
                              >
                                <span className="font-mono-nums shrink-0 text-[11px] text-[var(--ac)]">
                                  {String(idx + 1).padStart(2, '۰')}
                                </span>
                                <span className="leading-relaxed">
                                  <span dir="ltr">{englishName}</span>
                                  {persianShortName ? (
                                    <>
                                      {' '}
                                      <span className="text-[9px] font-normal text-[var(--mu)]">
                                        {persianShortName}
                                      </span>
                                    </>
                                  ) : null}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                        {nonFishSkus.length > 0 && (
                          <div className="mt-1.5 text-[11px] font-medium text-[var(--ac)]">
                            + {nonFishSkus.length} محصول غیرماهی
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-[var(--mu)]">
                        گونه ماهی/آبزی ثبت نشده
                      </span>
                    )}
                  </div>
                </div>

                {/* KPI 3: Online Stores */}
                <div className="flex flex-col rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--mu)]">
                        فروشگاه‌های آنلاین
                      </span>
                      <Store className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    </div>
                    <div className="tabular-nums mt-1.5 text-right text-2xl font-bold tracking-tight text-[var(--tx)]">
                      {resolvedOnlineStores.length > 0
                        ? `${resolvedOnlineStores.length} فروشگاه`
                        : storeCount > 0
                          ? `${storeCount} فروشگاه`
                          : 'ثبت‌نشده'}
                    </div>
                  </div>

                  <div className="mt-2 space-y-1.5 border-t border-[var(--bd)] pt-2.5 text-xs leading-relaxed">
                    {resolvedOnlineStores.length > 0 ? (
                      <div className="max-h-[160px] overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                        {resolvedOnlineStores.map((storeName, sIdx) => {
                          const storeLink = resolveOnlineStoreLink(
                            storeName,
                            selectedCompetitor.ps,
                            selectedCompetitor.intelligence?.sources || [],
                            currentResearch.visualIdentity.website
                          );
                          const cleanName = storeName.replace(/\s*\(.*?\)/g, '');
                          return (
                            <div key={sIdx} className="flex items-center justify-between text-xs">
                              {storeLink ? (
                                <a
                                  href={storeLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium text-[var(--ac)] hover:underline truncate"
                                  title={`مشاهده فروشگاه ${cleanName}`}
                                >
                                  {cleanName}
                                </a>
                              ) : (
                                <span className="font-medium text-[var(--tx)] truncate">
                                  {cleanName}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-[var(--mu)]">
                        فروشگاه آنلاین ثبت نشده
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom 2 cards */}
              <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2">
                {/* KPI 4: Package Weight Range */}
                <div className="flex flex-col rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--mu)]">
                        بازه‌ی وزن بسته
                      </span>
                      <Scale className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    </div>
                    <div
                      dir={weights.length ? 'ltr' : 'rtl'}
                      className="tabular-nums mt-1.5 text-right text-2xl font-bold tracking-tight text-[var(--tx)]"
                    >
                      {weights.length
                        ? `${Math.round(Math.min(...weights))}–${Math.round(Math.max(...weights))} g`
                        : currentResearch.packaging.weightRange || '—'}
                    </div>
                  </div>

                  <div className="mt-2 border-t border-[var(--bd)] pt-2.5 text-xs leading-relaxed">
                    {currentResearch.packaging.weightRange ? (
                      <ul className="space-y-1.5 font-medium text-[var(--tx)]">
                        {formatWeightRangeLines(currentResearch.packaging.weightRange).map(
                          (line, idx) => {
                            const isLatinOnly = !/[\u0600-\u06FF]/.test(line);
                            return (
                              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ac)]/70"
                                />
                                <span
                                  dir={isLatinOnly ? 'ltr' : 'rtl'}
                                  className={isLatinOnly ? 'font-mono-nums text-left' : ''}
                                >
                                  {line}
                                </span>
                              </li>
                            );
                          }
                        )}
                      </ul>
                    ) : (
                      <div className="text-[var(--mu)]">
                        بازه وزنی بسته‌های خرده‌فروشی
                      </div>
                    )}
                  </div>
                </div>

                {/* KPI 5: Product Cut & Processing Types */}
                <div className="flex flex-col rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--mu)]">
                        نوع قطعه‌بندی
                      </span>
                      <Scissors className="h-4 w-4 shrink-0 text-[var(--ac)]" />
                    </div>
                    <div className="tabular-nums mt-1.5 text-right text-2xl font-bold tracking-tight text-[var(--tx)]">
                      {resolvedCutItems.length > 0
                        ? `${resolvedCutItems.length} نوع`
                        : 'ثبت‌نشده'}
                    </div>
                  </div>

                  <div className="mt-2 border-t border-[var(--bd)] pt-2.5 text-xs leading-relaxed">
                    {resolvedCutItems.length > 0 ? (
                      <div className="max-h-[160px] overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                        {resolvedCutItems.map((cutLabel, idx) => (
                          <div
                            key={cutLabel}
                            className="flex items-baseline gap-1.5 text-xs"
                          >
                            <span className="font-mono-nums shrink-0 text-[11px] font-bold text-[var(--ac)]">
                              {String(idx + 1).padStart(2, '۰')}
                            </span>
                            <span className="font-semibold text-[var(--tx)]">
                              {cutLabel}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[var(--mu)]">
                        نوع قطعه‌بندی ثبت نشده
                      </div>
                    )}
                  </div>
                </div>
              </div>



              {/* Price Benchmarking Range Comparator (Fresh Plain Fillets Only) */}
              {competitorPriceStats ? (
                <section className="rounded-xl border border-[var(--bd)] bg-[var(--sf)] px-4 py-4 md:px-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[var(--tx)] md:text-[17px]">
                        مقایسه جایگاه قیمتی فیله تازه با بازار باراماندی ($/kg)
                      </h2>
                      <p className="mt-0.5 text-[11px] text-[var(--mu)]">
                        فقط بر اساس <strong>فیله‌های تازه ساده</strong>
                      </p>
                    </div>

                    <div
                      dir="ltr"
                      className={`font-mono-nums rounded-md border px-2.5 py-1 text-xs font-bold ${
                        competitorPriceStats.diffPct > 0
                          ? 'border-[var(--wn)]/30 bg-[var(--wn)]/10 text-[var(--wn)]'
                          : 'border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]'
                      }`}
                    >
                      {competitorPriceStats.diffPct > 0 ? '+' : ''}
                      {competitorPriceStats.diffPct}%{' '}
                      <span dir="rtl" className="font-sans text-[11px] font-medium">
                        {competitorPriceStats.diffPct > 0
                          ? 'گران‌تر از میانه فیله تازه باراماندی'
                          : competitorPriceStats.diffPct < 0
                            ? 'ارزان‌تر از میانه فیله تازه باراماندی'
                            : 'هم‌سطح میانه فیله تازه باراماندی'}
                      </span>
                    </div>
                  </div>

                  {(() => {
                    const axisMax =
                      Math.ceil(
                        Math.max(globalBenchmark.max, competitorPriceStats.max, 60) / 10
                      ) * 10;
                    const pct = (v: number) =>
                      Math.min(100, Math.max(0, (v / axisMax) * 100));
                    const step = axisMax > 70 ? 20 : 10;
                    const ticks: number[] = [];
                    for (let t = 0; t <= axisMax; t += step) ticks.push(t);
                    if (ticks[ticks.length - 1] !== axisMax) ticks.push(axisMax);

                    const barMedPct = pct(globalBenchmark.med);
                    const compMedPct = pct(competitorPriceStats.med);

                    return (
                      <div className="mt-4 space-y-3">
                        <div className="relative rounded-lg border border-[var(--bd)] bg-[var(--sf2)]/50 p-3 space-y-4">
                          {/* Row 1: Barramundi Fresh Plain Fillets Track */}
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[185px_1fr] sm:items-center sm:gap-4">
                            <div className="text-[11px]">
                              <div className="font-bold text-[var(--tx)]">
                                فیله تازه باراماندی
                              </div>
                              <div className="font-mono-nums text-[10px] text-[var(--mu)]">
                                {barramundiBenchmarkPrices.length} رکورد · میانه{' '}
                                <span dir="ltr" className="font-semibold text-[var(--tx)]">
                                  ${globalBenchmark.med.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <div className="relative pt-5 pb-1" dir="ltr">
                              <div className="relative h-3 w-full rounded-md bg-[var(--bd)]/40">
                                {ticks.map((t) => (
                                  <div
                                    key={t}
                                    className="pointer-events-none absolute -top-5 bottom-0 w-px bg-[var(--bd)]/60"
                                    style={{ left: `${pct(t)}%` }}
                                  />
                                ))}
                                <div
                                  className="absolute top-0 bottom-0 rounded-md bg-[var(--mu)]/45"
                                  style={{
                                    left: `${pct(globalBenchmark.min)}%`,
                                    width: `${Math.max(2, pct(globalBenchmark.max) - pct(globalBenchmark.min))}%`,
                                  }}
                                />
                                <div
                                  className="absolute -top-5 -translate-x-1/2 whitespace-nowrap font-mono-nums text-[10px] font-bold text-[var(--tx)]"
                                  style={{ left: `${barMedPct}%` }}
                                >
                                  ${globalBenchmark.med.toFixed(2)}
                                </div>
                                <div
                                  className="absolute -top-1 -bottom-1 w-1 -translate-x-1/2 rounded-full bg-[var(--tx)]"
                                  style={{ left: `${barMedPct}%` }}
                                  title={`میانه فیله تازه باراماندی: $${globalBenchmark.med.toFixed(2)}`}
                                />
                              </div>
                              <div className="mt-1 flex items-center justify-between font-mono-nums text-[10px] text-[var(--mu)]">
                                <span>کف: ${globalBenchmark.min.toFixed(2)}</span>
                                <span>سقف: ${globalBenchmark.max.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Row 2: Selected Competitor Fresh Plain Fillets Track */}
                          <div className="grid grid-cols-1 gap-2 border-t border-dashed border-[var(--bd)] pt-3 sm:grid-cols-[185px_1fr] sm:items-center sm:gap-4">
                            <div className="text-[11px]">
                              <div className="font-bold text-[var(--ac)]">
                                {selectedCompetitor.name}{' '}
                                {isCromarisSelected
                                  ? '(فیله تازه سی بس اروپایی)'
                                  : '(فیله تازه ساده)'}
                              </div>
                              <div className="font-mono-nums text-[10px] text-[var(--mu)]">
                                {competitorPriceStats.count} از {selectedCompetitor.ps.length} محصول · میانه{' '}
                                <span dir="ltr" className="font-semibold text-[var(--ac)]">
                                  ${competitorPriceStats.med.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <div className="relative pt-5 pb-1" dir="ltr">
                              <div className="relative h-3 w-full rounded-md bg-[var(--bd)]/40">
                                {ticks.map((t) => (
                                  <div
                                    key={t}
                                    className="pointer-events-none absolute -top-5 bottom-0 w-px bg-[var(--bd)]/60"
                                    style={{ left: `${pct(t)}%` }}
                                  />
                                ))}
                                <div
                                  className="pointer-events-none absolute -top-5 -bottom-1 w-px border-l border-dashed border-[var(--tx)]/60"
                                  style={{ left: `${barMedPct}%` }}
                                  title={`خط مرجع میانه فیله تازه باراماندی: $${globalBenchmark.med.toFixed(2)}`}
                                />
                                <div
                                  className="absolute top-0 bottom-0 rounded-md bg-[var(--ac)]/45"
                                  style={{
                                    left: `${pct(competitorPriceStats.min)}%`,
                                    width: `${Math.max(2, pct(competitorPriceStats.max) - pct(competitorPriceStats.min))}%`,
                                  }}
                                />
                                <div
                                  className="absolute -top-5 -translate-x-1/2 whitespace-nowrap font-mono-nums text-[10px] font-bold text-[var(--ac)]"
                                  style={{ left: `${compMedPct}%` }}
                                >
                                  ${competitorPriceStats.med.toFixed(2)}
                                </div>
                                <div
                                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--sf)] bg-[var(--ac)] shadow-xs"
                                  style={{ left: `${compMedPct}%` }}
                                  title={`میانه فیله تازه ${selectedCompetitor.name}: $${competitorPriceStats.med.toFixed(2)}`}
                                />
                              </div>
                              <div className="mt-1 flex items-center justify-between font-mono-nums text-[10px] text-[var(--mu)]">
                                <span>کف: ${competitorPriceStats.min.toFixed(2)}</span>
                                <span>سقف: ${competitorPriceStats.max.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Shared X-Axis Ticks */}
                          <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] sm:gap-4">
                            <div className="hidden text-[10px] text-[var(--mu)] sm:block">
                              مقیاس ($/kg)
                            </div>
                            <div className="relative h-4" dir="ltr">
                              {ticks.map((t) => (
                                <span
                                  key={t}
                                  className="font-mono-nums absolute -translate-x-1/2 text-[10px] text-[var(--mu)]"
                                  style={{ left: `${pct(t)}%` }}
                                >
                                  ${t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Plain Legend */}
                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--mu)]">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="inline-block h-3 w-1 rounded-full bg-[var(--tx)]" />
                            <span>خط‌چین عمودی: میانه فیله تازه باراماندی (${globalBenchmark.med.toFixed(2)})</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--ac)]" />
                            <span>
                              نقطه رقیب: میانه{' '}
                              {isCromarisSelected
                                ? 'فیله تازه سی بس اروپایی'
                                : 'فیله تازه'}{' '}
                              {selectedCompetitor.name} (${competitorPriceStats.med.toFixed(2)})
                            </span>
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </section>
              ) : selectedCompetitor.ps.length > 0 && globalBenchmark.med > 0 ? (
                <section className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--sf)] px-4 py-3 text-[11px] text-[var(--mu)] md:px-5">
                  در رکوردهای قیمت‌دار فعلی {selectedCompetitor.name}، محصول{' '}
                  <strong className="text-[var(--tx)]">فیله تازه ساده</strong> (غیردودی، غیرمرینیت و غیرمنجمد) ثبت نشده است؛ میانه مرجع فیله تازه باراماندی در صفحه رصد قیمت{' '}
                  <span dir="ltr" className="font-mono-nums font-semibold text-[var(--tx)]">
                    ${globalBenchmark.med.toFixed(2)}/kg
                  </span>{' '}
                  است.
                </section>
              ) : null}

              {/* Linked Brand Products */}
              <section className="overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bd)] px-4 py-3.5 md:px-5">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="text-base font-bold text-[var(--tx)] md:text-[17px]">
                      نمونه محصولات برند در بازار جهان
                    </h2>
                    <span className="font-mono-nums text-xs text-[var(--mu)]">
                      {visibleProducts.length} از {selectedCompetitor.ps.length} محصول
                    </span>
                  </div>

                  {selectedCompetitor.ps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {productTypes.map((typeName) => {
                        const active = selectedProductTypes.has(typeName);
                        return (
                          <button
                            key={typeName}
                            type="button"
                            onClick={() =>
                              setSelectedProductTypes((prev) => {
                                const next = new Set(prev);
                                if (next.has(typeName)) next.delete(typeName);
                                else next.add(typeName);
                                return next;
                              })
                            }
                            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-100 cursor-pointer ${
                              active
                                ? 'border-[var(--ac)] bg-[var(--ac)] text-white'
                                : 'border-[var(--bd)] bg-[var(--sf2)] text-[var(--tx)] hover:bg-[var(--acs)]'
                            }`}
                          >
                            {typeName}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {selectedCompetitor.ps.length > 0 && (
                  <div className="border-b border-[var(--bd)] bg-[var(--sf2)] px-4 py-2 text-[11px] leading-relaxed text-[var(--mu)] md:px-5">
                    این جدول فقط محصولاتی را نمایش می‌دهد که قیمت خرده‌فروشیِ استخراج‌شده دارند.
                  </div>
                )}

                {selectedCompetitor.ps.length > 0 ? (
                  <div className="max-h-[420px] overflow-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--sf2)] text-[var(--mu)]">
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-4 py-2.5 text-right font-semibold">
                            نام محصول
                          </th>
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-3.5 py-2.5 text-right font-semibold">
                            لینک فروش
                          </th>
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-3 py-2.5 text-right font-semibold">
                            نوع
                          </th>
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-3 py-2.5 text-right font-semibold">
                            وزن (g)
                          </th>
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-3 py-2.5 text-right font-semibold">
                            $/kg
                          </th>
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-3.5 py-2.5 text-right font-semibold">
                            فروشگاه
                          </th>
                          <th className="sticky top-0 border-b border-[var(--bd)] bg-[var(--sf2)] px-4 py-2.5 text-right font-semibold">
                            کشور تولید
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--bd)]">
                        {visibleProducts.map((r) => {
                          const details = getProductPersianDetails(r, selectedCompetitor.name);
                          return (
                            <tr
                              key={r.id}
                              className="transition-colors duration-100 hover:bg-[var(--sf2)]/70"
                            >
                              <td className="min-w-[210px] px-4 py-2.5 text-right">
                                <div className="flex flex-col gap-0.5">
                                  <div className="flex flex-wrap items-center gap-1.5 font-medium text-[var(--tx)]">
                                    <span>{details.nameFa}</span>
                                    {r.isAddedInLatestCycle && (
                                      <span
                                        dir="rtl"
                                        className="inline-flex shrink-0 items-center gap-1 rounded bg-[var(--ok)]/15 px-1.5 py-0.5 text-[9px] font-bold text-[var(--ok)]"
                                      >
                                        <Sparkles className="h-2.5 w-2.5" />
                                        <span>جدید</span>
                                        {r.addedDate && (
                                          <span className="font-mono-nums text-[8px] opacity-90">
                                            ({r.addedDate})
                                          </span>
                                        )}
                                      </span>
                                    )}
                                  </div>
                                  {details.cutFa && (
                                    <span className="text-[11px] text-[var(--mu)]">
                                      {details.cutFa}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td
                                dir="ltr"
                                className="min-w-[200px] px-3.5 py-2.5 text-left"
                              >
                                {r.link ? (
                                  <a
                                    href={r.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[var(--ac)] hover:underline"
                                    title="مشاهده لینک فروش خرده‌فروشی"
                                  >
                                    <span className="line-clamp-2">{r.product}</span>
                                    <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                                  </a>
                                ) : (
                                  <span className="text-[var(--tx)] line-clamp-2">
                                    {r.product}
                                  </span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5 text-[var(--tx)]">
                                {r.type}
                              </td>
                              <td
                                dir="ltr"
                                className="font-mono-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--mu)]"
                              >
                                {r.g ?? '—'}
                              </td>
                              <td
                                dir="ltr"
                                className="font-mono-nums whitespace-nowrap px-3 py-2.5 text-right font-semibold text-[var(--tx)]"
                              >
                                ${r.usd.toFixed(2)}
                              </td>
                              <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--tx)]">
                                {r.store}
                              </td>
                              <td className="whitespace-nowrap px-4 py-2.5 text-[var(--tx)]">
                                {r.country}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="m-4 rounded-lg border border-dashed border-[var(--bd)] py-8 text-center text-xs text-[var(--mu)]">
                    برای این شرکت هنوز محصولی ثبت نشده است.
                  </div>
                )}
              </section>

              {/* Research Panel: Either Tabbed or Continuous Full Dossier Overview */}
              <section className="rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-4 md:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bd)] pb-3">
                  <h2 className="text-xl font-extrabold tracking-tight text-[var(--tx)] md:text-2xl">
                    داشبورد {selectedCompetitor.name}
                  </h2>
                  {viewMode === 'overview' && (
                    <span className="text-[11px] text-[var(--mu)]">
                      گزارش یکپارچه و کامل · مناسب مطالعه یکجا و خروجی چاپ / PDF
                    </span>
                  )}
                </div>

                {viewMode === 'overview' ? (
                  <div className="space-y-8">

                    {[
                      {
                        key: 'pk' as TabKey,
                        title: '۱. محصولات برند و بسته‌بندی',
                        content: renderPackagingView(),
                      },
                      {
                        key: 'tc' as TabKey,
                        title: '۲. فناوری‌ها و ماندگاری',
                        content: renderPackagingTechView(),
                      },
                      {
                        key: 'market' as TabKey,
                        title: '۳. جایگاه بازار و تحلیل‌ها',
                        content: renderMarketPositionView(),
                      },
                      {
                        key: 'id' as TabKey,
                        title: '۴. هویت بصری و کانال‌های دیجیتال',
                        content: renderVisualIdentityView(),
                      },
                    ].map((sec, idx) => (
                      <div
                        key={sec.key}
                        className={idx > 0 ? 'border-t border-[var(--bd)] pt-6' : ''}
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-[var(--tx)]">
                            {sec.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setViewMode('tabs');
                              setActiveTab(sec.key);
                              handleStartEditTab();
                            }}
                            className="no-print text-[11px] font-medium text-[var(--ac)] hover:underline cursor-pointer"
                          >
                            ویرایش بخش
                          </button>
                        </div>
                        {sec.content}
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bd)]">
                      <div className="flex flex-wrap gap-1" role="tablist">
                        {TABS.map(([tabId, label]) => (
                          <button
                            key={tabId}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tabId}
                            onClick={() => {
                              setActiveTab(tabId);
                              setIsEditingTab(false);
                            }}
                            className={`border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                              activeTab === tabId
                                ? 'border-[var(--ac)] font-bold text-[var(--ac)]'
                                : 'border-transparent text-[var(--mu)] hover:text-[var(--tx)]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {!isEditingTab && (
                        <button
                          type="button"
                          onClick={handleStartEditTab}
                          className="no-print mb-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-1.5 text-xs font-medium text-[var(--tx)] hover:bg-[var(--acs)] cursor-pointer"
                        >
                          {activeTab === 'np' ? (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>افزودن محصول جدید</span>
                            </>
                          ) : (
                            <>
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>ثبت / ویرایش اطلاعات</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

            {/* Tab 1: Visual Identity (Swatches + Quick Links + Logo Notes) */}
            {activeTab === 'id' &&
              (isEditingTab ? (
                <form onSubmit={handleSaveTab} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-[var(--mu)]">
                      نشان کوتاه / مونوگرام برند
                      <input
                        type="text"
                        value={researchDraft.visualIdentity.logoMark || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            visualIdentity: {
                              ...p.visualIdentity,
                              logoMark: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً MOWI"
                        dir="ltr"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      لینک تصویر لوگو (یا آپلود)
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={researchDraft.visualIdentity.logoUrl ?? ''}
                          onChange={(e) =>
                            setResearchDraft((p) => ({
                              ...p,
                              visualIdentity: {
                                ...p.visualIdentity,
                                logoUrl: e.target.value,
                              },
                            }))
                          }
                          placeholder="https://... یا آپلود فایل"
                          dir="ltr"
                          className="w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)]"
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-2 text-[11px] text-[var(--tx)] hover:bg-[var(--acs)]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>آپلود</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const dataUrl =
                                await readFileAsCompressedDataUrl(file);
                              setResearchDraft((p) => ({
                                ...p,
                                visualIdentity: {
                                  ...p.visualIdentity,
                                  logoUrl: dataUrl,
                                },
                              }));
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </label>
                    <label className="block text-[var(--mu)]">
                      وب‌سایت رسمی
                      <input
                        type="url"
                        value={researchDraft.visualIdentity.website}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            visualIdentity: {
                              ...p.visualIdentity,
                              website: e.target.value,
                            },
                          }))
                        }
                        placeholder="https://example.com"
                        dir="ltr"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      شبکه‌های اجتماعی
                      <input
                        type="text"
                        value={researchDraft.visualIdentity.socialMedia}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            visualIdentity: {
                              ...p.visualIdentity,
                              socialMedia: e.target.value,
                            },
                          }))
                        }
                        placeholder="Instagram / LinkedIn…"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                  </div>

                  {/* Interactive Swatch Editor */}
                  <div className="space-y-2 border-t border-[var(--bd)] pt-3">
                    <div className="font-semibold text-[var(--tx)]">
                      پالت رنگ واقعی برند
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(researchDraft.visualIdentity.swatches || []).map(
                        (sw, idx) => (
                          <div
                            key={`${sw.hex}-${idx}`}
                            className="flex items-center gap-2 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-1.5"
                          >
                            <span
                              className="h-4 w-4 rounded border border-black/15"
                              style={{ backgroundColor: sw.hex }}
                            />
                            <span className="font-mono-nums text-[11px]" dir="ltr">
                              {sw.hex}
                            </span>
                            <span className="text-[var(--tx)]">{sw.name}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSwatchFromDraft(idx)}
                              className="text-[var(--mu)] hover:text-red-500 cursor-pointer"
                              aria-label="حذف رنگ"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      <label className="text-[11px] text-[var(--mu)]">
                        انتخاب رنگ
                        <input
                          type="color"
                          value={newSwatch.hex}
                          onChange={(e) =>
                            setNewSwatch((s) => ({ ...s, hex: e.target.value }))
                          }
                          className="mt-1 block h-8 w-12 cursor-pointer rounded border border-[var(--bd)] bg-transparent p-0.5"
                        />
                      </label>
                      <label className="min-w-[160px] flex-1 text-[11px] text-[var(--mu)]">
                        نام رنگ
                        <input
                          type="text"
                          value={newSwatch.name}
                          onChange={(e) =>
                            setNewSwatch((s) => ({ ...s, name: e.target.value }))
                          }
                          placeholder="مثلاً آبی اقیانوسی"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleAddSwatchToDraft}
                        className="rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-1.5 text-xs font-medium text-[var(--tx)] hover:bg-[var(--acs)] cursor-pointer"
                      >
                        + افزودن رنگ
                      </button>
                    </div>
                  </div>

                  <label className="block text-[var(--mu)]">
                    توضیح لوگو و لحن بصری
                    <textarea
                      rows={2}
                      value={researchDraft.visualIdentity.logoNotes}
                      onChange={(e) =>
                        setResearchDraft((p) => ({
                          ...p,
                          visualIdentity: {
                            ...p.visualIdentity,
                            logoNotes: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>
                  <label className="block text-[var(--mu)]">
                    تغییرات و تاریخچه هویت بصری (هر مورد در یک خط با فرمت: بازه | عنوان | توضیح)
                    <textarea
                      rows={3}
                      value={identityChangesText}
                      onChange={(e) => setIdentityChangesText(e.target.value)}
                      placeholder="۲۰۱۸–۲۰۱۹ | تغییر برند از Marine Harvest به MOWI | توضیح تغییر…"
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingTab(false)}
                      className="rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-white cursor-pointer"
                    >
                      ذخیره هویت بصری
                    </button>
                  </div>
                </form>
              ) : (
                renderVisualIdentityView()
              ))}

            {/* Tab 2: Packaging (Specs + Types + Label Specs + Visual Gallery) */}
            {activeTab === 'pk' &&
              (isEditingTab ? (
                <form onSubmit={handleSaveTab} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-[var(--mu)]">
                      جمع‌بندی فرمت‌های بسته‌بندی
                      <input
                        type="text"
                        value={researchDraft.packaging.format}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packaging: {
                              ...p.packaging,
                              format: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً اسکین‌پک VSP، وکیوم پاکتی و سینی MAP"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      اوزان رایج بسته‌ها
                      <input
                        type="text"
                        value={researchDraft.packaging.weightRange}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packaging: {
                              ...p.packaging,
                              weightRange: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً 100g / 220g / 500g"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                  </div>

                  <label className="block text-[var(--mu)]">
                    مشخصات درج‌شده روی برچسب (هر مورد در یک خط)
                    <textarea
                      rows={4}
                      value={labelSpecsText}
                      onChange={(e) => setLabelSpecsText(e.target.value)}
                      placeholder="روی بسته: لوگوی برند، منشأ، وزن خالص و گواهی ASC&#10;پشت بسته: کد QR ردیابی، جدول ارزش غذایی و دستور پخت"
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>

                  <label className="block text-[var(--mu)]">
                    نکات طراحی گرافیکی و اسلیو
                    <textarea
                      rows={2}
                      value={researchDraft.packaging.designNotes}
                      onChange={(e) =>
                        setResearchDraft((p) => ({
                          ...p,
                          packaging: {
                            ...p.packaging,
                            designNotes: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>

                  {/* Packaging Gallery Manager */}
                  <div className="space-y-2.5 border-t border-[var(--bd)] pt-3">
                    <div className="font-semibold text-[var(--tx)]">
                      گالری تصاویر بسته‌بندی
                    </div>

                    {(researchDraft.packaging.gallery?.length ?? 0) > 0 && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {researchDraft.packaging.gallery!.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-2"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-14 w-20 shrink-0 rounded object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-semibold text-[var(--tx)]">
                                {item.title}
                              </div>
                              {item.caption && (
                                <div className="truncate text-[11px] text-[var(--mu)]">
                                  {item.caption}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveGalleryItemFromDraft(item.id)
                              }
                              className="rounded p-1 text-[var(--mu)] hover:text-red-500 cursor-pointer"
                              aria-label="حذف تصویر"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-3 sm:grid-cols-2">
                      <label className="block text-[11px] text-[var(--mu)]">
                        عنوان تصویر *
                        <input
                          type="text"
                          value={newGalleryItem.title}
                          onChange={(e) =>
                            setNewGalleryItem((p) => ({
                              ...p,
                              title: e.target.value,
                            }))
                          }
                          placeholder="مثلاً نمای روی سینی اسکین‌پک"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[11px] text-[var(--mu)]">
                        توضیح کوتاه
                        <input
                          type="text"
                          value={newGalleryItem.caption}
                          onChange={(e) =>
                            setNewGalleryItem((p) => ({
                              ...p,
                              caption: e.target.value,
                            }))
                          }
                          placeholder="جنس اسلیو، وزن یا نکات چیدمان…"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[11px] text-[var(--mu)] sm:col-span-2">
                        آدرس تصویر (یا آپلود فایل زیر)
                        <input
                          type="text"
                          value={newGalleryItem.imageUrl}
                          onChange={(e) =>
                            setNewGalleryItem((p) => ({
                              ...p,
                              imageUrl: e.target.value,
                            }))
                          }
                          placeholder="https://... یا آپلود مستقیم عکس"
                          dir="ltr"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1.5 text-left text-[var(--tx)]"
                        />
                      </label>
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-xs font-medium text-[var(--tx)] hover:bg-[var(--acs)]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>آپلود عکس از دستگاه</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadPackagingImage}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleAddGalleryItemToDraft}
                          disabled={
                            !newGalleryItem.title.trim() ||
                            !newGalleryItem.imageUrl.trim()
                          }
                          className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
                        >
                          + افزودن به گالری
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingTab(false)}
                      className="rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-white cursor-pointer"
                    >
                      ذخیره اطلاعات بسته‌بندی
                    </button>
                  </div>
                </form>
              ) : (
                renderPackagingView()
              ))}

            {/* Tab 3: Packaging Tech (Structured Numeric Spec Grid) */}
            {activeTab === 'tc' &&
              (isEditingTab ? (
                <form onSubmit={handleSaveTab} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="block text-[var(--mu)]">
                      فناوری‌های اصلی
                      <input
                        type="text"
                        value={researchDraft.packagingTech.technology}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packagingTech: {
                              ...p.packagingTech,
                              technology: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً VSP / MAP / IQF"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      ماندگاری تازه (Chilled)
                      <input
                        type="text"
                        value={
                          researchDraft.packagingTech.chilledShelfLife ||
                          researchDraft.packagingTech.shelfLife
                        }
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packagingTech: {
                              ...p.packagingTech,
                              chilledShelfLife: e.target.value,
                              shelfLife: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً ۸ تا ۱۲ روز"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      ماندگاری منجمد / دودی
                      <input
                        type="text"
                        value={researchDraft.packagingTech.frozenShelfLife || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packagingTech: {
                              ...p.packagingTech,
                              frozenShelfLife: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً ۱۸ ماه (IQF)"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      دمای نگهداری
                      <input
                        type="text"
                        value={researchDraft.packagingTech.storageCondition}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packagingTech: {
                              ...p.packagingTech,
                              storageCondition: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً 0°C تا +4°C · -18°C"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      جنس و بازیافت‌پذیری سینی
                      <input
                        type="text"
                        value={researchDraft.packagingTech.trayMaterial || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packagingTech: {
                              ...p.packagingTech,
                              trayMaterial: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً تک‌پلیمری قابل بازیافت"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      ردیابی دیجیتال
                      <input
                        type="text"
                        value={researchDraft.packagingTech.traceability || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            packagingTech: {
                              ...p.packagingTech,
                              traceability: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً QR کد GS1 Digital Link"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                  </div>
                  <label className="block text-[var(--mu)]">
                    شرح فناوری‌های بسته‌بندی (هر فناوری در یک خط با فرمت: نام فناوری | توضیح کاربرد)
                    <textarea
                      rows={4}
                      value={technologiesText}
                      onChange={(e) => setTechnologiesText(e.target.value)}
                      placeholder="اتمسفر اصلاح‌شده (MAP) | تزریق مخلوط گاز CO₂/N₂ برای افزایش ماندگاری…&#10;اسکین‌پک خلأ (VSP) | مکش کامل هوا و چسبندگی فیلم به محصول…"
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>
                  <label className="block text-[var(--mu)]">
                    انواع بسته‌بندی با توضیحات کامل (هر نوع در یک خط: نوع بسته | بازه وزن | توضیحات کامل | لینک تصویر)
                    <textarea
                      rows={4}
                      value={packagingTypesText}
                      onChange={(e) => setPackagingTypesText(e.target.value)}
                      placeholder="اسکین‌پک خلأ (VSP) | 220g–500g | توضیح کامل ساختار و کاربرد… | /src/assets/images/..."
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>
                  <label className="block text-[var(--mu)]">
                    تغییرات فناوری بسته‌بندی (هر مورد در یک خط با فرمت: بازه | عنوان | توضیح)
                    <textarea
                      rows={3}
                      value={techChangesText}
                      onChange={(e) => setTechChangesText(e.target.value)}
                      placeholder="۲۰۲۳–۲۰۲۵ | برنامه ONE Mowi | گذار به ساختارهای تک‌پلیمری قابل بازیافت…"
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>
                  <label className="block text-[var(--mu)]">
                    یادداشت‌های فنی و خطوط تولید
                    <textarea
                      rows={2}
                      value={researchDraft.packagingTech.notes}
                      onChange={(e) =>
                        setResearchDraft((p) => ({
                          ...p,
                          packagingTech: {
                            ...p.packagingTech,
                            notes: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                    />
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingTab(false)}
                      className="rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-white cursor-pointer"
                    >
                      ذخیره فناوری بسته‌بندی
                    </button>
                  </div>
                </form>
              ) : (
                renderPackagingTechView()
              ))}

            {/* Tab 4: New Products (Visual Image Cards Grouped by Search Cycle) */}
            {activeTab === 'np' && (
              <div className="space-y-4">
                {isEditingTab && (
                  <form
                    onSubmit={handleAddNewProduct}
                    className="space-y-3 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-3.5 text-xs"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="block text-[var(--mu)]">
                        نام محصول جدید *
                        <input
                          required
                          type="text"
                          value={newProductForm.name}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              name: e.target.value,
                            }))
                          }
                          placeholder="مثلاً MOWI Bistro Salmon"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        دسته / نوع
                        <input
                          type="text"
                          value={newProductForm.category}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              category: e.target.value,
                            }))
                          }
                          placeholder="مثلاً آماده طبخ / Ready-to-Eat"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        بازار / کشور عرضه
                        <input
                          type="text"
                          value={newProductForm.market || ''}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              market: e.target.value,
                            }))
                          }
                          placeholder="مثلاً بریتانیا (Tesco)"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        زمان عرضه / بازه پایش
                        <input
                          type="text"
                          value={newProductForm.launchDate}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              launchDate: e.target.value,
                            }))
                          }
                          placeholder="مثلاً ۲۰۲۵–۲۰۲۶"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-[var(--mu)]">
                        توضیحات
                        <input
                          type="text"
                          value={newProductForm.notes}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              notes: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        لینک تصویر یا آپلود از دستگاه
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            type="text"
                            value={newProductForm.imageUrl || ''}
                            onChange={(e) =>
                              setNewProductForm((p) => ({
                                ...p,
                                imageUrl: e.target.value,
                              }))
                            }
                            placeholder="https://..."
                            dir="ltr"
                            className="w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-left text-[var(--tx)]"
                          />
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1.5 text-[11px] text-[var(--tx)] hover:bg-[var(--acs)]">
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>آپلود</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUploadNewProductImage}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--tx)]">
                        <input
                          type="checkbox"
                          checked={Boolean(newProductForm.isAddedInLatestCycle)}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              isAddedInLatestCycle: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[var(--ac)]"
                        />
                        <span>ثبت به‌عنوان محصول اضافه‌شده در بازه جستجوی جدید</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newProductForm.monitoringCycle || ''}
                          onChange={(e) =>
                            setNewProductForm((p) => ({
                              ...p,
                              monitoringCycle: e.target.value,
                            }))
                          }
                          placeholder="برچسب بازه (پایش ۲۰۲۵–۲۰۲۶)"
                          className="w-40 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-2.5 py-1 text-[11px] text-[var(--tx)]"
                        />
                        <button
                          type="button"
                          onClick={() => setIsEditingTab(false)}
                          className="rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] cursor-pointer"
                        >
                          انصراف
                        </button>
                        <button
                          type="submit"
                          className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-white cursor-pointer"
                        >
                          ثبت محصول جدید
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {renderProductChangesView()}
              </div>
            )}

            {/* Tab 5: Brand Portfolio Summary, Market Position, Channels & SWOT */}
            {activeTab === 'market' &&
              (isEditingTab ? (
                <form onSubmit={handleSaveTab} className="space-y-4 text-xs">
                  <div className="space-y-3 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] p-3.5">
                    <div className="font-bold text-[var(--tx)]">
                      استاندارد پروفایل برند (محصولات کل، گونه‌ها و فروشگاه‌های آنلاین)
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <label className="block text-[var(--mu)]">
                        تعداد کل محصولات برند (عدد)
                        <input
                          type="number"
                          min={0}
                          value={researchDraft.brandProfile?.totalSkus ?? ''}
                          onChange={(e) =>
                            setResearchDraft((p) => ({
                              ...p,
                              brandProfile: {
                                ...(p.brandProfile || {}),
                                totalSkus: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              },
                            }))
                          }
                          placeholder="مثلاً 60"
                          dir="ltr"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-left text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        عنوان نمایش تعداد محصولات
                        <input
                          type="text"
                          value={researchDraft.brandProfile?.skuCountLabel || ''}
                          onChange={(e) =>
                            setResearchDraft((p) => ({
                              ...p,
                              brandProfile: {
                                ...(p.brandProfile || {}),
                                skuCountLabel: e.target.value,
                              },
                            }))
                          }
                          placeholder="مثلاً ۶۰ محصول رسمی"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        توضیح تفکیک محصولات برند
                        <input
                          type="text"
                          value={researchDraft.brandProfile?.skuCountNote || ''}
                          onChange={(e) =>
                            setResearchDraft((p) => ({
                              ...p,
                              brandProfile: {
                                ...(p.brandProfile || {}),
                                skuCountNote: e.target.value,
                              },
                            }))
                          }
                          placeholder="۷ بریتانیا · ۱۹ آمریکا · ۳۴ ایتالیا"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-[var(--tx)]"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-[var(--mu)]">
                        گونه‌های محصول (با کاما جدا کنید)
                        <textarea
                          rows={2}
                          value={speciesText}
                          onChange={(e) => setSpeciesText(e.target.value)}
                          placeholder="باراماندی، سالمون آتلانتیک، میگو"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-[var(--tx)]"
                        />
                      </label>
                      <label className="block text-[var(--mu)]">
                        فروشگاه‌های آنلاین عرضه‌کننده (هر فروشگاه در یک خط)
                        <textarea
                          rows={2}
                          value={onlineStoresText}
                          onChange={(e) => setOnlineStoresText(e.target.value)}
                          placeholder="Tesco (بریتانیا)&#10;فروشگاه آنلاین رسمی برند"
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-[var(--tx)]"
                        />
                      </label>
                    </div>
                    <label className="block text-[var(--mu)]">
                      انواع قطعه‌بندی و فرآوری محصولات (هر مورد در یک خط با فرمت: نوع برش | توضیح)
                      <textarea
                        rows={3}
                        value={productCutsText}
                        onChange={(e) => setProductCutsText(e.target.value)}
                        placeholder="فیله با/بدون پوست | توضیح…&#10;استیکی | برش عرضی…&#10;برش افقی / وسط فیله | …&#10;ماهی کامل | …&#10;مرینیت‌شده | …"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--tx)]">
                        <input
                          type="checkbox"
                          checked={Boolean(
                            researchDraft.brandProfile?.hasOwnOnlineStore
                          )}
                          onChange={(e) =>
                            setResearchDraft((p) => ({
                              ...p,
                              brandProfile: {
                                ...(p.brandProfile || {}),
                                hasOwnOnlineStore: e.target.checked,
                              },
                            }))
                          }
                          className="h-4 w-4 accent-[var(--ac)]"
                        />
                        <span>دارای فروشگاه آنلاین اختصاصی (D2C) است</span>
                      </label>
                      <input
                        type="text"
                        value={researchDraft.brandProfile?.ownStoreNote || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            brandProfile: {
                              ...(p.brandProfile || {}),
                              ownStoreNote: e.target.value,
                            },
                          }))
                        }
                        placeholder="توضیح وضعیت فروشگاه اختصاصی برند…"
                        className="min-w-[240px] flex-1 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[var(--tx)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-[var(--mu)]">
                      حجم تولید سالانه
                      <input
                        type="text"
                        value={researchDraft.marketPosition?.annualVolume || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            marketPosition: {
                              ...(p.marketPosition ||
                                createEmptyResearch().marketPosition!),
                              annualVolume: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً ۵۵۹,۰۰۰ تن"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      سهم بازار
                      <input
                        type="text"
                        value={researchDraft.marketPosition?.marketShare || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            marketPosition: {
                              ...(p.marketPosition ||
                                createEmptyResearch().marketPosition!),
                              marketShare: e.target.value,
                            },
                          }))
                        }
                        placeholder="مثلاً حدود ۲۰٪ سهم بازار جهانی"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      کشورهای مبدأ پرورش
                      <input
                        type="text"
                        value={researchDraft.marketPosition?.farmingOrigins || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            marketPosition: {
                              ...(p.marketPosition ||
                                createEmptyResearch().marketPosition!),
                              farmingOrigins: e.target.value,
                            },
                          }))
                        }
                        placeholder="نروژ، اسکاتلند، شیلی…"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      بازارهای هدف اصلی
                      <input
                        type="text"
                        value={researchDraft.marketPosition?.targetMarkets || ''}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            marketPosition: {
                              ...(p.marketPosition ||
                                createEmptyResearch().marketPosition!),
                              targetMarkets: e.target.value,
                            },
                          }))
                        }
                        placeholder="اروپا، آمریکای شمالی، آسیا"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-[var(--mu)]">
                      گواهی‌ها (با کاما یا خط جدید جدا کنید)
                      <textarea
                        rows={2}
                        value={(
                          researchDraft.marketPosition?.certifications || []
                        ).join('، ')}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            marketPosition: {
                              ...(p.marketPosition ||
                                createEmptyResearch().marketPosition!),
                              certifications: e.target.value
                                .split(/[،,\n]/)
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        placeholder="ASC، BAP، GlobalG.A.P"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                    <label className="block text-[var(--mu)]">
                      کانال‌های توزیع (هر مورد در یک خط)
                      <textarea
                        rows={2}
                        value={(researchDraft.marketPosition?.channels || []).join(
                          '\n'
                        )}
                        onChange={(e) =>
                          setResearchDraft((p) => ({
                            ...p,
                            marketPosition: {
                              ...(p.marketPosition ||
                                createEmptyResearch().marketPosition!),
                              channels: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        placeholder="خرده‌فروشی و سوپرمارکت‌ها&#10;HoReCa"
                        className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(
                      [
                        ['strengths', 'نقاط قوت (هر مورد در یک خط)'],
                        ['weaknesses', 'نقاط ضعف (هر مورد در یک خط)'],
                        ['opportunities', 'فرصت‌ها (هر مورد در یک خط)'],
                        ['threats', 'تهدیدها (هر مورد در یک خط)'],
                      ] as const
                    ).map(([field, label]) => (
                      <label key={field} className="block text-[var(--mu)]">
                        {label}
                        <textarea
                          rows={3}
                          value={(
                            researchDraft.marketPosition?.swot[field] || []
                          ).join('\n')}
                          onChange={(e) =>
                            setResearchDraft((p) => {
                              const base =
                                p.marketPosition ||
                                createEmptyResearch().marketPosition!;
                              return {
                                ...p,
                                marketPosition: {
                                  ...base,
                                  swot: {
                                    ...base.swot,
                                    [field]: e.target.value
                                      .split('\n')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  },
                                },
                              };
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingTab(false)}
                      className="rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-white cursor-pointer"
                    >
                      ذخیره جایگاه بازار و SWOT
                    </button>
                  </div>
                </form>
              ) : (
                renderMarketPositionView()
              ))}
                  </>
                )}
          </section>
            </>
          )}
        </main>
      </div>

      {/* Add Competitor Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--bd)] px-4 py-3">
              <h2 className="text-sm font-bold text-[var(--tx)]">
                افزودن رقیب جدید
              </h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-[var(--mu)] hover:bg-[var(--sf2)] hover:text-[var(--tx)] cursor-pointer"
                aria-label="بستن"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCompetitor} className="space-y-3 p-4 text-xs">
              <label className="block text-[var(--mu)]">
                نام برند یا شرکت *
                <input
                  required
                  type="text"
                  value={newCompForm.name}
                  onChange={(e) =>
                    setNewCompForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="مثلاً Cermaq یا Aquafeed Co"
                  className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                />
              </label>

              <label className="block text-[var(--mu)]">
                کشور (یا کشورها) *
                <input
                  required
                  type="text"
                  value={newCompForm.country}
                  onChange={(e) =>
                    setNewCompForm((p) => ({ ...p, country: e.target.value }))
                  }
                  placeholder="مثلاً نروژ، استرالیا یا عربستان"
                  className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-[var(--mu)]">
                  دسته / گروه
                  <input
                    type="text"
                    value={newCompForm.group}
                    onChange={(e) =>
                      setNewCompForm((p) => ({ ...p, group: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                  />
                </label>

                <label className="block text-[var(--mu)]">
                  اولویت رصد
                  <select
                    value={newCompForm.pri}
                    onChange={(e) =>
                      setNewCompForm((p) => ({ ...p, pri: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                  >
                    <option value="اول">اول</option>
                    <option value="دوم">دوم</option>
                    <option value="سوم">سوم</option>
                  </select>
                </label>
              </div>

              <label className="block text-[var(--mu)]">
                یادداشت اولیه
                <textarea
                  rows={2}
                  value={newCompForm.note}
                  onChange={(e) =>
                    setNewCompForm((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="توضیح مختصر درباره حوزه فعالیت یا جایگاه رقیب…"
                  className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)]"
                />
              </label>

              <label className="block text-[var(--mu)]">
                آدرس لوگوی برند (اختیاری)
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={newCompForm.logoUrl}
                    onChange={(e) =>
                      setNewCompForm((p) => ({ ...p, logoUrl: e.target.value }))
                    }
                    placeholder="https://... یا آپلود لوگو"
                    dir="ltr"
                    className="w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)]"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-2 text-[11px] text-[var(--tx)] hover:bg-[var(--acs)]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>آپلود</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const dataUrl = await readFileAsCompressedDataUrl(file);
                        setNewCompForm((p) => ({ ...p, logoUrl: dataUrl }));
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-lg border border-[var(--bd)] px-3 py-1.5 text-[var(--tx)] hover:bg-[var(--sf2)] cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--ac)] px-4 py-1.5 font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  ثبت و باز کردن پرونده
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--bd)] px-4 py-3">
              <div>
                <div className="text-sm font-bold text-[var(--tx)]">
                  {lightbox.title}
                </div>
                {lightbox.caption && (
                  <div className="text-xs text-[var(--mu)]">
                    {lightbox.caption}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--sf2)] hover:text-[var(--tx)] cursor-pointer"
                aria-label="بستن"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-white p-3">
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
