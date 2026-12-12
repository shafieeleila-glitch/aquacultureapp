import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock,
  Download,
  ExternalLink,
  HelpCircle,
  Info,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  GROUP_ORDER,
  PriceRow,
  getBrandColors,
  groupBrand,
  groupRegion,
  groupType,
  inferMarket,
  median,
} from '../data/barramundiData';

interface PriceMonitorViewProps {
  prices: PriceRow[];
  onAddPrice: (row: Omit<PriceRow, 'id' | 'market'>) => void;
  onResetCustomPrices?: () => void;
  hasCustomPrices: boolean;
}

type FilterKey = 'brand' | 'type' | 'country' | 'market' | 'store' | 'status';
type SortKey = 'brand' | 'type' | 'country' | 'store' | 'g' | 'usd' | 'status';

const FILTER_DEFS: [FilterKey, string][] = [
  ['brand', 'برند'],
  ['type', 'نوع محصول'],
  ['country', 'کشور تولید'],
  ['market', 'بازار فروش'],
  ['store', 'فروشگاه'],
  ['status', 'وضعیت'],
];

const GROUP_MAP: Record<FilterKey, (val: string) => string> = {
  brand: groupBrand,
  type: groupType,
  country: groupRegion,
  market: groupRegion,
  store: (s) => groupRegion(inferMarket(s)),
  status: () => 'x',
};

function renderStatusLabel(status: string) {
  switch (status) {
    case 'تأییدشده':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ok)]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    case 'تکمیل':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ac)]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    case 'مرجع':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--rf)]">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    case 'قدیمی':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--mu)]">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--wn)]">
          <HelpCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
  }
}

export const PriceMonitorView: React.FC<PriceMonitorViewProps> = ({
  prices,
  onAddPrice,
  onResetCustomPrices,
  hasCustomPrices,
}) => {
  const [filters, setFilters] = useState<Record<FilterKey, Set<string>>>({
    brand: new Set(),
    type: new Set(),
    country: new Set(),
    market: new Set(),
    store: new Set(),
    status: new Set(),
  });
  const [search, setSearch] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('usd');
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    [...new Set(prices.map((r) => groupRegion(r.market)))].forEach((g) => {
      initial.add(`store|${g}`);
    });
    return initial;
  });

  const [openSections, setOpenSections] = useState<Record<FilterKey, boolean>>({
    brand: true,
    type: true,
    country: true,
    market: true,
    store: true,
    status: true,
  });

  const [tooltip, setTooltip] = useState<{
    row: PriceRow;
    x: number;
    y: number;
  } | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newRow, setNewRow] = useState({
    brand: '',
    type: 'فیله تازه',
    country: 'عربستان',
    store: '',
    product: '',
    g: '400',
    usd: '',
    status: 'تأییدنشده',
    link: '',
  });

  const rowRefs = useRef<Record<number, HTMLTableRowElement | null>>({});

  const brandColors = useMemo(() => getBrandColors(prices), [prices]);

  const minVal = priceMin.trim() ? Number(priceMin) : 0;
  const maxVal = priceMax.trim() ? Number(priceMax) : 1e9;
  const query = search.toLowerCase().trim();

  const matchesRow = (row: PriceRow, skipKey?: FilterKey) => {
    const allFilterMatch = (Object.keys(filters) as FilterKey[]).every(
      (k) => k === skipKey || filters[k].size === 0 || filters[k].has(row[k])
    );
    if (!allFilterMatch) return false;
    if (
      query &&
      !`${row.brand} ${row.store} ${row.product} ${row.type} ${row.country}`
        .toLowerCase()
        .includes(query)
    ) {
      return false;
    }
    return row.usd >= minVal && row.usd <= maxVal;
  };

  const filteredRows = useMemo(() => {
    const list = prices.filter((r) => matchesRow(r));
    return [...list].sort((a, b) => {
      const av = a[sortKey] ?? -1;
      const bv = b[sortKey] ?? -1;
      if (av > bv) return sortDir;
      if (av < bv) return -sortDir;
      return 0;
    });
  }, [prices, filters, query, minVal, maxVal, sortKey, sortDir]);

  const kpis = useMemo(() => {
    const u = filteredRows.map((r) => r.usd);
    if (!u.length) {
      return [
        { label: 'تعداد ردیف', sub: 'ردیف فیلترشده', value: '0', accent: false },
        { label: 'کمترین قیمت', sub: 'USD / kg', value: '—', accent: false },
        { label: 'میانه بازار', sub: 'نرخ مرجع', value: '—', accent: true },
        { label: 'میانگین', sub: 'USD / kg', value: '—', accent: false },
        { label: 'بیشترین قیمت', sub: 'USD / kg', value: '—', accent: false },
      ];
    }
    const avg = u.reduce((acc, v) => acc + v, 0) / u.length;
    return [
      {
        label: 'تعداد ردیف',
        sub: `از ${prices.length} رکورد کل`,
        value: String(u.length),
        accent: false,
      },
      {
        label: 'کمترین قیمت',
        sub: 'کف بازار ($/kg)',
        value: `$${Math.min(...u).toFixed(2)}`,
        accent: false,
      },
      {
        label: 'میانه بازار',
        sub: 'شاخص مرکزی ($/kg)',
        value: `$${median(u).toFixed(2)}`,
        accent: true,
      },
      {
        label: 'میانگین',
        sub: 'نرخ میانگین ($/kg)',
        value: `$${avg.toFixed(2)}`,
        accent: false,
      },
      {
        label: 'بیشترین قیمت',
        sub: 'سقف بازار ($/kg)',
        value: `$${Math.max(...u).toFixed(2)}`,
        accent: false,
      },
    ];
  }, [filteredRows, prices.length]);

  const maxChartUsd = useMemo(() => {
    const maxInData = Math.max(10, ...prices.map((r) => r.usd));
    return Math.ceil(maxInData / 10) * 10;
  }, [prices]);

  const chartTicks = useMemo(() => {
    const step = maxChartUsd > 40 ? 10 : 5;
    const ticks: number[] = [];
    for (let t = 0; t <= maxChartUsd; t += step) ticks.push(t);
    return ticks;
  }, [maxChartUsd]);

  const brandGroups = useMemo(() => {
    const map: Record<string, PriceRow[]> = {};
    filteredRows.forEach((r) => {
      (map[r.brand] ??= []).push(r);
    });
    return Object.keys(map)
      .sort(
        (a, b) =>
          median(map[a].map((r) => r.usd)) - median(map[b].map((r) => r.usd))
      )
      .map((brand) => {
        const rows = map[brand];
        const vals = rows.map((r) => r.usd);
        return {
          brand,
          rows,
          med: median(vals),
          min: Math.min(...vals),
          max: Math.max(...vals),
        };
      });
  }, [filteredRows]);

  const activeFilterItems = useMemo(() => {
    return FILTER_DEFS.flatMap(([key]) =>
      [...filters[key]].map((value) => ({ key, value }))
    );
  }, [filters]);

  const toggleFilterValue = (key: FilterKey, value: string) => {
    setFilters((prev) => {
      const nextSet = new Set(prev[key]);
      if (nextSet.has(value)) nextSet.delete(value);
      else nextSet.add(value);
      return { ...prev, [key]: nextSet };
    });
  };

  const clearFilterKey = (key: FilterKey) => {
    setFilters((prev) => ({ ...prev, [key]: new Set() }));
  };

  const toggleGroupAll = (key: FilterKey, values: string[]) => {
    setFilters((prev) => {
      const nextSet = new Set(prev[key]);
      const allSelected = values.every((v) => nextSet.has(v));
      values.forEach((v) => (allSelected ? nextSet.delete(v) : nextSet.add(v)));
      return { ...prev, [key]: nextSet };
    });
  };

  const toggleCollapseGroup = (groupKey: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupKey)) next.delete(groupKey);
      else next.add(groupKey);
      return next;
    });
  };

  const resetAllFilters = () => {
    setFilters({
      brand: new Set(),
      type: new Set(),
      country: new Set(),
      market: new Set(),
      store: new Set(),
      status: new Set(),
    });
    setSearch('');
    setPriceMin('');
    setPriceMax('');
    setHighlightedId(null);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(1);
    }
  };

  const handleDotClick = (id: number) => {
    setHighlightedId(id);
    const rowEl = rowRefs.current[id];
    if (rowEl) {
      rowEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'برند',
      'نوع محصول',
      'کشور تولید',
      'بازار فروش',
      'فروشگاه',
      'محصول',
      'وزن (g)',
      'قیمت ($/kg)',
      'وضعیت',
      'لینک',
    ];
    const escapeCsv = (val: string | number | null | undefined) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const lines = [
      headers.map(escapeCsv).join(','),
      ...filteredRows.map((r) =>
        [
          r.id,
          r.brand,
          r.type,
          r.country,
          r.market,
          r.store,
          r.product,
          r.g ?? '',
          r.usd.toFixed(2),
          r.status,
          r.link ?? '',
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barramundi-prices-${filteredRows.length}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitNewPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const usdNum = Number(newRow.usd);
    if (!newRow.brand.trim() || !newRow.store.trim() || !newRow.product.trim() || !usdNum || usdNum <= 0) {
      return;
    }
    onAddPrice({
      brand: newRow.brand.trim(),
      type: newRow.type.trim() || 'نامشخص',
      country: newRow.country.trim() || 'نامشخص',
      store: newRow.store.trim(),
      product: newRow.product.trim(),
      g: newRow.g.trim() ? Number(newRow.g) : null,
      cur: 'USD',
      usd: Number(usdNum.toFixed(2)),
      status: newRow.status,
      link: newRow.link.trim() || undefined,
    });
    setNewRow({
      brand: '',
      type: 'فیله تازه',
      country: 'عربستان',
      store: '',
      product: '',
      g: '400',
      usd: '',
      status: 'تأییدنشده',
      link: '',
    });
    setIsAddOpen(false);
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />;
    }
    return sortDir === 1 ? (
      <ArrowUp className="h-3.5 w-3.5 text-[var(--ac)]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[var(--ac)]" />
    );
  };

  const hasAnyFilter =
    activeFilterItems.length > 0 || Boolean(query) || Boolean(priceMin) || Boolean(priceMax);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6">
      {/* Workspace Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--tx)] md:text-2xl">
            داشبورد قیمت باراماندی
          </h1>
          <p className="mt-1 text-xs text-[var(--mu)]">
            قیمت هر کیلو به دلار · داده‌های شیت «قیمت»
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="font-mono-nums text-xs text-[var(--mu)]">
            تاریخ به‌روزرسانی: دسامبر ۲۰۲۶
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[var(--ac)] px-4 py-2 text-xs font-semibold text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ac)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ثبت قیمت جدید</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRows.length === 0}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3.5 py-2 text-xs font-medium text-[var(--tx)] transition-colors duration-150 hover:bg-[var(--sf2)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ac)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[var(--mu)]" />
              <span>خروجی CSV</span>
            </button>

            {hasCustomPrices && onResetCustomPrices && (
              <button
                type="button"
                onClick={onResetCustomPrices}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-xs font-medium text-[var(--mu)] transition-colors duration-150 hover:text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ac)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>بازگردانی پایه</span>
              </button>
            )}

            {hasAnyFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3.5 py-2 text-xs font-medium text-[var(--tx)] transition-colors duration-150 hover:bg-[var(--acs)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ac)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5 text-[var(--ac)]" />
                <span>پاک‌کردن فیلترها</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[272px_1fr]">
        {/* Sidebar Filters */}
        <aside className="self-start rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-4 lg:sticky lg:top-[68px] lg:max-h-[calc(100vh-84px)] lg:overflow-y-auto">
          <div className="border-b border-[var(--bd)] pb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--mu)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو در برند، فروشگاه، محصول…"
                aria-label="جستجو در قیمت‌ها"
                className="w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] py-2 pr-8 pl-2.5 text-xs text-[var(--tx)] placeholder:text-[var(--mu)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
              />
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <label className="block text-[11px] text-[var(--mu)]">
                از دلار ($/kg)
                <input
                  type="number"
                  min="0"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  placeholder="0"
                  dir="ltr"
                  className="font-mono-nums mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-1.5 text-left text-xs text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                />
              </label>
              <label className="block text-[11px] text-[var(--mu)]">
                تا دلار ($/kg)
                <input
                  type="number"
                  min="0"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  placeholder="∞"
                  dir="ltr"
                  className="font-mono-nums mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-1.5 text-left text-xs text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                />
              </label>
            </div>
          </div>

          <div className="divide-y divide-[var(--bd)]">
            {FILTER_DEFS.map(([key, title]) => {
              const allValues = [...new Set(prices.map((r) => r[key]))];
              const groups: Record<string, string[]> = {};
              allValues.forEach((v) => {
                const gName = GROUP_MAP[key](v);
                (groups[gName] ??= []).push(v);
              });
              const groupNames = Object.keys(groups).sort(
                (a, b) => GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b)
              );
              const selectedCount = filters[key].size;
              const isSectionOpen = openSections[key];

              return (
                <div key={key} className="py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSections((prev) => ({
                          ...prev,
                          [key]: !prev[key],
                        }))
                      }
                      className="flex flex-1 items-center justify-between py-1 text-right text-xs font-bold text-[var(--tx)] hover:text-[var(--ac)] focus-visible:outline-2 focus-visible:outline-[var(--am)] cursor-pointer"
                    >
                      <span>{title}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[var(--mu)] transition-transform ${
                          isSectionOpen ? '' : 'rotate-90'
                        }`}
                      />
                    </button>
                    {selectedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => clearFilterKey(key)}
                        className="rounded border border-[var(--bd)] px-2 py-0.5 text-[11px] font-medium text-[var(--ac)] hover:bg-[var(--acs)] cursor-pointer"
                      >
                        {selectedCount} انتخاب ×
                      </button>
                    )}
                  </div>

                  {isSectionOpen && (
                    <div className="mt-1.5 space-y-1">
                      {groupNames.map((gName) => {
                        const vals = [...groups[gName]].sort();
                        const collapseKey = `${key}|${gName}`;
                        const isGroupExpanded = !collapsedGroups.has(collapseKey);
                        const hasMultipleGroups = groupNames.length > 1;
                        const matchingInGroup = prices.filter(
                          (r) => vals.includes(r[key]) && matchesRow(r, key)
                        ).length;
                        const allInGroupSelected = vals.every((v) =>
                          filters[key].has(v)
                        );

                        return (
                          <div key={collapseKey}>
                            {hasMultipleGroups && (
                              <div className="mt-1.5 flex items-center gap-1.5 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => toggleCollapseGroup(collapseKey)}
                                  className="flex flex-1 items-center gap-1 text-right text-[11px] font-semibold text-[var(--mu)] hover:text-[var(--tx)] cursor-pointer"
                                >
                                  {isGroupExpanded ? (
                                    <ChevronDown className="h-3 w-3 shrink-0" />
                                  ) : (
                                    <ChevronLeft className="h-3 w-3 shrink-0" />
                                  )}
                                  <span className="truncate">{gName}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleGroupAll(key, vals)}
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                                    allInGroupSelected
                                      ? 'bg-[var(--ac)] text-white'
                                      : 'border border-[var(--bd)] text-[var(--ac)] hover:bg-[var(--acs)]'
                                  }`}
                                >
                                  {allInGroupSelected ? 'لغو' : 'همه'}
                                </button>
                                <span className="font-mono-nums text-[10px] text-[var(--mu)]">
                                  {matchingInGroup}
                                </span>
                              </div>
                            )}

                            {(isGroupExpanded || !hasMultipleGroups) && (
                              <div className="mt-0.5 space-y-0.5">
                                {vals.map((v) => {
                                  const count = prices.filter(
                                    (r) => r[key] === v && matchesRow(r, key)
                                  ).length;
                                  const checked = filters[key].has(v);
                                  const isDimmed = count === 0 && !checked;

                                  return (
                                    <label
                                      key={v}
                                      className={`flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs transition-colors hover:bg-[var(--sf2)] ${
                                        isDimmed ? 'opacity-40' : ''
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleFilterValue(key, v)}
                                        className="h-3.5 w-3.5 shrink-0 accent-[var(--ac)]"
                                      />
                                      {key === 'brand' && (
                                        <span
                                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                                          style={{ backgroundColor: brandColors[v] }}
                                        />
                                      )}
                                      <span className="min-w-0 flex-1 truncate text-[var(--tx)]">
                                        {v}
                                      </span>
                                      <span className="font-mono-nums text-[11px] text-[var(--mu)]">
                                        {count}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 space-y-5">
          {/* Unified Segmented KPI Strip */}
          <section
            aria-label="شاخص‌های کلیدی قیمت"
            className="grid grid-cols-2 divide-y divide-[var(--bd)] overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)] sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0 lg:divide-x-reverse"
          >
            {kpis.map((item) => (
              <div
                key={item.label}
                className={`px-4 py-3.5 ${item.accent ? 'bg-[var(--acs)]/40' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--mu)]">
                  <span>{item.label}</span>
                </div>
                <div
                  dir="ltr"
                  className={`font-mono-nums mt-1.5 text-right text-xl font-bold tracking-tight md:text-2xl ${
                    item.accent ? 'text-[var(--ac)]' : 'text-[var(--tx)]'
                  }`}
                >
                  {item.value}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--mu)]">
                  {item.sub}
                </div>
              </div>
            ))}
          </section>

          {/* Range & Dot Plot Panel */}
          <section className="rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-4 md:p-5">
            {/* Active Filters Strip */}
            {activeFilterItems.length > 0 && (
              <div className="mb-3.5 flex flex-wrap items-center gap-1.5 border-b border-[var(--bd)] pb-3.5">
                <span className="ml-1 text-[11px] font-medium text-[var(--mu)]">
                  فیلترهای فعال:
                </span>
                {activeFilterItems.map(({ key, value }) => (
                  <button
                    key={`${key}:${value}`}
                    type="button"
                    onClick={() => toggleFilterValue(key, value)}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--bd)] bg-[var(--sf2)] px-2.5 py-1 text-xs font-medium text-[var(--tx)] transition-colors hover:border-[var(--ac)] hover:bg-[var(--acs)] cursor-pointer"
                  >
                    <span>{value}</span>
                    <X className="h-3 w-3 text-[var(--ac)]" />
                  </button>
                ))}
              </div>
            )}

            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[var(--tx)]">
                  پراکندگی قیمت به تفکیک برند
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--mu)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--ac)]" />
                  <span>آگهی</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3.5 bg-[var(--bd)]" />
                  <span>دامنه برند</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-0.5 bg-[var(--tx)]" />
                  <span>میانه</span>
                </span>
              </div>
            </div>

            {brandGroups.length > 0 ? (
              <div className="space-y-0.5">
                {brandGroups.map(({ brand, rows, med, min, max }) => (
                  <div
                    key={brand}
                    className="grid grid-cols-[115px_1fr_80px] items-center gap-2 rounded-md border-b border-dashed border-[var(--bd)] px-1.5 py-1.5 text-xs transition-colors hover:bg-[var(--sf2)]/70 sm:grid-cols-[175px_1fr_98px] sm:gap-3"
                  >
                    <div
                      className="flex items-center gap-2 overflow-hidden"
                      title={brand}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: brandColors[brand] }}
                      />
                      <span className="truncate font-medium text-[var(--tx)]">
                        {brand}
                      </span>
                    </div>

                    <div className="relative h-7" dir="ltr">
                      {chartTicks.map((t) => (
                        <div
                          key={t}
                          className="absolute top-0 bottom-0 w-px bg-[var(--bd)] opacity-50"
                          style={{ left: `${(t / maxChartUsd) * 100}%` }}
                        />
                      ))}

                      {/* Brand Min-Max Range Whisker */}
                      {rows.length > 1 && (
                        <div
                          className="absolute top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[var(--mu)]/35"
                          style={{
                            left: `${Math.min(100, (min / maxChartUsd) * 100)}%`,
                            width: `${Math.max(0, ((max - min) / maxChartUsd) * 100)}%`,
                          }}
                        />
                      )}

                      {/* Median Vertical Marker */}
                      <div
                        className="absolute top-1 bottom-1 w-0.5 -translate-x-1/2 bg-[var(--tx)] opacity-70"
                        style={{ left: `${(med / maxChartUsd) * 100}%` }}
                        title={`میانه: $${med.toFixed(2)}`}
                      />

                      {rows.map((r) => {
                        const isHl = highlightedId === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleDotClick(r.id)}
                            onMouseEnter={(e) =>
                              setTooltip({
                                row: r,
                                x: e.clientX,
                                y: e.clientY,
                              })
                            }
                            onMouseMove={(e) =>
                              setTooltip({
                                row: r,
                                x: e.clientX,
                                y: e.clientY,
                              })
                            }
                            onMouseLeave={() => setTooltip(null)}
                            aria-label={`${r.store} $${r.usd}`}
                            className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--sf)] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[var(--ac)] cursor-pointer ${
                              isHl
                                ? 'z-10 scale-150 ring-2 ring-[var(--am)]'
                                : 'hover:z-10 hover:scale-150'
                            }`}
                            style={{
                              left: `${Math.min(100, (r.usd / maxChartUsd) * 100)}%`,
                              backgroundColor: brandColors[brand],
                            }}
                          />
                        );
                      })}
                    </div>

                    <div
                      dir="ltr"
                      className="font-mono-nums text-right text-[11px] text-[var(--mu)]"
                    >
                      <span className="text-[var(--mu)]">{rows.length} · </span>
                      <span className="font-semibold text-[var(--tx)]">
                        ${med.toFixed(1)}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Axis Row */}
                <div className="grid grid-cols-[115px_1fr_80px] items-center gap-2 px-1.5 pt-2 sm:grid-cols-[175px_1fr_98px] sm:gap-3">
                  <div />
                  <div className="relative h-5" dir="ltr">
                    {chartTicks.map((t) => (
                      <span
                        key={t}
                        className="font-mono-nums absolute -translate-x-1/2 text-[11px] text-[var(--mu)]"
                        style={{ left: `${(t / maxChartUsd) * 100}%` }}
                      >
                        ${t}
                      </span>
                    ))}
                  </div>
                  <div />
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[var(--bd)] py-10 text-center text-xs text-[var(--mu)]">
                هیچ ردیفی با این ترکیب فیلتر پیدا نشد. یکی از فیلترهای فعال را بردارید.
              </div>
            )}
          </section>

          {/* Details Table Panel */}
          <section className="overflow-hidden rounded-xl border border-[var(--bd)] bg-[var(--sf)]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--bd)] px-4 py-3.5 md:px-5">
              <h2 className="text-sm font-bold text-[var(--tx)]">جزئیات ردیف‌ها</h2>
              <span className="font-mono-nums text-xs text-[var(--mu)]">
                {filteredRows.length} از {prices.length} ردیف
              </span>
            </div>

            <div className="max-h-[560px] overflow-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--sf2)] text-[var(--mu)]">
                    {(
                      [
                        ['brand', 'برند'],
                        ['type', 'نوع محصول'],
                        ['country', 'کشور'],
                        ['store', 'فروشگاه'],
                      ] as [SortKey, string][]
                    ).map(([key, label]) => (
                      <th
                        key={key}
                        onClick={() => handleSort(key)}
                        className="sticky top-0 z-10 cursor-pointer whitespace-nowrap border-b border-[var(--bd)] bg-[var(--sf2)] px-3.5 py-2.5 text-right font-semibold select-none hover:text-[var(--tx)]"
                      >
                        <span className="inline-flex items-center gap-1">
                          <span>{label}</span>
                          {renderSortIcon(key)}
                        </span>
                      </th>
                    ))}
                    <th className="sticky top-0 z-10 whitespace-nowrap border-b border-[var(--bd)] bg-[var(--sf2)] px-3.5 py-2.5 text-right font-semibold">
                      نام محصول
                    </th>
                    <th className="sticky top-0 z-10 whitespace-nowrap border-b border-[var(--bd)] bg-[var(--sf2)] px-3.5 py-2.5 text-right font-semibold">
                      لینک فروش
                    </th>
                    {(
                      [
                        ['g', 'وزن (g)'],
                        ['usd', '$/kg'],
                        ['status', 'وضعیت'],
                      ] as [SortKey, string][]
                    ).map(([key, label]) => (
                      <th
                        key={key}
                        onClick={() => handleSort(key)}
                        className="sticky top-0 z-10 cursor-pointer whitespace-nowrap border-b border-[var(--bd)] bg-[var(--sf2)] px-3.5 py-2.5 text-right font-semibold select-none hover:text-[var(--tx)]"
                      >
                        <span className="inline-flex items-center gap-1">
                          <span>{label}</span>
                          {renderSortIcon(key)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bd)]">
                  {filteredRows.length > 0 ? (
                    filteredRows.map((r) => {
                      const isHl = highlightedId === r.id;
                      const rawTitle = r.product || '';
                      const isOrada = /orada/i.test(rawTitle) || /طاووس|سیبریم|orada/i.test(r.type);
                      const isBrancin = /brancin/i.test(rawTitle) || /سیباس|brancin/i.test(r.type);
                      const isZubat = /zubatac|dentex/i.test(rawTitle);
                      const isBio = /bio/i.test(rawTitle);
                      const isMap = /map|očiš|očist/i.test(rawTitle);
                      const isGas = /gas/i.test(rawTitle);
                      
                      let descriptiveName = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
                      if (isZubat) {
                        descriptiveName = isBio ? 'ماهی دنتکس (Zubatac) ارگانیک پاک‌شده' : 'ماهی دنتکس (Dentex) کامل پاک‌شده';
                      } else if (isOrada) {
                        descriptiveName = isMap ? 'ماهی سیبریم (Sea Bream / Orada) کامل پاک‌شده MAP' : 'ماهی سیبریم (Sea Bream) کامل فله تازه';
                      } else if (isBrancin) {
                        descriptiveName = isBio 
                          ? 'ماهی سی‌باس (Sea Bass / Brancin) ارگانیک پاک‌شده MAP' 
                          : isMap 
                            ? 'ماهی سی‌باس (Sea Bass) کامل پاک‌شده اتمسفر اصلاح‌شده (MAP)' 
                            : 'ماهی سی‌باس (Sea Bass) فله تازه پاک‌شده';
                      }

                      return (
                        <tr
                          key={r.id}
                          ref={(el) => {
                            rowRefs.current[r.id] = el;
                          }}
                          onClick={() => setHighlightedId(r.id)}
                          className={`transition-colors duration-100 hover:bg-[var(--sf2)]/70 ${
                            isHl ? 'bg-[var(--acs)]' : ''
                          }`}
                        >
                          <td className="whitespace-nowrap px-3.5 py-2.5 font-medium text-[var(--tx)]">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: brandColors[r.brand] }}
                              />
                              <span>{r.brand}</span>
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--tx)]">
                            {r.type}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--tx)]">
                            {r.country}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--tx)]">
                            {r.store}
                          </td>
                          <td className="px-3.5 py-2.5 text-[var(--tx)] font-medium max-w-[280px]">
                            <div>{descriptiveName}</div>
                            <div className="mt-0.5 text-[10px] text-[var(--mu)] truncate">
                              {rawTitle}
                            </div>
                          </td>
                          <td
                            dir="ltr"
                            className="whitespace-nowrap px-3.5 py-2.5 text-left"
                          >
                            {r.link ? (
                              <a
                                href={r.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[var(--ac)] hover:underline font-mono text-[11px]"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="truncate max-w-[140px]">{r.link.replace(/^https?:\/\//, '')}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                              </a>
                            ) : (
                              <span className="text-[var(--mu)]">—</span>
                            )}
                          </td>
                          <td
                            dir="ltr"
                            className="font-mono-nums whitespace-nowrap px-3.5 py-2.5 text-right text-[var(--mu)]"
                          >
                            {r.g ?? '—'}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5">
                            <div
                              dir="ltr"
                              className="flex min-w-[120px] items-center gap-2.5"
                            >
                              <span className="font-mono-nums min-w-[54px] font-semibold text-[var(--tx)]">
                                ${r.usd.toFixed(2)}
                              </span>
                              <span
                                className="block h-1.5 rounded-full bg-[var(--ac)] opacity-80"
                                style={{
                                  width: `${Math.min(72, (r.usd / maxChartUsd) * 72)}px`,
                                }}
                              />
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5">
                            {renderStatusLabel(r.status)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 text-center text-xs text-[var(--mu)]"
                      >
                        نتیجه‌ای با این فیلترها پیدا نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <p className="px-1 pb-4 text-xs text-[var(--mu)]">
            ردیف‌های بدون قیمت (Tabuk، Robarra و یک ردیف بریتانیا) نمایش داده نمی‌شوند. «نوع محصول» از نام محصول استخراج شده است.
          </p>
        </main>
      </div>

      {/* Floating Tooltip for Dot Plot */}
      {tooltip && (
        <div
          dir="ltr"
          className="pointer-events-none fixed z-50 max-w-[260px] rounded-lg bg-[var(--hd)] px-3 py-2 text-left text-xs text-white shadow-lg"
          style={{
            left: Math.min(tooltip.x + 14, window.innerWidth - 275),
            top: tooltip.y + 14,
          }}
        >
          <div className="font-mono-nums font-bold">
            ${tooltip.row.usd.toFixed(2)}/kg
          </div>
          <div className="mt-0.5 text-white/90">{tooltip.row.store}</div>
          <div className="mt-0.5 text-[11px] text-white/70">
            {tooltip.row.type} · {tooltip.row.country}
          </div>
        </div>
      )}

      {/* Add Price Record Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[var(--bd)] bg-[var(--sf)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--bd)] pb-3">
              <h3 className="text-base font-bold text-[var(--tx)]">
                ثبت رکورد قیمت جدید
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1 text-[var(--mu)] hover:bg-[var(--sf2)] hover:text-[var(--tx)] cursor-pointer"
                aria-label="بستن"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewPrice} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-[var(--mu)]">
                  برند *
                  <input
                    required
                    type="text"
                    value={newRow.brand}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, brand: e.target.value }))
                    }
                    placeholder="مثلاً NAQUA"
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  />
                </label>

                <label className="block text-[var(--mu)]">
                  نوع محصول *
                  <input
                    required
                    type="text"
                    value={newRow.type}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, type: e.target.value }))
                    }
                    placeholder="مثلاً فیله تازه"
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  />
                </label>

                <label className="block text-[var(--mu)]">
                  کشور تولید *
                  <input
                    required
                    type="text"
                    value={newRow.country}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, country: e.target.value }))
                    }
                    placeholder="مثلاً عربستان"
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  />
                </label>

                <label className="block text-[var(--mu)]">
                  فروشگاه و بازار *
                  <input
                    required
                    type="text"
                    value={newRow.store}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, store: e.target.value }))
                    }
                    placeholder="مثلاً Carrefour امارات"
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  />
                </label>
              </div>

              <label className="block text-[var(--mu)]">
                نام کامل محصول *
                <input
                  required
                  type="text"
                  value={newRow.product}
                  onChange={(e) =>
                    setNewRow((p) => ({ ...p, product: e.target.value }))
                  }
                  placeholder="مثلاً Naqua Red Sea Barramundi Fillet 400g"
                  dir="ltr"
                  className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block text-[var(--mu)]">
                  قیمت ($/kg) *
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.1"
                    value={newRow.usd}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, usd: e.target.value }))
                    }
                    placeholder="24.50"
                    dir="ltr"
                    className="font-mono-nums mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  />
                </label>

                <label className="block text-[var(--mu)]">
                  وزن بسته (g)
                  <input
                    type="number"
                    min="1"
                    value={newRow.g}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, g: e.target.value }))
                    }
                    placeholder="400"
                    dir="ltr"
                    className="font-mono-nums mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  />
                </label>

                <label className="block text-[var(--mu)]">
                  وضعیت
                  <select
                    value={newRow.status}
                    onChange={(e) =>
                      setNewRow((p) => ({ ...p, status: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                  >
                    <option value="تأییدشده">تأییدشده</option>
                    <option value="تکمیل">تکمیل</option>
                    <option value="تأییدنشده">تأییدنشده</option>
                    <option value="مرجع">مرجع</option>
                  </select>
                </label>
              </div>

              <label className="block text-[var(--mu)]">
                لینک منبع (اختیاری)
                <input
                  type="url"
                  value={newRow.link}
                  onChange={(e) =>
                    setNewRow((p) => ({ ...p, link: e.target.value }))
                  }
                  placeholder="https://..."
                  dir="ltr"
                  className="mt-1 w-full rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-2 text-left text-[var(--tx)] focus-visible:outline-2 focus-visible:outline-[var(--ac)]"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-lg border border-[var(--bd)] px-4 py-2 font-medium text-[var(--tx)] hover:bg-[var(--sf2)] cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--ac)] px-4 py-2 font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  افزودن به داشبورد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
