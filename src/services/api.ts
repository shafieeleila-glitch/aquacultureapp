import type { Competitor, PriceRow } from '../data/barramundiData';
import type {
  AuthStatus,
  DashboardApiResponse,
} from '../types/intelligence';

// Held strictly in JS module memory (never written to localStorage/sessionStorage)
let operatorBearerToken: string | null = null;

export function getOperatorToken(): string | null {
  return operatorBearerToken;
}

export function setOperatorToken(token: string | null): void {
  operatorBearerToken = token;
}

async function apiJson<T>(
  url: string,
  options: RequestInit = {},
  includeAuth = false
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (includeAuth && operatorBearerToken) {
    headers.Authorization = `Bearer ${operatorBearerToken}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchDashboard(): Promise<DashboardApiResponse> {
  return apiJson<DashboardApiResponse>('/api/dashboard');
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  return apiJson<AuthStatus>('/api/auth/status');
}

export async function claimOperatorPasscode(passcode: string): Promise<string> {
  const res = await apiJson<{ token: string }>('/api/auth/claim', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  operatorBearerToken = res.token;
  return res.token;
}

export async function loginOperator(passcode: string): Promise<string> {
  const res = await apiJson<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  operatorBearerToken = res.token;
  return res.token;
}

export interface SyncRunResponse {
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

export async function triggerManualSync(scope = 'all'): Promise<SyncRunResponse> {
  return apiJson<SyncRunResponse>(
    '/api/sync/run',
    {
      method: 'POST',
      body: JSON.stringify({ scope }),
    },
    true
  );
}

export async function saveCompetitorPatch(
  id: number,
  patch: Partial<Competitor>
): Promise<void> {
  await apiJson<{ ok: boolean }>(
    `/api/competitors/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(patch),
    },
    true
  );
}

export async function createCompetitorApi(
  newComp: Omit<Competitor, 'id' | 'lastUpdated'>
): Promise<number> {
  const res = await apiJson<{ id: number }>(
    '/api/competitors',
    {
      method: 'POST',
      body: JSON.stringify(newComp),
    },
    true
  );
  return res.id;
}

export async function createPriceApi(
  row: Omit<PriceRow, 'id' | 'market'>
): Promise<void> {
  await apiJson<{ ok: boolean }>(
    '/api/prices',
    {
      method: 'POST',
      body: JSON.stringify(row),
    },
    true
  );
}
