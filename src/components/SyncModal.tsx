import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Database,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  claimOperatorPasscode,
  fetchAuthStatus,
  getOperatorToken,
  loginOperator,
  setOperatorToken,
  triggerManualSync,
  type SyncRunResponse,
} from '../services/api';
import type { AuthStatus, ScrapeRunSummary } from '../types/intelligence';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'supabase' | 'fallback';
  supabaseConfigured: boolean;
  supabaseTablesReady: boolean;
  recentRuns: ScrapeRunSummary[];
  weeklyScheduleCron: string;
  onSyncCompleted: () => Promise<void>;
}

function formatRunDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

function translateTrigger(t: ScrapeRunSummary['triggerType']): string {
  switch (t) {
    case 'weekly_cron':
      return 'زمان‌بندی هفتگی';
    case 'manual_ui':
      return 'به‌روزرسانی دستی';
    case 'initial_seed':
      return 'بارگذاری اولیه';
    default:
      return 'ممیزی دوره‌ای';
  }
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  mode,
  supabaseConfigured,
  supabaseTablesReady,
  recentRuns,
  onSyncCompleted,
}) => {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [hasToken, setHasToken] = useState<boolean>(() => Boolean(getOperatorToken()));
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [syncScope, setSyncScope] = useState<'all' | 'competitor:12'>('competitor:12');
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncRunResponse | null>(null);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    setSyncError('');
    setHasToken(Boolean(getOperatorToken()));
    fetchAuthStatus()
      .then((s) => setAuthStatus(s))
      .catch(() => setAuthStatus(null));
  }, [isOpen]);

  if (!isOpen) return null;

  const isFirstRunClaim = authStatus ? !authStatus.envConfigured && !authStatus.claimed : false;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (isFirstRunClaim) {
        await claimOperatorPasscode(passcode);
      } else {
        await loginOperator(passcode);
      }
      setPasscode('');
      setHasToken(true);
      const updated = await fetchAuthStatus();
      setAuthStatus(updated);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'خطا در احراز هویت');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    setOperatorToken(null);
    setHasToken(false);
  };

  const handleRunSync = async () => {
    setSyncError('');
    setSyncResult(null);
    setSyncBusy(true);
    try {
      const res = await triggerManualSync(syncScope);
      setSyncResult(res);
      await onSyncCompleted();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'خطا در اجرای همگام‌سازی');
    } finally {
      setSyncBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--bd)] bg-[var(--sf)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--bd)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[var(--ac)]" />
            <div>
              <h2 className="text-sm font-bold text-[var(--tx)]">
                اتصال Supabase و به‌روزرسانی خودکار داده‌ها
              </h2>
              <p className="text-[11px] text-[var(--mu)]">
                مدیریت پایش هفتگی و اجرای دستی دریافت قیمت‌ها و تغییرات برندها
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--sf2)] hover:text-[var(--tx)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          {/* Database Connection Overview */}
          <div className="rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-[var(--tx)]">
                وضعیت پایگاه‌داده:{' '}
                {mode === 'supabase' ? (
                  <span className="text-[var(--ok)]">متصل به Supabase زنده</span>
                ) : supabaseConfigured && !supabaseTablesReady ? (
                  <span className="text-[var(--wn)]">
                    متصل، اما جداول SQL هنوز ساخته نشده‌اند
                  </span>
                ) : (
                  <span className="text-[var(--mu)]">
                    حالت پیش‌نمایش (اطلاعات Supabase در Secrets تنظیم نشده)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--mu)]">
                <CalendarClock className="h-3.5 w-3.5 text-[var(--ac)]" />
                <span>زمان‌بندی خودکار هفتگی: دوشنبه‌ها ساعت ۰۶:۰۰ UTC</span>
              </div>
            </div>

            {(!supabaseConfigured || !supabaseTablesReady) && (
              <div className="mt-3 space-y-1.5 rounded-lg border border-[var(--bd)] bg-[var(--sf)] p-3 text-[11px] leading-relaxed text-[var(--mu)]">
                <p className="font-semibold text-[var(--tx)]">
                  مراحل فعال‌سازی دیتابیس زنده:
                </p>
                <p>
                  ۱. در بخش <strong>Secrets</strong> محیط AI Studio، دو متغیر{' '}
                  <code dir="ltr" className="font-mono-nums text-[var(--ac)]">
                    SUPABASE_URL
                  </code>{' '}
                  و{' '}
                  <code dir="ltr" className="font-mono-nums text-[var(--ac)]">
                    SUPABASE_SERVICE_ROLE_KEY
                  </code>{' '}
                  را وارد کنید.
                </p>
                <p>
                  ۲. در بخش <strong>SQL Editor</strong> پروژه Supabase خود، به ترتیب فایل‌های پوشه{' '}
                  <code dir="ltr" className="font-mono-nums text-[var(--ac)]">
                    supabase/
                  </code>{' '}
                  شامل <code dir="ltr">01_schema_core.sql</code>،{' '}
                  <code dir="ltr">02_schema_products_packaging_pricing.sql</code> و{' '}
                  <code dir="ltr">03_mowi_seed_test.sql</code> را اجرا کنید.
                </p>
              </div>
            )}
          </div>

          {/* Operator Auth Gate */}
          {!hasToken ? (
            <form
              onSubmit={handleAuthSubmit}
              className="space-y-3 rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-4"
            >
              <div className="flex items-center gap-2 font-semibold text-[var(--tx)]">
                <KeyRound className="h-4 w-4 text-[var(--ac)]" />
                <span>
                  {isFirstRunClaim
                    ? 'تنظیم اولیه رمز اپراتور (First-Run Claim)'
                    : 'ورود اپراتور برای اجرای به‌روزرسانی دستی و ذخیره تغییرات'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--mu)]">
                {isFirstRunClaim
                  ? 'چون متغیر ADMIN_PASSCODE هنوز تنظیم نشده، اولین رمز دلخواه خود (حداقل ۶ کاراکتر) را ثبت کنید تا دسترسی ویرایش و آپدیت قفل شود.'
                  : 'برای ارسال درخواست به‌روزرسانی یا ویرایش رکوردها، رمز اپراتور را وارد کنید.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="password"
                  required
                  minLength={isFirstRunClaim ? 6 : 1}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="رمز اپراتور..."
                  className="min-w-[200px] flex-1 rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-xs text-[var(--tx)] focus:border-[var(--ac)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{isFirstRunClaim ? 'ثبت رمز و ورود' : 'ورود اپراتور'}</span>
                </button>
              </div>
              {authError && <p className="text-[11px] text-red-500">{authError}</p>}
            </form>
          ) : (
            <div className="space-y-3 rounded-xl border border-[var(--bd)] bg-[var(--sf2)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ok)]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>نشست اپراتور فعال است (توکن فقط در حافظه موقت)</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--mu)] hover:text-[var(--tx)] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>خروج</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <select
                  value={syncScope}
                  onChange={(e) =>
                    setSyncScope(e.target.value as 'all' | 'competitor:12')
                  }
                  className="rounded-lg border border-[var(--bd)] bg-[var(--sf)] px-3 py-2 text-xs text-[var(--tx)]"
                >
                  <option value="competitor:12">فقط برند Mowi (تست سریع قیمت UK و منابع)</option>
                  <option value="all">تمام برندهای فعال ثبت‌شده در Supabase</option>
                </select>

                <button
                  type="button"
                  onClick={handleRunSync}
                  disabled={syncBusy || mode !== 'supabase'}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncBusy ? 'animate-spin' : ''}`} />
                  <span>
                    {syncBusy ? 'در حال واکشی زنده منابع و قیمت‌ها...' : 'اجرای به‌روزرسانی دستی'}
                  </span>
                </button>
              </div>

              {mode !== 'supabase' && (
                <p className="text-[11px] text-[var(--wn)]">
                  برای اجرای همگام‌سازی زنده، ابتدا اتصال Supabase و جداول SQL را کامل کنید.
                </p>
              )}

              {syncError && <p className="text-[11px] text-red-500">{syncError}</p>}

              {syncResult && (
                <div className="rounded-lg border border-[var(--ok)]/40 bg-[var(--sf)] p-3 text-[11px] text-[var(--tx)]">
                  <div className="font-semibold text-[var(--ok)]">
                    همگام‌سازی با موفقیت انجام شد
                  </div>
                  <div className="mt-1 flex flex-wrap gap-4 text-[var(--mu)]">
                    <span>برندهای بررسی‌شده: {syncResult.brandsProcessed}</span>
                    <span>منابع چک‌شده: {syncResult.sourcesChecked}</span>
                    <span>قیمت‌های ثبت‌شده: {syncResult.pricesCaptured}</span>
                    <span>تغییرات کشف‌شده: {syncResult.changesDetected}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recent Sync History */}
          <div>
            <h3 className="mb-2 text-xs font-bold text-[var(--tx)]">
              تاریخچه اجراهای به‌روزرسانی
            </h3>
            {recentRuns.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-[var(--bd)]">
                <table className="w-full border-collapse text-[11px]">
                  <thead className="bg-[var(--sf2)] text-[var(--mu)]">
                    <tr>
                      <th className="px-3 py-2 text-right font-semibold">زمان</th>
                      <th className="px-3 py-2 text-right font-semibold">نوع اجرا</th>
                      <th className="px-3 py-2 text-right font-semibold">محدوده</th>
                      <th className="px-3 py-2 text-right font-semibold">قیمت‌ها</th>
                      <th className="px-3 py-2 text-right font-semibold">تغییرات</th>
                      <th className="px-3 py-2 text-right font-semibold">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--bd)]">
                    {recentRuns.map((run) => (
                      <tr key={run.id} className="hover:bg-[var(--sf2)]/60">
                        <td className="px-3 py-2 text-[var(--tx)]">
                          {formatRunDate(run.startedAt)}
                        </td>
                        <td className="px-3 py-2 text-[var(--tx)]">
                          {translateTrigger(run.triggerType)}
                        </td>
                        <td dir="ltr" className="font-mono-nums px-3 py-2 text-right text-[var(--mu)]">
                          {run.targetScope}
                        </td>
                        <td className="font-mono-nums px-3 py-2 text-[var(--tx)]">
                          {run.pricesCaptured}
                        </td>
                        <td className="font-mono-nums px-3 py-2 text-[var(--tx)]">
                          {run.changesDetected}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`font-medium ${
                              run.status === 'succeeded'
                                ? 'text-[var(--ok)]'
                                : run.status === 'partial_success'
                                  ? 'text-[var(--wn)]'
                                  : 'text-red-500'
                            }`}
                          >
                            {run.status === 'succeeded'
                              ? 'موفق'
                              : run.status === 'partial_success'
                                ? 'موفق نسبی'
                                : 'ناموفق'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--bd)] py-5 text-center text-[11px] text-[var(--mu)]">
                هنوز اجرای ثبت‌شده‌ای در پایگاه‌داده وجود ندارد.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
