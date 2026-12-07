-- ============================================================================
-- Supabase Schema Part 1B: Consumer SKUs, B2B Specs, Packaging, Pricing & Views
-- Prerequisite: Run supabase_schema_part1_core.sql first
-- Date: 2026-12-03
-- ============================================================================

-- 1. CONSUMER RETAIL SKUS (Market-separated; 1 row = 1 distinct SKU)
create table if not exists public.consumer_skus (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  market_country text not null, -- e.g., 'United Kingdom', 'United States', 'Croatia', 'Türkiye', 'Australia'
  brand_line text, -- e.g., 'MOWI', 'Ducktrap', 'Cromaris BIO'
  sku_slug text not null, -- stable unique key per competitor+market, e.g., 'uk-fresh-salmon-fillets-230g'
  product_name text not null,
  product_name_fa text,
  category text, -- e.g., 'Ready to cook', 'Ready to eat', 'Organic', 'Family Value Packs'
  species_common text,
  species_scientific text,
  farmed_or_wild text check (farmed_or_wild in ('farmed', 'wild', 'mixed', 'unknown')),
  product_format text, -- e.g., 'Skin-on fillets', 'Cold-smoked slices', 'Whole gutted'
  fresh_or_frozen text check (fresh_or_frozen in ('fresh', 'frozen', 'chilled_smoked', 'thaw_and_cook', 'unknown')),
  weight_grams numeric(10,2), -- normalized weight in grams (NULL if unavailable)
  original_weight_value numeric(10,2),
  original_weight_unit text, -- 'g', 'oz', 'kg', 'pcs'
  servings_count integer,
  ingredients_text text,
  nutrition_summary text,
  cooking_instructions text,
  origin_text text,
  -- Strict rule: ONLY record packaging/shelf-life explicitly documented for THIS SKU
  explicit_sku_packaging text,
  explicit_shelf_life_days integer,
  certifications text[] not null default '{}',
  gtin_barcode text, -- optional EAN/UPC if verified
  official_product_url text,
  image_url text,
  evidence_excerpt text,
  audit_notes text, -- e.g., template unit typos, weight conflicts
  verification_status verification_status_enum not null default 'uncertain',
  is_active_on_official_site boolean not null default true,
  is_added_in_latest_cycle boolean not null default false,
  added_date text,
  monitoring_cycle text,
  last_run_id uuid references public.scrape_runs(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (competitor_id, market_country, sku_slug)
);

alter table public.consumer_skus
  add column if not exists product_name_fa text,
  add column if not exists image_url text,
  add column if not exists is_added_in_latest_cycle boolean not null default false,
  add column if not exists added_date text,
  add column if not exists monitoring_cycle text;

-- 2. B2B, WHOLESALE, FOODSERVICE & INDUSTRIAL SPECS (Strictly separate from retail SKUs)
create table if not exists public.b2b_product_specs (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  business_segment text not null, -- e.g., 'Trading & Bulk Sales', 'Foodservice', 'Industrial Nutrition'
  spec_name text not null, -- e.g., 'Head-On Gutted (HOG)', 'Fillet Trim A', 'Xalar Salmon Oil'
  species_common text,
  species_scientific text,
  condition_fresh_frozen text,
  size_grade_range text,
  trim_and_cut_specs text,
  shelf_life_fresh_days integer,
  shelf_life_map_days integer,
  shelf_life_frozen_months integer,
  packaging_formats text[] not null default '{}', -- e.g., {'EPS box', 'MAP', 'Master carton 10kg'}
  origins text[] not null default '{}',
  certifications text[] not null default '{}',
  source_url text not null,
  evidence_excerpt text,
  verification_status verification_status_enum not null default 'verified',
  updated_at timestamptz not null default now(),
  unique (competitor_id, business_segment, spec_name)
);

-- 3. PACKAGING OVERVIEW, TYPES & GALLERY (Maps to Dashboard CompetitorPackaging)
create table if not exists public.competitor_packaging_overview (
  competitor_id integer primary key references public.competitors(id) on delete cascade,
  format_summary text,
  design_notes text,
  weight_range_summary text,
  label_specs text[] not null default '{}',
  verification_status verification_status_enum not null default 'uncertain',
  source_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.packaging_types (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  name text not null, -- e.g., 'MAP Single Pack', 'Skin Pack Fillets', 'Cedar Plank Wrap'
  weight_range text,
  description text,
  material_if_documented text, -- ONLY fill if explicitly documented
  image_url text,
  source_url text,
  verification_status verification_status_enum not null default 'verified',
  unique (competitor_id, name)
);

create table if not exists public.brand_media_assets (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  asset_type text not null check (asset_type in ('packaging_gallery', 'logo', 'product_photo', 'brochure_cover')),
  title text not null,
  caption text,
  image_url text not null,
  source_url text
);

-- 4. PACKAGING TECHNOLOGIES (Maps to Dashboard CompetitorPackagingTech)
create table if not exists public.competitor_packaging_tech (
  competitor_id integer primary key references public.competitors(id) on delete cascade,
  technology_summary text,
  shelf_life_summary text,
  chilled_shelf_life text,
  frozen_shelf_life text,
  storage_condition text,
  tray_material text,
  traceability_summary text,
  notes text,
  verification_status verification_status_enum not null default 'uncertain',
  source_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.packaging_technologies (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  name text not null, -- e.g., 'Modified Atmosphere Packaging (MAP)', 'GS1 Digital Link QR Code'
  description text not null,
  source_url text,
  verification_status verification_status_enum not null default 'verified',
  unique (competitor_id, name)
);

-- 5. COMPANY-LEVEL PACKAGING & SUSTAINABILITY POLICIES (Never auto-applied to SKUs)
create table if not exists public.company_packaging_policies (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  policy_title text not null,
  policy_scope text not null, -- e.g., 'Group-wide (Feed, Farming, Sales & Marketing)', 'EU Packaging'
  effective_or_updated_date text,
  target_year integer,
  target_metrics jsonb not null default '{}'::jsonb, -- structured KPIs e.g. EU PPWR thresholds
  summary_text text not null,
  source_url text not null,
  pdf_id uuid references public.source_pdfs(id) on delete set null,
  verification_status verification_status_enum not null default 'verified',
  conflict_note text, -- e.g., '2025 web KPIs vs 2030 PDF KPIs'
  unique (competitor_id, policy_title)
);

-- 6. RETAIL PRICE SNAPSHOTS (Weekly & Manual Price Monitoring + Weight Audit)
create table if not exists public.retail_price_snapshots (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  sku_id uuid references public.consumer_skus(id) on delete set null,
  run_id uuid references public.scrape_runs(id) on delete set null,
  market_country text not null, -- REQUIRED for every price
  currency_code text not null, -- e.g., 'GBP', 'USD', 'EUR', 'TRY', 'AUD', 'SAR'
  retailer_name text not null, -- e.g., 'Asda', 'Tesco', 'Sainsbury''s', 'Target', 'Plodine'
  aggregator_name text, -- e.g., 'Trolley.co.uk', 'Skrtica.hr', 'Akakce.com', NULL if direct
  external_listing_id text, -- e.g., Trolley code 'AUE648', Target TCIN 'A-87517512'
  observed_product_title text not null,
  package_price numeric(12,2), -- NULL if out of stock / unavailable
  regular_or_historical_price numeric(12,2), -- e.g., Trolley 'Usually £8.25' when out of stock or pre-promo price
  loyalty_price numeric(12,2), -- e.g., Nectar £4.50 or Tesco Clubcard £4.00
  loyalty_program_name text,
  in_stock boolean not null default true,
  retailer_reported_weight_grams numeric(10,2),
  official_weight_grams numeric(10,2),
  weight_accuracy_status text not null default 'unverified'
    check (weight_accuracy_status in ('accurate', 'weight_omitted', 'aggregator_unit_error', 'sku_weight_conflict', 'unverified')),
  calculated_price_per_kg numeric(12,2), -- calculated ONLY using verified pack weight
  unit_price_note text,
  source_url text not null,
  observed_at timestamptz not null default now(),
  verification_status verification_status_enum not null default 'uncertain',
  audit_notes text
);

-- 7. NEW PRODUCT LAUNCHES (Maps to Dashboard CompetitorNewProduct)
create table if not exists public.new_product_launches (
  id uuid primary key default gen_random_uuid(),
  competitor_id integer not null references public.competitors(id) on delete cascade,
  sku_id uuid references public.consumer_skus(id) on delete set null,
  name text not null,
  category text,
  market text,
  launch_date text,
  monitoring_cycle text, -- e.g., '2026-W49'
  is_added_in_latest_cycle boolean not null default false,
  notes text,
  image_url text,
  source_url text,
  verification_status verification_status_enum not null default 'verified',
  created_at timestamptz not null default now(),
  unique (competitor_id, name, market)
);

-- 8. INDEXES FOR FAST QUERIES & WEEKLY DIFFING
create index if not exists idx_skus_comp_market on public.consumer_skus(competitor_id, market_country);
create index if not exists idx_b2b_comp on public.b2b_product_specs(competitor_id);
create index if not exists idx_prices_sku_observed on public.retail_price_snapshots(sku_id, retailer_name, observed_at desc);
create index if not exists idx_prices_comp_observed on public.retail_price_snapshots(competitor_id, market_country, observed_at desc);
create index if not exists idx_launches_comp on public.new_product_launches(competitor_id, monitoring_cycle);

-- 9. DASHBOARD VIEWS
-- Latest retail price per SKU + retailer + country (feeds Price Monitor & Competitor cards)
create or replace view public.v_latest_retail_prices as
select distinct on (p.competitor_id, coalesce(p.sku_id::text, p.observed_product_title), p.retailer_name, p.market_country)
  p.id,
  p.competitor_id,
  c.name as competitor_name,
  p.sku_id,
  s.product_name as official_sku_name,
  p.market_country,
  p.currency_code,
  p.retailer_name,
  p.aggregator_name,
  p.external_listing_id,
  p.observed_product_title,
  p.package_price,
  p.regular_or_historical_price,
  p.loyalty_price,
  p.loyalty_program_name,
  p.in_stock,
  p.retailer_reported_weight_grams,
  p.official_weight_grams,
  p.weight_accuracy_status,
  p.calculated_price_per_kg,
  p.source_url,
  p.observed_at,
  p.verification_status,
  p.audit_notes,
  coalesce(s.is_added_in_latest_cycle, false) as is_added_in_latest_cycle,
  s.added_date,
  s.monitoring_cycle
from public.retail_price_snapshots p
join public.competitors c on c.id = p.competitor_id
left join public.consumer_skus s on s.id = p.sku_id
order by p.competitor_id, coalesce(p.sku_id::text, p.observed_product_title), p.retailer_name, p.market_country, p.observed_at desc;

-- Competitor summary view for Selected Competitors Monitoring Dashboard
create or replace view public.v_competitor_dashboard_summary as
select
  c.id,
  c.slug,
  c.name,
  c.country,
  c.category_group,
  c.priority,
  c.review_status,
  c.last_updated,
  count(distinct s.id) filter (where s.is_active_on_official_site) as active_consumer_skus,
  count(distinct s.market_country) filter (where s.is_active_on_official_site) as consumer_markets_count,
  count(distinct b.id) as b2b_specs_count,
  count(distinct lp.id) as latest_price_observations,
  count(distinct cl.id) as total_change_logs
from public.competitors c
left join public.consumer_skus s on s.competitor_id = c.id
left join public.b2b_product_specs b on b.competitor_id = c.id
left join public.v_latest_retail_prices lp on lp.competitor_id = c.id
left join public.brand_change_logs cl on cl.competitor_id = c.id
group by c.id, c.slug, c.name, c.country, c.category_group, c.priority, c.review_status, c.last_updated
order by c.id;

-- 10. ROW LEVEL SECURITY (Public read for dashboard; service_role for scheduled/manual writes)
do $$
declare
  t text;
begin
  foreach t in array array[
    'scrape_runs','competitors','competitor_market_profiles','competitor_visual_identities',
    'competitor_color_swatches','competitor_social_links','source_directory','source_pdfs',
    'brand_change_logs','consumer_skus','b2b_product_specs','competitor_packaging_overview',
    'packaging_types','brand_media_assets','competitor_packaging_tech','packaging_technologies',
    'company_packaging_policies','retail_price_snapshots','new_product_launches'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "Public read access" on public.%I;', t);
    execute format('create policy "Public read access" on public.%I for select using (true);', t);
  end loop;
end $$;

-- 11. EXPLICIT ROLE GRANTS (Prevents PostgreSQL 42501 permission denied)
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, service_role;
grant all privileges on all sequences in schema public to postgres, service_role;
grant select on all tables in schema public to anon, authenticated;
grant select on public.v_latest_retail_prices, public.v_competitor_dashboard_summary to anon, authenticated, service_role;
revoke all on public.operator_auth_config from anon, authenticated;


