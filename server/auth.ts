import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { getSupabaseAdmin } from './supabaseClient.ts';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessionSecret =
  (process.env.SESSION_SECRET || '').trim() ||
  crypto.randomBytes(32).toString('hex');

let inMemoryClaimedHash: string | null = null;

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function loadClaimedHashFromDb(): Promise<string | null> {
  if (inMemoryClaimedHash) return inMemoryClaimedHash;
  const sb = getSupabaseAdmin();
  if (!sb) return null;
  try {
    const { data, error } = await sb
      .from('operator_auth_config')
      .select('passcode_hash')
      .eq('id', 'primary')
      .maybeSingle();
    if (!error && data && typeof data.passcode_hash === 'string') {
      inMemoryClaimedHash = data.passcode_hash;
      return inMemoryClaimedHash;
    }
  } catch {
    // Optional table may not exist yet before user runs schema
  }
  return null;
}

async function saveClaimedHashToDb(passcodeHash: string): Promise<void> {
  inMemoryClaimedHash = passcodeHash;
  const sb = getSupabaseAdmin();
  if (!sb) return;
  try {
    await sb
      .from('operator_auth_config')
      .upsert(
        { id: 'primary', passcode_hash: passcodeHash, claimed_at: new Date().toISOString() },
        { onConflict: 'id' }
      );
  } catch {
    // Fallback remains active in memory
  }
}

export function issueSessionToken(role = 'operator'): string {
  const payloadObj = {
    role,
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', sessionSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', sessionSecret)
    .update(payload)
    .digest('base64url');
  if (!timingSafeEqualString(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getAuthStatus(): Promise<{
  envConfigured: boolean;
  claimed: boolean;
}> {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    return { envConfigured: true, claimed: true };
  }
  const dbHash = await loadClaimedHashFromDb();
  return { envConfigured: false, claimed: Boolean(dbHash) };
}

export async function claimInitialPasscode(
  passcode: string
): Promise<{ ok: boolean; error?: string; token?: string }> {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    return { ok: false, error: 'Passcode is already configured in environment.' };
  }
  const existing = await loadClaimedHashFromDb();
  if (existing) {
    return { ok: false, error: 'Operator passcode has already been claimed.' };
  }
  if (passcode.trim().length < 6) {
    return { ok: false, error: 'Passcode must be at least 6 characters.' };
  }
  const hash = hashPasscode(passcode.trim());
  await saveClaimedHashToDb(hash);
  return { ok: true, token: issueSessionToken('operator') };
}

export async function verifyOperatorLogin(
  passcode: string
): Promise<{ ok: boolean; error?: string; token?: string }> {
  const candidate = passcode.trim();
  if (!candidate) {
    return { ok: false, error: 'Passcode is required.' };
  }
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    if (timingSafeEqualString(candidate, envPass)) {
      return { ok: true, token: issueSessionToken('operator') };
    }
    return { ok: false, error: 'Invalid operator passcode.' };
  }

  const storedHash = await loadClaimedHashFromDb();
  if (!storedHash) {
    return { ok: false, error: 'No operator passcode has been claimed yet.' };
  }
  if (verifyPasscodeHash(candidate, storedHash)) {
    return { ok: true, token: issueSessionToken('operator') };
  }
  return { ok: false, error: 'Invalid operator passcode.' };
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

export function requireOperatorAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Authentication required for this operation.' });
    return;
  }
  next();
}

export function requireCronOrOperatorAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Bearer authorization required.' });
    return;
  }
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  if (cronSecret && timingSafeEqualString(token, cronSecret)) {
    next();
    return;
  }
  if (verifySessionToken(token)) {
    next();
    return;
  }
  res.status(401).json({ error: 'Invalid credentials for scheduled sync.' });
}
