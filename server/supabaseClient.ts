import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

function cleanSecret(value: string | undefined): string {
  return (value || '').trim().replace(/^["']+|["']+$/g, '');
}

function normalizeSupabaseUrl(raw: string): string | null {
  const cleaned = cleanSecret(raw);
  if (!cleaned) return null;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (
      parsed.hostname.endsWith('.supabase.co') ||
      parsed.hostname.endsWith('.supabase.in')
    ) {
      return parsed.origin;
    }
    return cleaned.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL || '');
  const key = cleanSecret(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return Boolean(url && key);
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL || '');
  const key = cleanSecret(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;

  const compositeKey = `${url}::${key.slice(0, 12)}`;

  if (cachedClient && cachedKey === compositeKey) {
    return cachedClient;
  }

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedKey = compositeKey;
  return cachedClient;
}
