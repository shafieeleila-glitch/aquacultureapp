import express from 'express';
import {
  claimInitialPasscode,
  getAuthStatus,
  requireCronOrOperatorAuth,
  requireOperatorAuth,
  verifyOperatorLogin,
} from './auth.ts';
import { loadDashboardState, saveCompetitorPatchToDb } from './dashboardMapper.ts';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabaseClient.ts';
import { triggerSyncRun } from './updater.ts';
import { INITIAL_COMPETITORS, inferMarket } from '../src/data/barramundiData.ts';

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer-when-downgrade');
    next();
  });

  // Health & Auth Status
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, supabaseConfigured: isSupabaseConfigured() });
  });

  app.get('/api/auth/status', async (_req, res) => {
    const [authState, dash] = await Promise.all([getAuthStatus(), loadDashboardState()]);
    res.json({
      ...authState,
      supabaseConfigured: dash.supabaseConfigured,
      supabaseTablesReady: dash.supabaseTablesReady,
      supabaseDiagnostic: dash.supabaseDiagnostic,
    });
  });

  // First-run operator claim (locked automatically once claimed or when ADMIN_PASSCODE is set)
  app.post('/api/auth/claim', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const result = await claimInitialPasscode(passcode);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ token: result.token });
  });

  app.post('/api/auth/login', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const result = await verifyOperatorLogin(passcode);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }
    res.json({ token: result.token });
  });

  // Main Dashboard Hydration (Supabase when ready, graceful static fallback otherwise)
  app.get('/api/dashboard', async (_req, res) => {
    const state = await loadDashboardState();
    res.json(state);
  });

  // Manual UI Sync Trigger (Protected)
  app.post('/api/sync/run', requireOperatorAuth, async (req, res) => {
    const rawScope = typeof req.body?.scope === 'string' ? req.body.scope.trim() : 'all';
    const scope =
      rawScope === 'all' || /^competitor:\d{1,3}$/.test(rawScope) ? rawScope : 'all';
    try {
      const result = await triggerSyncRun('manual_ui', scope, 'operator-ui');
      res.json(result);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Sync run failed.',
      });
    }
  });

  // External Weekly Cron Trigger (Accepts CRON_SECRET or Operator Bearer token)
  app.post('/api/cron/weekly', requireCronOrOperatorAuth, async (_req, res) => {
    try {
      const result = await triggerSyncRun('weekly_cron', 'all', 'external-cron-webhook');
      res.json(result);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Weekly cron sync failed.',
      });
    }
  });

  // Persist manual retail price observation (Protected)
  app.post('/api/prices', requireOperatorAuth, async (req, res) => {
    const sb = getSupabaseAdmin();
    if (!sb) {
      res.status(503).json({ error: 'Supabase is not configured on the server.' });
      return;
    }

    const brand = typeof req.body?.brand === 'string' ? req.body.brand.trim() : '';
    const product = typeof req.body?.product === 'string' ? req.body.product.trim() : '';
    const store = typeof req.body?.store === 'string' ? req.body.store.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
    const usdPerKg = Number(req.body?.usd);
    const weightGrams = req.body?.g !== null && req.body?.g !== undefined ? Number(req.body.g) : null;
    const rawLink = typeof req.body?.link === 'string' ? req.body.link.trim() : '';

    if (!brand || !product || !store || !Number.isFinite(usdPerKg) || usdPerKg <= 0) {
      res.status(400).json({ error: 'Brand, product, store, and valid price are required.' });
      return;
    }

    let safeSourceUrl = 'https://manual-entry.local';
    if (rawLink) {
      try {
        const parsed = new URL(rawLink);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          safeSourceUrl = parsed.toString();
        }
      } catch {
        res.status(400).json({ error: 'Invalid source URL.' });
        return;
      }
    }

    const { data: compRow } = await sb
      .from('competitors')
      .select('id')
      .ilike('name', `%${brand}%`)
      .limit(1)
      .maybeSingle();

    const competitorId = compRow?.id ? Number(compRow.id) : 12;
    const marketCountry = country || inferMarket(store);
    const pkgPrice =
      weightGrams && weightGrams > 0
        ? Number(((usdPerKg * weightGrams) / 1000).toFixed(2))
        : null;

    const { error } = await sb.from('retail_price_snapshots').insert({
      competitor_id: competitorId,
      market_country: marketCountry,
      currency_code: 'USD',
      retailer_name: store,
      observed_product_title: product,
      package_price: pkgPrice,
      in_stock: true,
      retailer_reported_weight_grams: weightGrams,
      official_weight_grams: weightGrams,
      weight_accuracy_status: weightGrams ? 'accurate' : 'weight_omitted',
      calculated_price_per_kg: usdPerKg,
      source_url: safeSourceUrl,
      verification_status: req.body?.status === 'تأییدشده' ? 'verified' : 'uncertain',
      audit_notes: 'Manual observation added from Dashboard UI',
    });

    if (error) {
      res.status(500).json({ error: 'Failed to save price snapshot to Supabase.' });
      return;
    }

    res.json({ ok: true });
  });

  // Persist competitor updates / research edits (Protected)
  app.patch('/api/competitors/:id', requireOperatorAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid competitor ID.' });
      return;
    }
    const ok = await saveCompetitorPatchToDb(id, req.body || {});
    if (!ok) {
      res.status(500).json({ error: 'Could not update competitor in Supabase.' });
      return;
    }
    res.json({ ok: true });
  });

  // Create new competitor (Protected)
  app.post('/api/competitors', requireOperatorAuth, async (req, res) => {
    const sb = getSupabaseAdmin();
    if (!sb) {
      res.status(503).json({ error: 'Supabase is not configured on the server.' });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
    const group = typeof req.body?.group === 'string' ? req.body.group.trim() : 'سایر';
    const pri = ['اول', 'دوم', 'سوم'].includes(String(req.body?.pri))
      ? String(req.body.pri)
      : 'اول';
    if (!name || !country) {
      res.status(400).json({ error: 'Competitor name and country are required.' });
      return;
    }

    const { data: maxRow } = await sb
      .from('competitors')
      .select('id')
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextId =
      Math.max(INITIAL_COMPETITORS.length, Number(maxRow?.id || INITIAL_COMPETITORS.length)) + 1;
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${nextId}`;
    const nowIso = new Date().toISOString();

    const { error } = await sb.from('competitors').insert({
      id: nextId,
      slug,
      name,
      country,
      category_group: group,
      priority: pri,
      review_status: typeof req.body?.status === 'string' ? req.body.status : 'بررسی نشده',
      note: typeof req.body?.note === 'string' ? req.body.note : '',
      logo_url: typeof req.body?.logoUrl === 'string' ? req.body.logoUrl : null,
      last_updated: nowIso,
    });

    if (error) {
      res.status(500).json({ error: 'Failed to create competitor in Supabase.' });
      return;
    }

    res.json({ id: nextId });
  });

  return app;
}
