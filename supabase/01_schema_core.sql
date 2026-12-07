-- ============================================================================
-- Supabase Schema Part 1A: Core Brands, Profiles, Visual Identity, Sources & Change Logs
-- Target: PostgreSQL 15+ (Supabase)
-- Date: 2026-12-03
-- Notes: Safe to run in Supabase SQL Editor. Part 1B adds SKUs, B2B, Packaging,
--        Pricing Snapshots, New Launches, and Dashboard Views.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. ENUMS
do $$ begin
  create type priority_tier as enum ('اول', 'دوم', 'سوم');
exception when duplicate_object then null; end $$;

do $$ begin
  create type verification_status_enum as enum ('verified', 'uncertain', 'conflicting', 'missing');
exception when duplicate_object then null; end $$;

do $$ begin
  create type source_ownership_enum as enum ('official', 'third_party');
exception when duplicate_object then null; end $$;

do $$ begin
  create type research_priority_enum as enum ('high', 'medium', 'low');
exception when duplicate_object then null; end $$;

do $$ begin
  create type scrape_trigger_enum as enum ('weekly_cron', 'manual_ui', 'initial_seed', 'quarterly_audit');
exception when duplicate_object then null; end $$;

do $$ begin
  create type run_status_enum as enum ('running', 'succeeded', 'partial_success', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type change_domain_enum as enum (
    'visual_identity',
    'packaging_design',
    'packaging_tech',
    'consumer_sku',
    'b2b_spec',
    'retail_price',
    'new_product',
    'certification_policy',
    'market_position'
  );
exception when duplicate_object then null; end $$;

-- 2. SCRAPE RUNS (Weekly automated & manual update tracker)
create table if not exists public.scrape_runs (
  id uuid primary key default gen_random_uuid(),
  trigger_type scrape_trigger_enum not null,
  status run_status_enum not null default 'running',
  target_scope text not null default 'all', -- e.g., 'all', 'wave_1', 'competitor:12'
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  brands_processed integer not null default 0,
  skus_updated integer not null default 0,
  prices_captured integer not null default 0,
  changes_detected integer not null default 0,
  error_log jsonb not null default '[]'::jsonb,
  triggered_by text -- user email or 'github-actions-cron'
);

-- 3. COMPETITORS MASTER (16 brands from Selected Competitors Monitoring)
create table if not exists public.competitors (
  id integer primary key, -- matches dashboard IDs 1..16
  slug text not null unique,
  name text not null,
  legal_name text,
  country text not null, -- primary country / HQ label
  headquarters_address text,
  category_group text not null, -- e.g., 'باراماندی', 'پرورش‌دهنده‌ی مدیترانه', 'سالمون / بزرگ‌ترین‌های جهان'
  priority priority_tier not null,
  review_status text not null default 'بررسی نشده',
  note text,
  official_website text,
  logo_url text,
  last_run_id uuid references public.scrape_runs(id) on delete set null,
  last_updated timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. COMPETITOR BRAND PROFILE, MARKET POSITION & SWOT (Maps 1:1 to Dashboard tabs)
create table if not exists public.competitor_market_profiles (
  competitor_id integer primary key references public.competitors(id) on delete cascade,
  -- Brand Profile fields
  sku_count_label text,
  sku_count_note text,
  species jsonb not null default '[]'::jsonb, -- e.g., [{"common": "Atlantic Salmon", "scientific": "Salmo salar"}]
  product_cuts jsonb not null default '[]'::jsonb, -- [{"cutType": "...", "details": "..."}]
  online_stores text[] not null default '{}',
  has_own_online_store boolean not null default false,
  own_store_note text,
  -- Market Position fields
  annual_volume text,
  market_share text,
  farming_origins text,
  sub_brands text[] not null default '{}',
  production_facilities jsonb not null default '[]'::jsonb, -- e.g., [{"location": "Rosyth, UK", "type": "Secondary processing"}]
  target_markets text,
  distribution_countries text[] not null default '{}',
  channels text[] not null default '{}',
  certifications text[] not null default '{}',
  sustainability_initiatives text[] not null default '{}',
  -- SWOT
  swot_strengths text[] not null default '{}',
  swot_weaknesses text[] not null default '{}',
  swot_opportunities text[] not null default '{}',
  swot_threats text[] not null default '{}',
  product_changes_summary_fa text,
  product_changes_cycle_label text,
  verification_status verification_status_enum not null default 'uncertain',
  source_url text,
  updated_at timestamptz not null default now()
);

-- 5. VISUAL IDENTITY (Maps to CompetitorVisualIdentity)
create table if not exists public.competitor_visual_identities (
  competitor_id integer primary key references public.competitors(id) on delete cascade,
  website text,
  social_media_summary text,
  logo_mark text,
  logo_url text,
  brand_colors_summary text,
  logo_notes text,
  source_url text,
  verification_status verification_status_enum not null default 'uncertain',
  updated_at timestamptz not null default now()
);

create table if not exists public.competitor_color_swatches (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  hex_code text not null,
  color_name text not null,
  sort_order integer not null default 0
);

create table if not exists public.competitor_social_links (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  platform text not null check (platform in ('website', 'instagram', 'linkedin', 'facebook', 'youtube', 'other')),
  label text not null,
  url text not null,
  unique (competitor_id, url)
);

-- 6. SOURCE DIRECTORY & DOWNLOADABLE PDFS
create table if not exists public.source_directory (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  source_title text not null,
  source_url text not null,
  source_type text not null, -- corporate_site, product_catalog, packaging_page, retailer, aggregator, certifier, trade_news
  ownership source_ownership_enum not null,
  country_language text not null,
  information_available text,
  relevant_categories text,
  publication_date text,
  accessibility_status text not null, -- e.g., 'HTTP 200', 'HTTP 403 Blocked', 'JS-Rendered'
  is_automatable boolean not null default true,
  research_priority research_priority_enum not null default 'medium',
  last_checked_at timestamptz not null default now(),
  unique (competitor_id, source_url)
);

create table if not exists public.source_pdfs (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  source_id uuid references public.source_directory(id) on delete set null,
  document_title text not null,
  pdf_url text not null,
  page_count integer,
  file_size_bytes bigint,
  relevant_sections text,
  publication_date text,
  extracted_summary text,
  last_checked_at timestamptz not null default now(),
  unique (competitor_id, pdf_url)
);

-- 7. UNIFIED CHANGE LOGS ("گزارش تغییرات در هر مورد": هویت بصری، بسته‌بندی، فناوری، محصولات، قیمت‌ها)
create table if not exists public.brand_change_logs (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  run_id uuid references public.scrape_runs(id) on delete set null,
  change_domain change_domain_enum not null,
  period_label text not null, -- matches dashboard 'period', e.g., '2025-Q1', '2026-12-03'
  monitoring_cycle text, -- e.g., 'Weekly-2026-W49' or 'Manual-2026-12-03'
  title text not null,
  details text not null,
  entity_ref text, -- optional SKU slug, policy name, or URL
  previous_value jsonb,
  new_value jsonb,
  source_url text,
  verification_status verification_status_enum not null default 'verified',
  detected_at timestamptz not null default now()
);

create index if not exists idx_source_dir_comp on public.source_directory(competitor_id);
create index if not exists idx_change_logs_comp_domain on public.brand_change_logs(competitor_id, change_domain, detected_at desc);
create index if not exists idx_scrape_runs_started on public.scrape_runs(started_at desc);

-- 8. OPERATOR AUTH CONFIG (Server-side only; RLS enabled with no public read)
create table if not exists public.operator_auth_config (
  id text primary key default 'primary',
  passcode_hash text not null,
  claimed_at timestamptz not null default now()
);
alter table public.operator_auth_config enable row level security;

