import { useCallback, useEffect, useMemo, useState } from 'react';
import { Moon, RefreshCw, Sun } from 'lucide-react';
import {
  Competitor,
  CompetitorResearch,
  INITIAL_COMPETITORS,
  INITIAL_PRICES,
  PriceRow,
  inferMarket,
  isBarramundiPriceRow,
} from './data/barramundiData';
import { PriceMonitorView } from './components/PriceMonitorView';
import { CompetitorMonitorView } from './components/CompetitorMonitorView';
import { SyncModal } from './components/SyncModal';
import {
  createCompetitorApi,
  createPriceApi,
  fetchDashboard,
  getOperatorToken,
  saveCompetitorPatch,
} from './services/api';
import type {
  EnrichedCompetitorRecord,
  ScrapeRunSummary,
} from './types/intelligence';

type RouteView = 'prices' | 'competitors';

const STORAGE_CUSTOM_PRICES = 'barramundi_custom_prices_v1';
const STORAGE_CUSTOM_COMPETITORS = 'barramundi_custom_competitors_v1';
const STORAGE_COMPETITOR_PATCHES = 'barramundi_competitor_patches_v1';
const STORAGE_THEME = 'barramundi_theme_v1';

function formatPersianToday(): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  } catch {
    return 'به‌روزرسانی امروز';
  }
}

function parseHash(): { view: RouteView; compId: number } {
  const hash = (window.location.hash || '#prices').slice(1);
  if (hash === 'competitors') {
    return { view: 'competitors', compId: 1 };
  }
  if (hash.startsWith('comp-')) {
    const id = Number(hash.split('-')[1]);
    return { view: 'competitors', compId: id > 0 ? id : 1 };
  }
  return { view: 'prices', compId: 1 };
}

export default function App() {
  const initialRoute = useMemo(() => parseHash(), []);
  const [view, setView] = useState<RouteView>(initialRoute.view);
  const [selectedCompId, setSelectedCompId] = useState<number>(
    initialRoute.compId
  );

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  // Live Supabase-hydrated state (falls back cleanly to static data until Supabase is configured)
  const [dbMode, setDbMode] = useState<'supabase' | 'fallback'>('fallback');
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);
  const [supabaseTablesReady, setSupabaseTablesReady] = useState(false);
  const [dbCompetitors, setDbCompetitors] = useState<EnrichedCompetitorRecord[]>(
    INITIAL_COMPETITORS
  );
  const [dbPrices, setDbPrices] = useState<PriceRow[]>(INITIAL_PRICES);
  const [recentRuns, setRecentRuns] = useState<ScrapeRunSummary[]>([]);
  const [weeklyScheduleCron, setWeeklyScheduleCron] = useState('0 6 * * 1');
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  const [customPrices, setCustomPrices] = useState<PriceRow[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_PRICES);
      return raw ? (JSON.parse(raw) as PriceRow[]) : [];
    } catch {
      return [];
    }
  });

  const [customCompetitors, setCustomCompetitors] = useState<Competitor[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_COMPETITORS);
      return raw ? (JSON.parse(raw) as Competitor[]) : [];
    } catch {
      return [];
    }
  });

  const [competitorPatches, setCompetitorPatches] = useState<
    Record<number, Partial<Competitor>>
  >(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPETITOR_PATCHES);
      return raw ? (JSON.parse(raw) as Record<number, Partial<Competitor>>) : {};
    } catch {
      return {};
    }
  });

  const refreshDashboardFromServer = useCallback(async () => {
    try {
      const data = await fetchDashboard();
      setDbMode(data.mode);
      setSupabaseConfigured(data.supabaseConfigured);
      setSupabaseTablesReady(data.supabaseTablesReady);
      setDbCompetitors(data.competitors);
      setDbPrices(data.prices);
      setRecentRuns(data.recentRuns);
      setWeeklyScheduleCron(data.weeklyScheduleCron);
      if (data.mode === 'supabase') {
        setCompetitorPatches({});
        try {
          localStorage.removeItem(STORAGE_COMPETITOR_PATCHES);
        } catch {
          // Ignore storage failures
        }
      }
    } catch {
      // Keep current static fallback gracefully
    }
  }, []);

  useEffect(() => {
    void refreshDashboardFromServer();
  }, [refreshDashboardFromServer]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setView(parsed.view);
      if (parsed.view === 'competitors') {
        setSelectedCompId(parsed.compId);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const allPrices = useMemo(
    () => (dbMode === 'supabase' ? [...customPrices, ...dbPrices] : [...customPrices, ...INITIAL_PRICES]),
    [customPrices, dbMode, dbPrices]
  );

  const allCompetitors = useMemo<EnrichedCompetitorRecord[]>(
    () =>
      (dbMode === 'supabase' ? [...dbCompetitors, ...customCompetitors] : [...INITIAL_COMPETITORS, ...customCompetitors]).map(
        (c) => {
          if (dbMode === 'supabase') return c;
          const patch = competitorPatches[c.id];
          if (!patch) return c;
          return {
            ...c,
            ...patch,
            research:
              patch.research && c.research
                ? ({
                    ...c.research,
                    ...patch.research,
                    marketPosition: c.research.marketPosition
                      ? {
                          ...c.research.marketPosition,
                          ...patch.research.marketPosition,
                          salesRatio:
                            patch.research.marketPosition?.salesRatio ||
                            c.research.marketPosition.salesRatio,
                          exportDomesticRatio:
                            patch.research.marketPosition?.exportDomesticRatio ||
                            c.research.marketPosition.exportDomesticRatio,
                        }
                      : patch.research.marketPosition,
                  } as CompetitorResearch)
                : (patch.research as CompetitorResearch | undefined) || c.research,
          };
        }
      ),
    [dbMode, dbCompetitors, customCompetitors, competitorPatches]
  );

  const barramundiPrices = useMemo(
    () => allPrices.filter((row) => isBarramundiPriceRow(row, allCompetitors)),
    [allPrices, allCompetitors]
  );

  const navigateTo = (nextView: RouteView, compId?: number) => {
    if (nextView === 'prices') {
      window.location.hash = 'prices';
      setView('prices');
    } else if (compId) {
      window.location.hash = `comp-${compId}`;
      setView('competitors');
      setSelectedCompId(compId);
    } else {
      window.location.hash = 'competitors';
      setView('competitors');
    }
  };

  const handleAddPrice = (row: Omit<PriceRow, 'id' | 'market'>) => {
    const nextId = Math.max(100, ...allPrices.map((p) => p.id)) + 1;
    const newItem: PriceRow = {
      ...row,
      id: nextId,
      market: inferMarket(row.store),
    };
    if (dbMode === 'supabase' && getOperatorToken()) {
      void createPriceApi(row).then(() => refreshDashboardFromServer());
      return;
    }
    const updated = [newItem, ...customPrices];
    setCustomPrices(updated);
    try {
      localStorage.setItem(STORAGE_CUSTOM_PRICES, JSON.stringify(updated));
    } catch {
      // Ignore storage failures
    }
  };

  const handleResetCustomPrices = () => {
    setCustomPrices([]);
    try {
      localStorage.removeItem(STORAGE_CUSTOM_PRICES);
    } catch {
      // Ignore storage failures
    }
  };

  const handleUpdateCompetitor = (id: number, patch: Partial<Competitor>) => {
    if (dbMode === 'supabase' && getOperatorToken()) {
      void saveCompetitorPatch(id, patch).then(() => refreshDashboardFromServer());
      return;
    }
    const nextPatch: Partial<Competitor> = {
      ...patch,
      lastUpdated: patch.lastUpdated || formatPersianToday(),
    };
    if (dbMode === 'supabase') {
      setDbCompetitors((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...nextPatch,
                research:
                  nextPatch.research && c.research
                    ? ({ ...c.research, ...nextPatch.research } as CompetitorResearch)
                    : (nextPatch.research as CompetitorResearch | undefined) || c.research,
              }
            : c
        )
      );
      return;
    }
    setCompetitorPatches((prev) => {
      const updated = {
        ...prev,
        [id]: { ...(prev[id] || {}), ...nextPatch },
      };
      try {
        localStorage.setItem(
          STORAGE_COMPETITOR_PATCHES,
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage failures
      }
      return updated;
    });
  };

  const handleAddCompetitor = (
    newComp: Omit<Competitor, 'id' | 'lastUpdated'>
  ): number => {
    if (dbMode === 'supabase' && getOperatorToken()) {
      void createCompetitorApi(newComp).then(() => refreshDashboardFromServer());
    }
    const nextId = Math.max(16, ...allCompetitors.map((c) => c.id)) + 1;
    const created: Competitor = {
      ...newComp,
      id: nextId,
      lastUpdated: formatPersianToday(),
    };
    setCustomCompetitors((prev) => {
      const updated = [...prev, created];
      try {
        localStorage.setItem(
          STORAGE_CUSTOM_COMPETITORS,
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage failures
      }
      return updated;
    });
    return nextId;
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--tx)]">
      {/* Three-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--bd)] bg-[var(--sf)]/95 text-[var(--tx)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2.5 md:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#prices"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('prices');
            }}
            className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-[var(--tx)]"
          >
            رصد رقبا
          </a>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="ناوبری"
            className="flex items-center gap-6 text-xs font-semibold sm:text-sm"
          >
            <button
              type="button"
              onClick={() => navigateTo('prices')}
              className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors duration-150 cursor-pointer ${
                view === 'prices'
                  ? 'text-[var(--tx)] after:absolute after:right-0 after:bottom-[-11px] after:left-0 after:h-0.5 after:bg-[var(--ac)]'
                  : 'text-[var(--mu)] hover:text-[var(--tx)]'
              }`}
            >
              رصد قیمت
            </button>
            <button
              type="button"
              onClick={() => navigateTo('competitors', selectedCompId)}
              className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors duration-150 cursor-pointer ${
                view === 'competitors'
                  ? 'text-[var(--tx)] after:absolute after:right-0 after:bottom-[-11px] after:left-0 after:h-0.5 after:bg-[var(--ac)]'
                  : 'text-[var(--mu)] hover:text-[var(--tx)]'
              }`}
            >
              رصد رقبای منتخب
            </button>
          </nav>

          {/* Zone 3: Actions (Sync & Theme Toggle) */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSyncModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-1.5 text-xs font-medium text-[var(--tx)] transition-colors duration-150 hover:border-[var(--ac)]/50 hover:bg-[var(--sf)] focus-visible:outline-2 focus-visible:outline-[var(--ac)] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[var(--ac)]" />
              <span>به‌روزرسانی داده‌ها</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'حالت روشن' : 'حالت تاریک'}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--bd)] bg-[var(--sf2)] px-3 py-1.5 text-xs font-medium text-[var(--tx)] transition-colors duration-150 hover:border-[var(--mu)]/40 hover:bg-[var(--sf)] focus-visible:outline-2 focus-visible:outline-[var(--ac)] cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[var(--am)]" />
                  <span>روشن</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[var(--mu)]" />
                  <span>تیره</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {view === 'prices' ? (
        <PriceMonitorView
          prices={barramundiPrices}
          onAddPrice={handleAddPrice}
          onResetCustomPrices={handleResetCustomPrices}
          hasCustomPrices={customPrices.length > 0}
        />
      ) : (
        <CompetitorMonitorView
          competitors={allCompetitors}
          prices={allPrices}
          selectedId={selectedCompId}
          onSelectId={(id) => navigateTo('competitors', id)}
          onUpdateCompetitor={handleUpdateCompetitor}
          onAddCompetitor={handleAddCompetitor}
        />
      )}

      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        mode={dbMode}
        supabaseConfigured={supabaseConfigured}
        supabaseTablesReady={supabaseTablesReady}
        recentRuns={recentRuns}
        weeklyScheduleCron={weeklyScheduleCron}
        onSyncCompleted={refreshDashboardFromServer}
      />
    </div>
  );
}
