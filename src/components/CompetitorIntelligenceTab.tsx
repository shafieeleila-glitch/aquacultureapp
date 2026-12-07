import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { domToPng } from 'modern-screenshot';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  Loader2,
  PackageCheck,
  ShieldAlert,
  X,
} from 'lucide-react';
import type {
  B2bProductSpecRecord,
  ConsumerSkuRecord,
  ExtendedCompetitorIntelligence,
  VerificationStatus,
} from '../types/intelligence';

export function safeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function StatusPill({ status }: { status: VerificationStatus }) {
  switch (status) {
    case 'verified':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ok)]">
          <CheckCircle2 className="h-3 w-3" />
          <span>تاییدشده</span>
        </span>
      );
    case 'conflicting':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-500">
          <AlertTriangle className="h-3 w-3" />
          <span>مغایرت</span>
        </span>
      );
    case 'missing':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--mu)]">
          <span>ناموجود</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--wn)]">
          <ShieldAlert className="h-3 w-3" />
          <span>نیازمند بررسی</span>
        </span>
      );
  }
}

function statusLabelFa(status: VerificationStatus): string {
  switch (status) {
    case 'verified':
      return 'تاییدشده';
    case 'conflicting':
      return 'مغایرت';
    case 'missing':
      return 'ناموجود';
    default:
      return 'نیازمند بررسی';
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildFileSlug(name: string): string {
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return ascii || 'competitor';
}

function buildSkuRowHtml(sku: ConsumerSkuRecord, rowIdx: number): string {
  const weightMain = sku.originalWeightValue
    ? `${sku.originalWeightValue} ${sku.originalWeightUnit || ''}`.trim()
    : 'Not found';
  const weightSub = sku.weightGrams ? `(${sku.weightGrams} g)` : '';
  const speciesLine = `${sku.speciesCommon || ''}${
    sku.speciesScientific ? ` (${sku.speciesScientific})` : ''
  }`;
  const statusColor =
    sku.verificationStatus === 'verified'
      ? '#15803d'
      : sku.verificationStatus === 'conflicting'
        ? '#dc2626'
        : sku.verificationStatus === 'missing'
          ? '#64748b'
          : '#b45309';

  return `
    <tr style="border-bottom: 1px solid #e2e8f0; background: ${rowIdx % 2 === 0 ? '#ffffff' : '#f8fafc'}; vertical-align: top;">
      <td style="padding: 6px 8px; text-align: center; color: #64748b; font-weight: 600; white-space: nowrap;">${rowIdx + 1}</td>
      <td style="padding: 6px 8px; text-align: right; white-space: nowrap;">
        <div style="font-weight: 600; color: #0f172a;">${escapeHtml(sku.marketCountry || '—')}</div>
        ${
          !sku.isActiveOnOfficialSite
            ? '<div style="font-size: 9px; color: #b45309; margin-top: 2px;">خرده‌فروشی / آرشیو</div>'
            : ''
        }
      </td>
      <td dir="ltr" style="padding: 6px 8px; text-align: left; max-width: 210px;">
        <div style="font-weight: 700; color: #0f172a;">${escapeHtml(sku.productName)}</div>
        ${
          sku.originText
            ? `<div style="font-size: 9px; color: #64748b; margin-top: 2px;">Origin: ${escapeHtml(sku.originText)}</div>`
            : ''
        }
      </td>
      <td style="padding: 6px 8px; text-align: right; max-width: 140px;">
        <div style="color: #0f172a;">${escapeHtml(sku.category || '—')}</div>
        ${
          sku.productFormat
            ? `<div style="font-size: 9px; color: #64748b; margin-top: 2px;">${escapeHtml(sku.productFormat)}</div>`
            : ''
        }
      </td>
      <td dir="ltr" style="padding: 6px 8px; text-align: right; white-space: nowrap;">
        <div style="font-weight: 600; color: #0f172a;">${escapeHtml(weightMain)}</div>
        ${weightSub ? `<div style="font-size: 9px; color: #64748b;">${escapeHtml(weightSub)}</div>` : ''}
      </td>
      <td dir="ltr" style="padding: 6px 8px; text-align: left; max-width: 220px;">
        <div style="color: #0f172a;">${escapeHtml(speciesLine || '—')}</div>
        ${
          sku.ingredientsText
            ? `<div style="font-size: 9px; color: #475569; margin-top: 2px; line-height: 1.35;">${escapeHtml(
                sku.ingredientsText.slice(0, 170) + (sku.ingredientsText.length > 170 ? '…' : '')
              )}</div>`
            : ''
        }
      </td>
      <td dir="ltr" style="padding: 6px 8px; text-align: left; max-width: 210px;">
        <div style="color: #475569;">${escapeHtml(sku.explicitSkuPackaging || 'Not stated on SKU page')}</div>
        ${
          sku.auditNotes
            ? `<div style="font-size: 9px; color: #b45309; margin-top: 2px;">${escapeHtml(
                sku.auditNotes.slice(0, 120) + (sku.auditNotes.length > 120 ? '…' : '')
              )}</div>`
            : ''
        }
      </td>
      <td style="padding: 6px 8px; text-align: right; white-space: nowrap; font-weight: 600; color: ${statusColor};">
        ${escapeHtml(statusLabelFa(sku.verificationStatus))}
      </td>
    </tr>
  `;
}

function buildB2bRowHtml(b: B2bProductSpecRecord, rowIdx: number): string {
  const certs = b.certifications.length > 0 ? `Certs: ${b.certifications.join(', ')}` : '';
  const pkg = b.packagingFormats.join(', ') || '—';
  const origins = b.origins.join(', ');
  const shelfParts = [
    b.shelfLifeFreshDays ? `Fresh: ${b.shelfLifeFreshDays}d` : null,
    b.shelfLifeMapDays ? `MAP: ${b.shelfLifeMapDays}d` : null,
    b.shelfLifeFrozenMonths ? `Frozen: ${b.shelfLifeFrozenMonths}m` : null,
  ].filter(Boolean);

  return `
    <tr style="border-bottom: 1px solid #e2e8f0; background: ${rowIdx % 2 === 0 ? '#ffffff' : '#f8fafc'}; vertical-align: top;">
      <td style="padding: 7px 8px; text-align: center; color: #64748b; font-weight: 600; white-space: nowrap;">${rowIdx + 1}</td>
      <td style="padding: 7px 8px; text-align: right; white-space: nowrap; color: #475569; font-weight: 600;">
        ${escapeHtml(b.businessSegment || '—')}
      </td>
      <td dir="ltr" style="padding: 7px 8px; text-align: left; font-weight: 700; color: #0f172a; max-width: 220px;">
        ${escapeHtml(b.specName)}
        ${
          b.sizeGradeRange
            ? `<div style="font-size: 9px; font-weight: 400; color: #64748b; margin-top: 2px;">Size: ${escapeHtml(b.sizeGradeRange)}</div>`
            : ''
        }
      </td>
      <td dir="ltr" style="padding: 7px 8px; text-align: left; color: #334155; max-width: 290px; line-height: 1.4;">
        ${escapeHtml(b.trimAndCutSpecs || '—')}
      </td>
      <td dir="ltr" style="padding: 7px 8px; text-align: left; max-width: 170px;">
        <div style="color: #0f172a;">${escapeHtml(b.conditionFreshFrozen || '—')}</div>
        ${origins ? `<div style="font-size: 9px; color: #64748b; margin-top: 2px;">${escapeHtml(origins)}</div>` : ''}
        ${shelfParts.length > 0 ? `<div style="font-size: 9px; color: #0d7a7e; margin-top: 2px;">${escapeHtml(shelfParts.join(' · '))}</div>` : ''}
      </td>
      <td dir="ltr" style="padding: 7px 8px; text-align: left; max-width: 220px;">
        <div style="color: #334155;">${escapeHtml(pkg)}</div>
        ${certs ? `<div style="font-size: 9px; font-weight: 600; color: #15803d; margin-top: 2px;">${escapeHtml(certs)}</div>` : ''}
      </td>
    </tr>
  `;
}

async function generateTablePdf(params: {
  competitorName: string;
  title: string;
  subtitle: string;
  theadHtml: string;
  rowHtmlList: string[];
  filename: string;
}): Promise<void> {
  const { competitorName, title, subtitle, theadHtml, rowHtmlList, filename } = params;
  if (rowHtmlList.length === 0) return;

  await document.fonts.ready;

  const PAGE_WIDTH = 1122;
  const PAGE_HEIGHT = 793;
  const MAX_TABLE_BODY_HEIGHT = 595;

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-14000px';
  host.style.top = '0';
  host.style.width = `${PAGE_WIDTH}px`;
  host.style.background = '#ffffff';
  host.style.color = '#0f172a';
  host.style.direction = 'rtl';
  host.style.fontFamily = "'Vazirmatn', Tahoma, 'Segoe UI', sans-serif";
  host.style.zIndex = '-1';
  document.body.appendChild(host);

  try {
    // 1. Measure rows cleanly to pack pages without slicing any row
    const measureWrap = document.createElement('div');
    measureWrap.style.width = `${PAGE_WIDTH - 56}px`;
    measureWrap.innerHTML = `
      <table style="width: 100%; border-collapse: collapse; font-size: 10.5px; line-height: 1.45;">
        <thead>${theadHtml}</thead>
        <tbody>${rowHtmlList.join('')}</tbody>
      </table>
    `;
    host.appendChild(measureWrap);

    const headerHeight =
      measureWrap.querySelector('thead')?.getBoundingClientRect().height || 36;
    const trNodes = Array.from(measureWrap.querySelectorAll('tbody tr'));
    const pagesRows: string[][] = [];
    let currentRows: string[] = [];
    let currentHeight = headerHeight;

    trNodes.forEach((tr, idx) => {
      const rowH = tr.getBoundingClientRect().height || 44;
      if (currentRows.length > 0 && currentHeight + rowH > MAX_TABLE_BODY_HEIGHT) {
        pagesRows.push(currentRows);
        currentRows = [rowHtmlList[idx]];
        currentHeight = headerHeight + rowH;
      } else {
        currentRows.push(rowHtmlList[idx]);
        currentHeight += rowH;
      }
    });
    if (currentRows.length > 0) {
      pagesRows.push(currentRows);
    }

    host.innerHTML = '';

    const todayLabel = new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date());

    const totalPages = pagesRows.length;
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
      const pageEl = document.createElement('div');
      pageEl.style.width = `${PAGE_WIDTH}px`;
      pageEl.style.height = `${PAGE_HEIGHT}px`;
      pageEl.style.padding = '24px 28px';
      pageEl.style.boxSizing = 'border-box';
      pageEl.style.background = '#ffffff';
      pageEl.style.color = '#0f172a';
      pageEl.style.display = 'flex';
      pageEl.style.flexDirection = 'column';
      pageEl.style.justifyContent = 'space-between';
      pageEl.style.direction = 'rtl';
      pageEl.style.fontFamily = "'Vazirmatn', Tahoma, 'Segoe UI', sans-serif";

      pageEl.innerHTML = `
        <div>
          <div style="display: flex; align-items: flex-start; justify-content: space-between; border-bottom: 2px solid #0d7a7e; padding-bottom: 10px; margin-bottom: 14px;">
            <div>
              <div style="font-size: 11px; font-weight: 700; color: #0d7a7e; margin-bottom: 2px;">
                ${escapeHtml(competitorName)} · کاتالوگ تفکیکی برند
              </div>
              <div style="font-size: 16px; font-weight: 800; color: #0f172a;">
                ${escapeHtml(title)}
              </div>
              <div style="font-size: 10.5px; color: #64748b; margin-top: 2px;">
                ${escapeHtml(subtitle)}
              </div>
            </div>
            <div style="text-align: left; font-size: 10px; color: #64748b;">
              <div>تاریخ صدور: ${escapeHtml(todayLabel)}</div>
              <div style="margin-top: 3px; font-weight: 700; color: #0f172a;">
                صفحه ${pageIndex + 1} از ${totalPages}
              </div>
            </div>
          </div>

          <div style="border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden;">
            <table style="width: 100%; border-collapse: collapse; font-size: 10.5px; line-height: 1.45;">
              <thead>${theadHtml}</thead>
              <tbody>${pagesRows[pageIndex].join('')}</tbody>
            </table>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 8px; font-size: 9.5px; color: #64748b;">
          <span>${escapeHtml(competitorName)} — سند کاتالوگ تفکیکی محصولات</span>
          <span>مستند استخراج‌شده از پورتال‌های رسمی و پایش خرده‌فروشی</span>
        </div>
      `;

      host.appendChild(pageEl);
      const pngDataUrl = await domToPng(pageEl, {
        scale: 2,
        backgroundColor: '#ffffff',
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
      });
      host.removeChild(pageEl);

      if (pageIndex > 0) {
        pdf.addPage('a4', 'landscape');
      }
      pdf.addImage(pngDataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
    }

    pdf.save(filename);
  } finally {
    document.body.removeChild(host);
  }
}

interface CatalogPdfDocumentsProps {
  intelligence?: ExtendedCompetitorIntelligence;
  competitorName: string;
}

export const CatalogPdfDocuments: React.FC<CatalogPdfDocumentsProps> = ({
  intelligence,
  competitorName,
}) => {
  const [generatingKind, setGeneratingKind] = useState<'sku' | 'b2b' | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<'sku' | 'b2b' | null>(null);
  const [selectedMarket, setSelectedMarket] = useState<string>('all');

  const consumerSkus = intelligence?.consumerSkus || [];
  const b2bSpecs = intelligence?.b2bSpecs || [];

  const markets = useMemo(() => {
    const set = new Set<string>();
    consumerSkus.forEach((s) => {
      if (s.marketCountry) set.add(s.marketCountry);
    });
    return ['all', ...Array.from(set)];
  }, [consumerSkus]);

  const visibleSkus = useMemo(() => {
    if (selectedMarket === 'all') return consumerSkus;
    return consumerSkus.filter((s) => s.marketCountry === selectedMarket);
  }, [consumerSkus, selectedMarket]);

  if (consumerSkus.length === 0 && b2bSpecs.length === 0) {
    return null;
  }

  const marketNamesSummary = markets
    .filter((m) => m !== 'all')
    .join('، ');

  const handleDownloadPdf = async (kind: 'sku' | 'b2b') => {
    if (generatingKind) return;
    setPdfError(null);
    setGeneratingKind(kind);

    try {
      const slug = buildFileSlug(competitorName);

      if (kind === 'sku') {
        const theadHtml = `
          <tr style="background: #f1f5f9; color: #334155; border-bottom: 1px solid #cbd5e1;">
            <th style="padding: 7px 8px; text-align: center; font-weight: 700;">#</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">بازار</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">نام SKU</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">دسته / فرمت</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">وزن رسمی</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">مواد تشکیل‌دهنده و گونه</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">شواهد بسته‌بندی سطح SKU</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">وضعیت</th>
          </tr>
        `;
        await generateTablePdf({
          competitorName,
          title: `پورتفولیوی محصولات خرده‌فروشی در سطح SKU (${consumerSkus.length} محصول)`,
          subtitle: marketNamesSummary
            ? `بازارهای تحت پوشش: ${marketNamesSummary}`
            : 'کاتالوگ تفکیکی محصولات خرده‌فروشی',
          theadHtml,
          rowHtmlList: consumerSkus.map((sku, idx) => buildSkuRowHtml(sku, idx)),
          filename: `${slug}-retail-sku-catalog.pdf`,
        });
      } else {
        const theadHtml = `
          <tr style="background: #f1f5f9; color: #334155; border-bottom: 1px solid #cbd5e1;">
            <th style="padding: 7px 8px; text-align: center; font-weight: 700;">#</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">بخش</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">عنوان گرید / محصول</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">مشخصات برش و فرم</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">وضعیت / منشأ</th>
            <th style="padding: 7px 8px; text-align: right; font-weight: 700;">بسته‌بندی / گواهی</th>
          </tr>
        `;
        await generateTablePdf({
          competitorName,
          title: `مشخصات عمده‌فروشی، HoReCa و صنعتی B2B (${b2bSpecs.length} گرید)`,
          subtitle: 'کاتالوگ تفکیکی محصولات B2B، برش‌ها، ماندگاری و استانداردهای بسته‌بندی صنعتی',
          theadHtml,
          rowHtmlList: b2bSpecs.map((b, idx) => buildB2bRowHtml(b, idx)),
          filename: `${slug}-b2b-specs-catalog.pdf`,
        });
      }
    } catch (err) {
      console.error('Failed to generate catalog PDF:', err);
      setPdfError('در تولید فایل PDF خطایی رخ داد. لطفاً دوباره تلاش کنید.');
    } finally {
      setGeneratingKind(null);
    }
  };

  return (
    <div className="border-t border-[var(--bd)] pt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-base font-bold text-[var(--tx)]">
          <FileText className="h-4 w-4 shrink-0 text-[var(--ac)]" />
          <span>اسناد کاتالوگ تفکیکی (PDF)</span>
        </div>
        <span className="text-[11px] text-[var(--mu)]">
          دریافت و مشاهده جداول تفکیکی خرده‌فروشی (SKU) و مشخصات B2B در قالب PDF
        </span>
      </div>

      {pdfError && (
        <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] text-red-500">
          {pdfError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {consumerSkus.length > 0 && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--bd)] bg-[var(--sf)] text-[var(--ac)]">
                <PackageCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--tx)]">
                    کاتالوگ تفکیکی محصولات خرده‌فروشی (SKU)
                  </span>
                  <span className="rounded bg-[var(--acs)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ac)]">
                    PDF
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--mu)]">
                  شامل {consumerSkus.length} محصول در سطح SKU
                  {marketNamesSummary ? ` (${marketNamesSummary})` : ''} همراه با وزن رسمی، مواد تشکیل‌دهنده، شواهد بسته‌بندی و وضعیت پایش.
                </p>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center justify-end gap-2 border-t border-[var(--bd)]/70 pt-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedMarket('all');
                  setPreviewKind('sku');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[11px] font-medium text-[var(--tx)] transition-colors hover:bg-[var(--acs)] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[var(--mu)]" />
                <span>پیش‌نمایش جدول</span>
              </button>
              <button
                type="button"
                disabled={generatingKind !== null}
                onClick={() => void handleDownloadPdf('sku')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] px-3 py-1.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {generatingKind === 'sku' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>در حال ساخت PDF…</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>دانلود PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {b2bSpecs.length > 0 && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--bd)] bg-[var(--sf)] text-[var(--ac)]">
                <Layers className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--tx)]">
                    مشخصات عمده‌فروشی، HoReCa و صنعتی (B2B)
                  </span>
                  <span className="rounded bg-[var(--acs)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ac)]">
                    PDF
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--mu)]">
                  شامل {b2bSpecs.length} گرید و مشخصات فنی B2B همراه با استانداردهای برش (Trim)، منشأ، فرمت بسته‌بندی عمده و گواهی‌ها.
                </p>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center justify-end gap-2 border-t border-[var(--bd)]/70 pt-3">
              <button
                type="button"
                onClick={() => setPreviewKind('b2b')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-1.5 text-[11px] font-medium text-[var(--tx)] transition-colors hover:bg-[var(--acs)] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-[var(--mu)]" />
                <span>پیش‌نمایش جدول</span>
              </button>
              <button
                type="button"
                disabled={generatingKind !== null}
                onClick={() => void handleDownloadPdf('b2b')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] px-3 py-1.5 text-[11px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {generatingKind === 'b2b' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>در حال ساخت PDF…</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>دانلود PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewKind && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          onClick={() => setPreviewKind(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bd)] px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--tx)]">
                  {previewKind === 'sku'
                    ? `پورتفولیوی محصولات خرده‌فروشی در سطح SKU — ${competitorName} (${visibleSkus.length})`
                    : `مشخصات عمده‌فروشی، HoReCa و صنعتی B2B — ${competitorName} (${b2bSpecs.length})`}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {previewKind === 'sku' && markets.length > 2 && (
                  <div className="flex flex-wrap gap-1">
                    {markets.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMarket(m)}
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                          selectedMarket === m
                            ? 'border-[var(--ac)] bg-[var(--ac)] text-white'
                            : 'border-[var(--bd)] bg-[var(--sf2)] text-[var(--tx)] hover:bg-[var(--acs)]'
                        }`}
                      >
                        {m === 'all' ? 'همه بازارها' : m}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  disabled={generatingKind !== null}
                  onClick={() => void handleDownloadPdf(previewKind)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {generatingKind === previewKind ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>در حال ساخت PDF…</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      <span>دانلود PDF</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewKind(null)}
                  className="rounded-lg p-1 text-[var(--mu)] hover:bg-[var(--sf2)] hover:text-[var(--tx)] cursor-pointer"
                  aria-label="بستن"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {previewKind === 'sku' ? (
                <div className="overflow-x-auto rounded-xl border border-[var(--bd)]">
                  <table className="w-full border-collapse text-[11px]">
                    <thead className="bg-[var(--sf2)] text-[var(--mu)]">
                      <tr>
                        <th className="px-3 py-2.5 text-right font-semibold">بازار</th>
                        <th className="px-3 py-2.5 text-right font-semibold">نام SKU</th>
                        <th className="px-3 py-2.5 text-right font-semibold">دسته / فرمت</th>
                        <th className="px-3 py-2.5 text-right font-semibold">وزن رسمی</th>
                        <th className="px-3 py-2.5 text-right font-semibold">مواد تشکیل‌دهنده و گونه</th>
                        <th className="px-3 py-2.5 text-right font-semibold">شواهد بسته‌بندی سطح SKU</th>
                        <th className="px-3 py-2.5 text-right font-semibold">وضعیت</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--bd)]">
                      {visibleSkus.map((sku) => {
                        const safeUrl = safeHttpUrl(sku.officialProductUrl);
                        return (
                          <tr key={sku.id} className="align-top hover:bg-[var(--sf2)]/50">
                            <td className="whitespace-nowrap px-3 py-2.5 font-medium text-[var(--tx)]">
                              <div>{sku.marketCountry}</div>
                              {!sku.isActiveOnOfficialSite && (
                                <div className="mt-0.5 text-[10px] text-[var(--wn)]">
                                  خرده‌فروشی / آرشیو
                                </div>
                              )}
                            </td>
                            <td dir="ltr" className="min-w-[200px] px-3 py-2.5 text-left">
                              {safeUrl ? (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-[var(--ac)] hover:underline"
                                >
                                  <span>{sku.productName}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ) : (
                                <span className="font-semibold text-[var(--tx)]">
                                  {sku.productName}
                                </span>
                              )}
                              {sku.originText && (
                                <div className="mt-0.5 text-[10px] text-[var(--mu)]">
                                  Origin: {sku.originText}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-[var(--tx)]">
                              <div>{sku.category || '—'}</div>
                              {sku.productFormat && (
                                <div className="mt-0.5 text-[10px] text-[var(--mu)]">
                                  {sku.productFormat}
                                </div>
                              )}
                            </td>
                            <td dir="ltr" className="font-mono-nums whitespace-nowrap px-3 py-2.5 text-right text-[var(--tx)]">
                              {sku.originalWeightValue
                                ? `${sku.originalWeightValue} ${sku.originalWeightUnit || ''}`
                                : 'Not found'}
                              {sku.weightGrams ? (
                                <div className="text-[10px] text-[var(--mu)]">
                                  ({sku.weightGrams} g)
                                </div>
                              ) : null}
                            </td>
                            <td dir="ltr" className="max-w-[260px] px-3 py-2.5 text-left text-[var(--mu)]">
                              <div className="text-[var(--tx)]">
                                {sku.speciesCommon}
                                {sku.speciesScientific ? ` (${sku.speciesScientific})` : ''}
                              </div>
                              {sku.ingredientsText && (
                                <div className="mt-0.5 line-clamp-3 text-[10px]">
                                  {sku.ingredientsText}
                                </div>
                              )}
                            </td>
                            <td dir="ltr" className="max-w-[240px] px-3 py-2.5 text-left text-[var(--mu)]">
                              {sku.explicitSkuPackaging || 'Not stated on SKU page'}
                              {sku.auditNotes && (
                                <div className="mt-1 text-[10px] text-[var(--wn)]">
                                  {sku.auditNotes}
                                </div>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5">
                              <StatusPill status={sku.verificationStatus} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[var(--bd)]">
                  <table className="w-full border-collapse text-[11px]">
                    <thead className="bg-[var(--sf2)] text-[var(--mu)]">
                      <tr>
                        <th className="px-3 py-2 text-right font-semibold">بخش</th>
                        <th className="px-3 py-2 text-right font-semibold">عنوان گرید / محصول</th>
                        <th className="px-3 py-2 text-right font-semibold">مشخصات برش و فرم</th>
                        <th className="px-3 py-2 text-right font-semibold">وضعیت / منشأ</th>
                        <th className="px-3 py-2 text-right font-semibold">بسته‌بندی / گواهی</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--bd)]">
                      {b2bSpecs.map((b) => {
                        const safeUrl = safeHttpUrl(b.sourceUrl);
                        return (
                          <tr key={b.id} className="align-top hover:bg-[var(--sf2)]/50">
                            <td className="whitespace-nowrap px-3 py-2 text-[var(--mu)]">
                              {b.businessSegment}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-left font-semibold text-[var(--tx)]">
                              {safeUrl ? (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[var(--ac)] hover:underline"
                                >
                                  <span>{b.specName}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ) : (
                                b.specName
                              )}
                            </td>
                            <td dir="ltr" className="max-w-[300px] px-3 py-2 text-left text-[var(--mu)]">
                              {b.trimAndCutSpecs || '—'}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-left text-[var(--tx)]">
                              <div>{b.conditionFreshFrozen || '—'}</div>
                              <div className="text-[10px] text-[var(--mu)]">
                                {b.origins.join(', ')}
                              </div>
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-left text-[var(--mu)]">
                              <div>{b.packagingFormats.join(', ') || '—'}</div>
                              {b.certifications.length > 0 && (
                                <div className="mt-0.5 text-[10px] font-semibold text-[var(--ok)]">
                                  Certs: {b.certifications.join(', ')}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
