-- ============================================================================
-- Phase 1C: Mowi Real Data SQL Seed Test & All 16 Competitors Master Seed
-- Prerequisites:
--   1. supabase_schema_part1_core.sql
--   2. supabase_schema_part2_products_packaging_pricing.sql
-- Date: 2026-12-03
-- Notes: Idempotent (safe to re-run). Separates UK (7 active SKUs), US
--        (19 active SKUs), retail-only SKUs, B2B specs, and corporate policies.
-- ============================================================================

begin;

-- 1. INITIAL SCRAPE / SEED RUN
insert into public.scrape_runs (
  id, trigger_type, status, target_scope, started_at, completed_at,
  brands_processed, skus_updated, prices_captured, changes_detected, triggered_by
) values (
  '00000000-0000-4000-8000-000000000001'::uuid,
  'initial_seed',
  'succeeded',
  'competitor:12',
  '2026-12-03T16:00:00Z',
  '2026-12-03T17:30:00Z',
  1,
  30,
  14,
  7,
  'initial_verified_extraction'
)
on conflict (id) do update set
  status = excluded.status,
  completed_at = excluded.completed_at,
  skus_updated = excluded.skus_updated,
  prices_captured = excluded.prices_captured,
  changes_detected = excluded.changes_detected;

-- 2. ALL 16 COMPETITORS MASTER ROSTER (Waves 1, 2, 3)
insert into public.competitors (
  id, slug, name, legal_name, country, headquarters_address, category_group,
  priority, review_status, note, official_website, logo_url, last_run_id, last_updated
) values
  (1, 'barramundi-group', 'Barramundi Group (Cone Bay)', null, 'سنگاپور، استرالیا، برونئی', null, 'باراماندی', 'اول', 'بررسی نشده', '', null, '/src/assets/logos/comp_1.png', null, null),
  (2, 'humpty-doo-barramundi', 'Humpty Doo Barramundi', null, 'استرالیا', null, 'باراماندی', 'اول', 'بررسی نشده', '', null, '/src/assets/logos/comp_2.png', null, null),
  (3, 'mainstream-aquaculture', 'MainStream Aquaculture', null, 'استرالیا', null, 'باراماندی', 'اول', 'بررسی نشده', '', null, '/src/assets/logos/comp_3.svg', null, null),
  (4, 'robarra', 'Robarra', null, 'استرالیا', null, 'باراماندی', 'اول', 'بررسی نشده', '', null, '/src/assets/logos/comp_4.png', null, null),
  (5, 'australis-aquaculture', 'Australis Aquaculture (The Better Fish)', null, 'ویتنام / آمریکا', null, 'باراماندی', 'اول', 'بررسی نشده', '', null, '/src/assets/logos/comp_5.png', null, null),
  (6, 'tabuk-fisheries', 'Tabuk Fisheries', null, 'عربستان', null, 'باراماندی', 'اول', 'بررسی نشده', '', null, '/src/assets/logos/comp_6.png', null, null),
  (7, 'naqua', 'NAQUA', null, 'عربستان', null, 'باراماندی', 'اول', 'بررسی نشده', 'مرکز تکثیر در حال ساخت', null, '/src/assets/logos/comp_7.jpg', null, null),
  (8, 'cooke-hellas', 'Cooke Hellas', null, 'یونان', null, 'پرورش‌دهنده‌ی مدیترانه', 'دوم', 'بررسی نشده', 'ادغام Nireus، Selonda و Andromeda؛ ارتباط با Avramar نیاز به راستی‌آزمایی دارد', null, '/src/assets/logos/comp_8.png', null, null),
  (9, 'cromaris', 'Cromaris', 'Cromaris d.d.', 'کرواسی', null, 'پرورش‌دهنده‌ی مدیترانه', 'دوم', 'پایلوت اولیه', 'تحقیق پایلوت اولیه انجام شده؛ در انتظار استخراج کامل SKUها و هویت بصری', 'https://cromaris.com', '/src/assets/logos/comp_9.svg', null, null),
  (10, 'kilic-deniz', 'Kılıç Deniz', 'Kılıç Deniz Ürünleri Üretimi İhracat İthalat ve Ticaret A.Ş.', 'ترکیه', null, 'پرورش‌دهنده‌ی مدیترانه', 'دوم', 'پایلوت اولیه', 'تحقیق پایلوت اولیه انجام شده؛ در انتظار تکمیل ساختاریافته', 'https://www.kilicseafood.com', '/src/assets/logos/comp_10.svg', null, null),
  (11, 'gumusdoga', 'Gümüşdoğa', null, 'ترکیه', null, 'پرورش‌دهنده‌ی مدیترانه', 'دوم', 'بررسی نشده', '', null, '/src/assets/logos/comp_11.png', null, null),
  (
    12, 'mowi', 'Mowi', 'Mowi ASA', 'نروژ',
    'Sandviksboder 77AB, 5035 Bergen, Norway',
    'سالمون / بزرگ‌ترین‌های جهان', 'سوم', 'تکمیل‌شده',
    'بزرگ‌ترین تولیدکننده سالمون آتلانتیک جهان (تغییر برند از Marine Harvest به MOWI در ۲۰۱۹)؛ استخراج تاییدشده برای پورتفولیوی مصرفی UK (۷ SKU)، US (۱۹ SKU)، B2B و سیاست‌های بسته‌بندی.',
    'https://mowi.com', '/src/assets/logos/comp_12.svg',
    '00000000-0000-4000-8000-000000000001'::uuid,
    '2026-12-03T17:30:00Z'
  ),
  (13, 'salmar', 'SalMar', null, 'نروژ', null, 'سالمون / بزرگ‌ترین‌های جهان', 'سوم', 'بررسی نشده', '', null, '/src/assets/logos/comp_13.jpg', null, null),
  (14, 'leroy', 'Lerøy', null, 'نروژ', null, 'سالمون / بزرگ‌ترین‌های جهان', 'سوم', 'بررسی نشده', '', null, '/src/assets/logos/comp_14.svg', null, null),
  (15, 'cooke', 'Cooke', null, 'کانادا', null, 'سالمون / بزرگ‌ترین‌های جهان', 'سوم', 'بررسی نشده', '', null, '/src/assets/logos/comp_15.png', null, null),
  (16, 'tassal', 'Tassal', null, 'استرالیا', null, 'سالمون / بزرگ‌ترین‌های جهان', 'سوم', 'بررسی نشده', '', null, '/src/assets/logos/comp_16.png', null, null)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  legal_name = excluded.legal_name,
  country = excluded.country,
  headquarters_address = excluded.headquarters_address,
  category_group = excluded.category_group,
  priority = excluded.priority,
  review_status = excluded.review_status,
  note = excluded.note,
  official_website = excluded.official_website,
  logo_url = excluded.logo_url,
  last_run_id = excluded.last_run_id,
  last_updated = excluded.last_updated,
  updated_at = now();

-- 3. MOWI MARKET PROFILE, SUB-BRANDS, FACILITIES & SWOT
insert into public.competitor_market_profiles (
  competitor_id, sku_count_label, sku_count_note, species, product_cuts,
  online_stores, has_own_online_store, own_store_note,
  annual_volume, market_share, farming_origins, sub_brands, production_facilities,
  target_markets, distribution_countries, channels, certifications,
  sustainability_initiatives, swot_strengths, swot_weaknesses,
  swot_opportunities, swot_threats, verification_status, source_url
) values (
  12,
  '۲۶ محصول رسمی فعال (۷ SKU بریتانیا + ۱۹ SKU آمریکا) + لاین‌های B2B',
  '۷ SKU فعال در پورتال مصرفی بریتانیا (mowisalmon.co.uk)، ۱۹ SKU فعال در پورتال آمریکا (mowisalmon.us)، به‌علاوه SKUهای انحصاری خرده‌فروشی و مشخصات عمده B2B.',
  '[
    {"common": "Atlantic Salmon", "scientific": "Salmo salar"},
    {"common": "Sockeye Salmon", "scientific": "Oncorhynchus nerka", "note": "Observed in US retail listing (Target Cold Smoked Sockeye 4oz)"}
  ]'::jsonb,
  '[
    {"cutType": "Head-On Gutted (HOG) Whole Salmon", "details": "B2B fresh or frozen across multiple size grades"},
    {"cutType": "Fillet Trims A–E", "details": "Pre-rigor/post-rigor skin-on (Trim A–D) and skin-off (Trim E) industrial specs"},
    {"cutType": "Consumer Fresh Fillets & Portions", "details": "UK 230g–240g fillets; US 6oz, 10oz, 12oz, 30oz portions & sides"},
    {"cutType": "Seasoned / Infused & Butter Portions", "details": "UK Infusions & Bistro Butter; US Honey Maple, Bourbon, Garlic Herb, Tuscan Herb, Korean BBQ"},
    {"cutType": "Cedar Plank Portions", "details": "Pre-soaked Western red cedar plank grilling SKUs (US 10oz & 12oz)"},
    {"cutType": "Cold-Smoked Slices & Lightly Smoked", "details": "UK 100g 4-slice packs; US Lightly Smoked 10oz"}
  ]'::jsonb,
  array[
    'Asda (UK)', 'Tesco (UK)', 'Sainsbury''s (UK)', 'Ocado (UK)',
    'Target (US)', 'Trolley.co.uk (UK Price Aggregator)'
  ],
  false,
  'فاقد فروشگاه آنلاین مستقیم با تسویه‌حساب (D2C)؛ وب‌سایت‌های منطقه‌ای فروش را به خرده‌فروشان هدایت می‌کنند.',
  '559,000 tonnes harvest volume (Mowi Annual Report 2025)',
  'بزرگ‌ترین پرورش‌دهنده سالمون آتلانتیک جهان (نیازمند استخراج عدد دقیق سهم بازار از متن PDF گزارش سالانه ۲۰۲۵)',
  'Norway, Scotland, Chile, Canada, Ireland, Faroe Islands, Iceland',
  array['MOWI', 'Ducktrap', 'Supreme Salmon', 'Marine Harvest', 'MOWI Signature', 'Xalar (Mowi Nutrition)'],
  '[
    {"location": "Bergen, Norway", "type": "Global Headquarters"},
    {"location": "Rosyth, Scotland (UK)", "type": "Secondary value-added processing & VSP packaging"},
    {"location": "Norway, Scotland, Chile, Canada, Ireland, Faroe Islands, Iceland", "type": "Integrated breeding, feed, farming & primary processing"},
    {"location": "Global R&D Network", "type": "15 New Product Development (NPD) centers"}
  ]'::jsonb,
  'United Kingdom, United States, Continental Europe, Asia, Global B2B & HoReCa',
  array['United Kingdom', 'United States', 'Norway', 'France', 'Italy', 'Germany', 'Poland', 'Japan', 'China'],
  array['Supermarket Retail', 'Retailer E-commerce', 'HoReCa / Foodservice (MOWI Signature)', 'B2B Bulk & Secondary Processing', 'Industrial Marine Nutrition'],
  array['ASC', 'BAP', 'GLOBALG.A.P.', 'GFSI', 'Soil Association Organic (UK)'],
  array[
    'Mowi Plastic Use & Plastics Waste Management Policy (2030 EU PPWR targets)',
    'ASC site-level transparency dashboard (sea lice & farm audits)',
    'GS1 Digital Link QR code farm-to-plate traceability',
    'Zero-waste byproduct valorization via Mowi Nutrition (Xalar Salmon Oil)'
  ],
  array[
    'مدل کاملاً یکپارچه از ژنتیک و خوراک تا بسته‌بندی مصرفی و تغذیه صنعتی',
    'بزرگ‌ترین مقیاس تولید جهانی سالمون (۵۵۹ هزار تن برداشت در ۲۰۲۵)',
    'شفافیت پیشرفته با داشبورد ASC و کد QR ردیابی GS1 Digital Link روی بسته‌ها'
  ],
  array[
    'ناسازگاری و گپ اطلاعاتی در وب‌سایت‌های منطقه‌ای (مثل نبود عدد وزن در یکی از صفحات US و حذف واحد گرم در ۲ محصول UK)',
    'عدم شفاف‌سازی جنس پلیمر سینی/فیلم و روزهای ماندگاری روی صفحات محصول مصرفی',
    'تفاوت زمان‌بندی اهداف پلاستیک در صفحه وب آمریکا (۲۰۲۵) نسبت به سند رسمی سیاست پلاستیک (۲۰۳۰)'
  ],
  array[
    'توسعه لاین‌های آماده طبخ و ارزش‌افزوده (Cedar Plank، طعم‌های آسیایی و کره طعم‌دار)',
    'یکپارچه‌سازی بسته‌بندی تک‌پلیمری مطابق قانون PPWR اروپا تا ۲۰۳۰',
    'گسترش فروش HoReCa گواهی‌شده با لاین MOWI Signature'
  ],
  array[
    'ریسک‌های زیستی قفس‌های دریایی و مقررات زیست‌محیطی در کشورهای پرورشی',
    'خطای تجمیع‌کننده‌های قیمت خرده‌فروشی (مانند Trolley) که قیمت واحد مصرف‌کننده را اشتباه نمایش می‌دهند',
    'محدودیت‌های ضدربات خرده‌فروشان برای رصد خودکار قیمت (HTTP 403 در Tesco)'
  ],
  'verified',
  'https://mowi.com/wp-content/uploads/2025/05/Mowi-Annual-Report-2025.pdf'
)
on conflict (competitor_id) do update set
  sku_count_label = excluded.sku_count_label,
  sku_count_note = excluded.sku_count_note,
  species = excluded.species,
  product_cuts = excluded.product_cuts,
  online_stores = excluded.online_stores,
  annual_volume = excluded.annual_volume,
  sub_brands = excluded.sub_brands,
  production_facilities = excluded.production_facilities,
  certifications = excluded.certifications,
  sustainability_initiatives = excluded.sustainability_initiatives,
  swot_strengths = excluded.swot_strengths,
  swot_weaknesses = excluded.swot_weaknesses,
  swot_opportunities = excluded.swot_opportunities,
  swot_threats = excluded.swot_threats,
  verification_status = excluded.verification_status,
  source_url = excluded.source_url,
  updated_at = now();

-- 4. MOWI VISUAL IDENTITY, SWATCHES & SOCIAL LINKS
insert into public.competitor_visual_identities (
  competitor_id, website, social_media_summary, logo_mark, logo_url,
  brand_colors_summary, logo_notes, source_url, verification_status
) values (
  12,
  'https://mowi.com',
  'Instagram (@mowisalmon) · LinkedIn (Mowi) · پورتال‌های مصرف‌کننده (mowisalmon.co.uk / mowisalmon.us)',
  'MOWI',
  '/src/assets/logos/comp_12.svg',
  'مشکی اصلی (#000000)، ذغالی برند (#2C2A29)، سفید شفاف (#FFFFFF)، مرجانی سالمون (#FF6F4A) و آبی اقیانوسی (#0B4F6C)',
  'لوگوتایپ مدرن sans-serif با نماد امگا (Ω) درون حرف O؛ تغییر هویت از Marine Harvest به MOWI در ۲۰۱۹ و بازطراحی بسته‌بندی آمریکا در SENA.',
  'https://mowi.com/products/brand-portfolio/',
  'verified'
)
on conflict (competitor_id) do update set
  brand_colors_summary = excluded.brand_colors_summary,
  logo_notes = excluded.logo_notes,
  source_url = excluded.source_url,
  verification_status = excluded.verification_status,
  updated_at = now();

delete from public.competitor_color_swatches where competitor_id = 12;
insert into public.competitor_color_swatches (competitor_id, hex_code, color_name, sort_order) values
  (12, '#000000', 'مشکی اصلی', 1),
  (12, '#2C2A29', 'ذغالی برند', 2),
  (12, '#FFFFFF', 'سفید شفاف', 3),
  (12, '#FF6F4A', 'نارنجی سالمون', 4),
  (12, '#0B4F6C', 'آبی اقیانوسی', 5);

insert into public.competitor_social_links (competitor_id, platform, label, url) values
  (12, 'website', 'وب‌سایت جهانی Mowi', 'https://mowi.com'),
  (12, 'website', 'پورتال مصرف‌کننده بریتانیا', 'https://mowisalmon.co.uk/products/'),
  (12, 'website', 'پورتال مصرف‌کننده آمریکا', 'https://mowisalmon.us/products/'),
  (12, 'instagram', 'Instagram (@mowisalmon)', 'https://www.instagram.com/mowisalmon/'),
  (12, 'linkedin', 'LinkedIn (Mowi)', 'https://www.linkedin.com/company/mowi/')
on conflict (competitor_id, url) do nothing;

-- 5. SOURCE DIRECTORY (All 29 Mowi Verified Sources)
insert into public.source_directory (
  competitor_id, source_title, source_url, source_type, ownership,
  country_language, information_available, relevant_categories,
  publication_date, accessibility_status, is_automatable, research_priority
) values
  (12, 'Mowi Global Corporate Website', 'https://mowi.com/', 'corporate_site', 'official', 'Global / Norway (English)', 'Corporate overview, value chain positioning, navigation to regional portals', 'All Atlantic salmon & seafood operations', '2026', 'HTTP 200', true, 'high'),
  (12, 'Our Structure | Mowi Operation Areas & Business Model', 'https://mowi.com/about-us/our-structure/', 'company_profile', 'official', 'Global / Norway (English)', 'Business unit breakdown (Breed, Feed, Farming, Sales & Marketing, R&D)', 'Feed, farming, processing', null, 'HTTP 200', true, 'high'),
  (12, 'Mowi Global Presence: Our Locations Around the World', 'https://mowi.com/about-us/global-presence/', 'company_profile', 'official', 'Global (English)', 'Regional subsidiaries, farming countries, local office portals', 'All regional business units', null, 'HTTP 200', true, 'high'),
  (12, 'Contact | Mowi ASA', 'https://mowi.com/contact/', 'company_profile', 'official', 'Norway (English)', 'Bergen HQ street/postal address, phone, email, press/wholesale contacts', 'Fresh whole fish, fillets, corporate media', null, 'HTTP 200', true, 'medium'),
  (12, 'Premium Quality Salmon Products & Sustainable Seafood', 'https://mowi.com/products/', 'product_catalog', 'official', 'Global (English)', 'Product strategy overview and links to consumer, bulk, and innovation pages', 'All Mowi seafood categories', null, 'HTTP 200', true, 'high'),
  (12, 'Mowi Value Added Seafood Products & Innovative Recipes', 'https://mowi.com/products/value-added-products/', 'product_catalog', 'official', 'Global (English)', 'Secondary processing overview (patties, burgers, breaded, sushi, gravad)', 'Ready-to-eat, ready-to-cook, B2B value-added', null, 'HTTP 200', true, 'high'),
  (12, 'Mowi Brand Portfolio | Our Global Seafood Brands', 'https://mowi.com/products/brand-portfolio/', 'product_catalog', 'official', 'Global (English)', 'Mowi-owned consumer brands (MOWI, Ducktrap, Supreme Salmon, Marine Harvest)', 'Consumer branded retail lines', null, 'HTTP 200', true, 'high'),
  (12, 'Product Innovation in Sustainable Salmon', 'https://mowi.com/products/product-innovation/', 'product_catalog', 'official', 'Global (English)', 'R&D scale, 15 new product centers, innovation pipeline metrics', 'Value-added & new product launches', null, 'HTTP 200', true, 'medium'),
  (12, 'Premium Salmon Trading & Bulk Sales', 'https://mowi.com/products/trading-bulk-sales/', 'b2b_catalog', 'official', 'Global (English)', 'B2B specifications including HOG and fillet trim grades (Trim A–E)', 'Wholesale, HoReCa, industrial cuts', null, 'HTTP 200', true, 'high'),
  (12, 'Mowi Traceability: Full Transparency from Egg to Plate', 'https://mowi.com/products/traceability/', 'packaging_page', 'official', 'Global (English)', 'Consumer QR-code traceability system from egg strain to pack date', 'Branded MOWI retail packs', null, 'HTTP 200', true, 'high'),
  (12, 'Premium Salmon Products & Cuts — MOWI Salmon UK', 'https://mowisalmon.co.uk/products/', 'product_catalog', 'official', 'United Kingdom (English)', '7 UK retail SKUs, weights, nutrition, ingredients, servings', 'UK chilled fresh, smoked, organic & infused salmon', null, 'HTTP 200', true, 'high'),
  (12, 'Premium Salmon Cuts & Products — MOWI Salmon USA', 'https://mowisalmon.us/products/', 'product_catalog', 'official', 'United States (English)', '19 US retail SKUs, weights, ingredients, BAP credentials', 'US fresh portions, planks, family packs, smoked', null, 'HTTP 200', true, 'high'),
  (12, 'Products — Mowi Nutrition', 'https://mowinutrition.com/products', 'b2b_catalog', 'official', 'Norway / Global (English)', 'Xalar salmon oil & marine protein meal for food, pet & aquafeed', 'Industrial salmon oil & meal ingredients', null, 'HTTP 200', true, 'low'),
  (12, 'Plastics — Mowi USA Commitments & Actions', 'https://mowi.com/us/sustainability/commitments/plastics/', 'packaging_page', 'official', 'United States / Global (English)', 'Plastic reduction strategy, 2025 targets, ONE Mowi design procedure', 'All plastic consumer & industrial packaging', null, 'HTTP 200', true, 'high'),
  (12, 'Mowi ESG Library | Sustainability Policies & Reports', 'https://mowi.com/sustainability/policies/', 'packaging_page', 'official', 'Global (English)', 'Links to downloadable PDF policies (Plastics, Waste, Food Safety, Governance)', 'Corporate ESG, packaging & food safety policies', '2025–2026', 'HTTP 200', true, 'high'),
  (12, 'Our Certifications — Mowi USA', 'https://mowi.com/us/sustainability/certifications/', 'certifier', 'official', 'United States / Global (English)', 'Farming & processing certifications (ASC, BAP, GLOBALG.A.P., GFSI)', 'Global farming & processing sites', null, 'HTTP 200', true, 'high'),
  (12, 'ASC Dashboard — Mowi USA', 'https://mowi.com/us/sustainability/asc-dashboard/', 'certifier', 'official', 'Global / US (English)', 'Public farm-level ASC certificates, sea lice metrics, site audits', 'Farmed salmon sites (6 regions)', 'Live', 'HTTP 200', true, 'medium'),
  (12, 'Mowi Investor Reports: Annual and Quarterly Financials', 'https://mowi.com/investors/reports/', 'corporate_site', 'official', 'Norway / Global (English)', 'Quarterly (Q1–Q3 2026) and annual integrated reports', 'Corporate & divisional performance', '2026', 'HTTP 200', true, 'high'),
  (12, 'News Archives — Mowi Company Website', 'https://mowi.com/news/', 'corporate_site', 'official', 'Global (English)', 'Press releases covering earnings, sustainability & product milestones', 'Corporate & regional operations', '2026-11', 'HTTP 200', true, 'medium'),
  (12, 'DS Smith Case Study: Working with Mowi', 'https://www.dssmith.com/media/our-stories/2020/9/mowi', 'packaging_page', 'third_party', 'Global / Europe (English)', 'Corrugated cardboard secondary packaging optimization for salmon', 'Transit & corrugated salmon packaging', '2020-09', 'HTTP 200', true, 'medium'),
  (12, 'Digimarc Case Study: Mowi', 'https://www.digimarc.com/resources/case-studies/mowi', 'packaging_page', 'third_party', 'Global (English)', 'Implementation of GS1 Digital Link QR codes on Mowi retail packs', 'Branded retail consumer packs', null, 'HTTP 200', true, 'high'),
  (12, 'SeafoodSource: Mowi US Subsidiary Unveils New Packaging at SENA', 'https://www.seafoodsource.com/news/foodservice-retail/mowi-s-us-subsidiary-unveils-new-packaging-at-sena', 'trade_news', 'third_party', 'United States (English)', 'Americas packaging redesign across MOWI, Ducktrap & Marine Harvest', 'US retail & smoked salmon packaging', null, 'HTTP 200', true, 'high'),
  (12, 'ASC News: Responsible Salmon Reinvented for Chefs — MOWI Signature', 'https://us.asc-aqua.org/news/responsible-salmon-reinvented-for-chefs-mowi-signature-brings-more-asc-certified-salmon-to-foodservice-nationwide/', 'certifier', 'third_party', 'United States (English)', 'Details on MOWI Signature ASC-certified Norwegian/Scottish foodservice line', 'Foodservice / HoReCa salmon', null, 'HTTP 200', true, 'medium'),
  (12, 'Mowi Superior Scottish Salmon Fillets (230g) — Trolley.co.uk', 'https://www.trolley.co.uk/product/mowi-scottish-salmon-fillets/AUE648', 'aggregator', 'third_party', 'United Kingdom (English)', 'UK supermarket prices (Asda, Tesco, Sainsbury''s / Nectar)', 'UK fresh salmon fillets 230g', '2026-12-03', 'HTTP 200', true, 'high'),
  (12, 'Mowi Scottish Smoked Salmon Slices — Trolley.co.uk', 'https://www.trolley.co.uk/product/mowi-scottish-smoked-salmon/KLS922', 'aggregator', 'third_party', 'United Kingdom (English)', 'UK supermarket prices (Asda, Tesco, Sainsbury''s); 4x100g unit bug flagged', 'UK cold-smoked salmon slices 100g', '2026-12-03', 'HTTP 200', true, 'high'),
  (12, 'MOWI Atlantic Salmon Portion on Cedar Plank (10oz) — Target', 'https://www.target.com/p/mowi-fresh-atlantic-salmon-portion-on-cedar-plank-10oz/-/A-87985886', 'retailer', 'third_party', 'United States (English)', 'US retail SKU listing (client-rendered price)', 'US ready-to-cook cedar plank', '2026-12-03', 'JS-Rendered (Price omitted in SSR HTML)', false, 'medium'),
  (12, 'Mowi Scottish Salmon Fillets — Tesco', 'https://www.tesco.com/shop/en-GB/products/310136817', 'retailer', 'third_party', 'United Kingdom (English)', 'UK supermarket listing (blocked for automated fetch)', 'UK fresh salmon fillets', null, 'HTTP 403 Forbidden', false, 'low'),
  (12, 'MOWI ASC Scottish Salmon Fillets — Ocado', 'https://www.ocado.com/products/mowi-asc-scottish-salmon-fillets/576902011', 'retailer', 'third_party', 'United Kingdom (English)', 'UK online supermarket listing (anti-bot challenge)', 'UK fresh ASC salmon fillets', null, 'HTTP 202 Empty / Anti-bot', false, 'low'),
  (12, 'Lan Handling Case Study: Mowi Scotland (Rosyth)', 'https://lanhandling.com/projects/mowi-scotland/', 'packaging_page', 'third_party', 'UK / Netherlands (English)', 'Indexed reference to VSP automation at Rosyth processing plant', 'VSP retail trays (Scotland)', null, 'Connection closed by remote host', false, 'low')
on conflict (competitor_id, source_url) do update set
  accessibility_status = excluded.accessibility_status,
  is_automatable = excluded.is_automatable,
  last_checked_at = now();

-- 6. DOWNLOADABLE OFFICIAL PDFS (6 PDFs)
insert into public.source_pdfs (
  competitor_id, document_title, pdf_url, page_count, file_size_bytes,
  relevant_sections, publication_date, extracted_summary
) values
  (12, 'Mowi Annual Report 2025', 'https://mowi.com/wp-content/uploads/2025/05/Mowi-Annual-Report-2025.pdf', 268, 14460000, 'Integrated value chain, Consumer Products division, ESG & packaging recyclability KPIs', '2026-03', 'Harvest volume 559,000 tonnes; monomaterial & PPWR packaging tracking; Consumer Products overview.'),
  (12, 'Mowi Q3 2026 Financial Report', 'https://mowi.com/wp-content/uploads/2026/05/Mowi_Q3_2026_Report.pdf', null, 7580000, 'Latest 2026 harvest volumes, Consumer Products divisional performance', '2026', 'HTTP 200 verified Q3 2026 operational & financial report.'),
  (12, 'Mowi Integrated Annual Report 2022', 'https://mowi.com/wp-content/uploads/2023/03/Mowi-Integrated-Annual-Report-2022.pdf', null, 11290000, 'Historical baseline for packaging targets and plastic waste disclosures', '2023-03', 'HTTP 200 verified historical sustainability baseline.'),
  (12, 'Mowi Plastic Policy (Mar 2025)', 'https://mowi.com/wp-content/uploads/2025/03/Mowi-Plastic-Policy.pdf', 3, null, 'Section 6 (Targets & KPIs), EU PPWR compliance, recycled content thresholds', '2025-03-25', 'By 2030: 100% EU PPWR compliance (>70% recyclability grade; >30% contact-sensitive PET recycled content; Grade A/B for Mowi branded packs).'),
  (12, 'Mowi Sustainability Governance Policy (Mar 2026)', 'https://mowi.com/wp-content/uploads/2026/03/Mowi-Sustainability-Governance-Policy.pdf', 5, null, 'Board and executive ESG governance framework', '2026-03', 'Defines board and executive sustainability oversight and reporting responsibilities.'),
  (12, 'Mowi Value Chain Overview Brochure', 'https://mowi.com/wp-content/themes/mowicorp/img/MOWI-VALUE-CHAIN.pdf', 8, null, 'Our Unique Breed, Full Traceability, Driving Efficiency, Leading the Blue Revolution', null, 'End-to-end corporate value chain from genetics and feed to consumer retail.')
on conflict (competitor_id, pdf_url) do update set
  page_count = excluded.page_count,
  extracted_summary = excluded.extracted_summary,
  last_checked_at = now();

-- 7. CONSUMER RETAIL SKUS (Market-Separated: 7 Active UK + 19 Active US + 4 Retail-Only/Conflict)
insert into public.consumer_skus (
  competitor_id, market_country, brand_line, sku_slug, product_name, category,
  species_common, species_scientific, farmed_or_wild, product_format, fresh_or_frozen,
  weight_grams, original_weight_value, original_weight_unit, servings_count,
  ingredients_text, nutrition_summary, cooking_instructions, origin_text,
  explicit_sku_packaging, explicit_shelf_life_days, certifications,
  official_product_url, image_url, evidence_excerpt, audit_notes,
  verification_status, is_active_on_official_site, last_run_id
) values
  -- === UNITED KINGDOM (7 Active Official SKUs from mowisalmon.co.uk/products/) ===
  (12, 'United Kingdom', 'MOWI', 'uk-fresh-salmon-fillets-230g', 'MOWI Award Winning Fresh Salmon Fillets', 'Ready to cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Skin-on chef''s cut fillets (2 portions)', 'fresh', 230, 230, 'g', 2, '100% Scottish Salmon (Salmo salar) (Fish)', 'Official UK nutrition table present for 230g pack', null, 'West Coast of Scotland', null, null, array['ASC', 'Great Taste Award'], 'https://mowisalmon.co.uk/products/fresh-salmon-fillets/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000770-MOI-061025.png', '230 g Net Weight / 2 Servings; tray/film resin and shelf life not stated on official SKU page.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United Kingdom', 'MOWI', 'uk-bistro-lemon-herb-butter-240g', 'MOWI Bistro Salmon Fillets with Lemon & Herb Butter', 'Ready to cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Salmon fillets with lemon & herb butter', 'fresh', 240, 240, 'g', 2, 'Salmon (Salmo salar) (82%), Lemon & Herb Butter (9% — Butter [Milk], Lemon Zest, Parsley, Salt, Basil, Lemon Juice, Corn Flour, Black Pepper), Water, Salt, Acidity Regulators, Dextrose, Stabiliser, Bay Leaf, Lemon Extract/Oil', 'Official UK nutrition table present for 240g pack', 'Oven tips: "Remove all packaging"', 'West Coast of Scotland', 'States "Remove all packaging" under oven tips; polymer and shelf life not stated.', null, array['ASC'], 'https://mowisalmon.co.uk/products/bistro-salmon-fillets-with-lemon-herb-butter/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2024/01/5055946001432_T1-e1721125297435.png', '240 g Net Weight / 2 Servings.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United Kingdom', 'MOWI', 'uk-infusions-garlic-herb-220g', 'MOWI Garlic & Herb Salmon Infusions', 'Ready to cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned/infused salmon fillets', 'fresh', 220, 220, 'g', 2, 'Salmon (Salmo salar) (89%), Water, Demerara Sugar, Salt, Dried Glucose Syrup, Acidity Regulators, Roasted Garlic Powder, Garlic Extract, Cornflour, Dextrose, Stabilisers, Guar Gum, Onion Powder, Garlic Granules, Rosemary, Lemon Fibre, Citric Acid, Parsley', '220g derived from official nutrition/2-serving panel', 'Includes "Microwave from chilled 750 watt" tip', 'West Coast of Scotland', null, null, array['ASC'], 'https://mowisalmon.co.uk/products/salmon-infusions-garlic-herb/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001685-MOWI-Infusions-GARLIC-HERB-MOI.png', 'Official page displays "220 Net Weight" without "g" unit.', 'Template typo flagged: unit "g" omitted on official UK page.', 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United Kingdom', 'MOWI', 'uk-infusions-ginger-chilli-lime-220g', 'MOWI Ginger, Chilli & Lime Salmon Infusions', 'Ready to cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned/infused salmon fillets', 'fresh', 220, 220, 'g', 2, 'Salmon (Salmo salar) (86%), Water, Sugar, Red Pepper, Dextrose, Salt, Dried Garlic, Dried Onion, Chilli Powder, Ground Ginger, Pepper, Acidity Regulators, Lemon Peel, Parsley, Stabiliser, Citric Acid, Lemon Fibre, Natural Flavourings (Ginger, Lime, Chilli, Lemon), Ascorbic Acid', '220g derived from official nutrition/2-serving panel', null, 'West Coast of Scotland', null, null, array['ASC'], 'https://mowisalmon.co.uk/products/salmon-infusions-ginger-chilli-lime/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001708-MOWI-Infusions-Ginger-Chilli-Lime-MOI.png', 'Official page displays "220 Net Weight" without "g" unit.', 'Template typo flagged: unit "g" omitted on official UK page.', 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United Kingdom', 'MOWI', 'uk-medium-smoked-slices-100g', 'MOWI Medium Smoked Salmon Slices', 'Ready to eat', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Cold-smoked slices (oak-smoked, never frozen)', 'chilled_smoked', 100, 100, 'g', 4, 'Scottish Salmon (Salmo salar) (Fish) (97%), Sea Salt, Sugar', '100g pack / 4 servings (4 slices)', 'Ready to eat', 'Scotland', 'Official page notes "each slice is so easy to peel from the pack" and "four slices of smoked salmon in each of our packs".', null, array['ASC'], 'https://mowisalmon.co.uk/products/rich-smoked-salmon-slices/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000855_MOI-July-24-2026-at-08.52-v2.jpg', '100g Net Weight (4 slices). Trolley incorrectly parses this as 4 x 100g.', 'Used to audit Trolley KLS922 4x100g weight bug.', 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United Kingdom', 'MOWI', 'uk-organic-salmon-fillets-240g', 'MOWI Organic Salmon Fillets', 'Organic', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Organic salmon fillets', 'fresh', 240, 240, 'g', 2, '100% Scottish Organic Salmon (Salmo salar) (Fish)', '240g pack / 2 servings', null, 'Scotland (Organic)', null, null, array['Organic', 'Soil Association Organic'], 'https://mowisalmon.co.uk/products/organic-salmon-fillets/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/MOWI-20240715-18-Organic-Fillet-Optimised-Pack-e1756806250395.png', '240 g Net Weight / 2 Servings.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United Kingdom', 'MOWI', 'uk-organic-smoked-slices-100g', 'MOWI Organic Smoked Salmon Slices', 'Organic', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Organic cold-smoked salmon slices', 'chilled_smoked', 100, 100, 'g', 4, 'Scottish Salmon (Salmo salar) (Fish) (97%), Sea Salt, Permitted non-organic ingredient', '100g pack / 4 servings', 'Ready to eat', 'Scotland (Organic)', null, null, array['Organic', 'Soil Association Organic'], 'https://mowisalmon.co.uk/products/organic-smoked-salmon-slices/', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946001104_T1.png', '100 g Net Weight / 4 Servings.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),

  -- === UNITED STATES (19 Active Official SKUs from mowisalmon.us/products/) ===
  -- Single Portions (5 SKUs - Fresh Never Frozen FNF)
  (12, 'United States', 'MOWI', 'us-single-plain-6oz', 'MOWI Atlantic Salmon Plain 6oz', 'Single Portions', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Single-serve portion', 'fresh', 170.10, 6, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed)', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "conveniently packaged" & "Remove all packaging"; resin/shelf life not stated.', null, array['BAP'], 'https://mowisalmon.us/products/mowi-single-portions/mowi-atlantic-salmon-single-serve-6oz-portion-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Plain_FNF_FW_6oz.png', '6 oz (~170g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-single-garlic-herb-butter-6oz', 'MOWI Atlantic Salmon Garlic Herb Butter 6oz', 'Single Portions', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Single-serve portion with compound butter', 'fresh', 170.10, 6, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), salted butter, garlic, sugar, lime/lemon juices, jalapeño, cornstarch, habanero sauce, parsley, orange extract', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-single-portions/mowi-atlantic-salmon-garlic-herb-butter-6oz/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MOWI-6oz-portion-garlic-herb-butter-1-e1747073145820.jpg', '6 oz (~170g); portions badge omitted on page.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-single-honey-maple-6oz', 'MOWI Atlantic Salmon Honey Maple 6oz', 'Single Portions', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned single-serve portion', 'fresh', 170.10, 6, 'oz', 1, 'Atlantic Salmon (Salmo salar), color added through feed, honey maple seasoning (sugar, salt, dry honey, natural flavors, spices, maple sugar, caramel color, silicon dioxide)', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-single-portions/mowi-atlantic-salmon-honey-maple-single-serve-6oz-portion-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_HoneyMaple_FNF_FW_6oz.png', '6 oz (~170g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-single-sweet-bourbon-6oz', 'MOWI Atlantic Salmon Sweet Bourbon 6oz', 'Single Portions', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned single-serve portion', 'fresh', 170.10, 6, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), sweet bourbon seasoning (salt, demerara sugar, onion, garlic, tomato powder, paprika, molasses powder, spices, natural smoke/grill flavors, silicon dioxide)', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-single-portions/mowi-atlantic-salmon-sweet-bourbon-6oz-single-serve-portion-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_SweetBourbon_FNF_FW_6oz.png', '6 oz (~170g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-single-tuscan-herb-6oz', 'MOWI Atlantic Salmon Tuscan Herb 6oz', 'Single Portions', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned single-serve portion', 'fresh', 170.10, 6, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), dehydrated vegetables (garlic, red/green bell peppers, onion, green onion), sea salt, spices, dehydrated lemon peel, demerara sugar', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-single-portions/mowi-atlantic-salmon-tuscan-herb-style-6oz-single-serve-portion-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_TuscanHerb_FNF_FW_6oz.png', '6 oz (~170g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),

  -- Ready-to-Cook & Lightly Smoked (11 SKUs)
  (12, 'United States', 'MOWI', 'us-rtc-plain-12oz-2pack', 'MOWI Atlantic Salmon Plain 2 Portions (12oz)', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', '2-pack portions', 'fresh', 340.19, 12, 'oz', 2, 'Atlantic Salmon (Salmo salar) (color added through feed)', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-portions-12oz-2-pack-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_Portions_Plain_SkinOn_FNF_FW_2x6oz.png', '12 oz (~340g) / 2 Portions.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-garlic-herb-butter-12oz', 'MOWI Garlic Herb Butter Atlantic Salmon Portion 12oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Portion with garlic herb butter', 'fresh', 340.19, 12, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), salted butter, garlic, lime/lemon juices, jalapeño, habanero, parsley, orange extract', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Conveniently packaged" / "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-garlic-herb-butter-12oz-portion/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Butter_GarlicHerb_FNF_FW_12oz.jpg', '12 oz (~340g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-honey-maple-12oz', 'MOWI Honey Maple Atlantic Salmon Portion 12oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned portion', 'fresh', 340.19, 12, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), honey maple seasoning', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-honey-maple-12oz-portion/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_Portion_AtlSalmon_HoneyMaple_FNF_FW_12oz.png', '12 oz (~340g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-sweet-bourbon-12oz', 'MOWI Sweet Bourbon Flavored Atlantic Salmon Portion 12oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned portion', 'fresh', 340.19, 12, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), sweet bourbon seasoning', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-sweet-bourbon-12oz-portion/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_SweetBourbon_FNF_FW_12oz.jpg', '12 oz (~340g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-tuscan-herb-12oz', 'MOWI Tuscan Herb Atlantic Salmon Portion 12oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned portion', 'fresh', 340.19, 12, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), dehydrated vegetable blend (garlic, bell peppers, onion, green onion), sea salt, spices, lemon peel, demerara sugar', null, 'Remove all packaging before cooking', 'Chile, Canada, or Norway', 'States "Remove all packaging".', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-essential-tuscan-herb-portion-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_TuscanHerb_FNF_FW_12oz.png', '12 oz (~340g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-cedar-plank-12oz', 'MOWI Atlantic Salmon Portion on Cedar Plank 12oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Grilling portion on cedar plank', 'fresh', 340.19, 12, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed)', null, 'Grill on included pre-soaked cedar plank', 'Chile, Canada, or Norway', 'Explicit SKU packaging: comes with a pre-soaked Western red cedar plank, ideal for grilling.', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-portionon-a-plank/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_CedarPlank_Plain_FNF_FW_12oz.png', '12 oz (~340g) on official site.', 'Weight conflict flagged against Target A-87985886 (which sells a 10oz plain Cedar Plank SKU).', 'conflicting', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-sweet-bourbon-plank-10oz', 'MOWI Sweet Bourbon Flavored Atlantic Salmon Portion on a Plank 10oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Grilling portion on cedar plank', 'thaw_and_cook', 283.50, 10, 'oz', 1, 'Atlantic Salmon (Salmo salar) (color added through feed), sweet bourbon seasoning', null, 'Thaw before cooking. Remove all packaging. Leave fish on pre-soaked Cedar Plank.', null, 'Explicit SKU packaging: comes on a pre-soaked Cedar Plank.', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-sweet-bourbon-flavored-atlantic-salmon-portion-on-a-plank-10oz/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_358680_AtlSalmonPortion_SweetBourbon_CedarPlank_FZ_FW_10oz_FRONT.png', '10 oz (~283.5g) / 1 Portion.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-skin-on-10oz', 'MOWI Atlantic Salmon Skin-On 10oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Skin-on portions (2 portions)', 'thaw_and_cook', 283.50, 10, 'oz', 2, null, null, 'Thaw before cooking. Remove all packaging.', null, null, null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-skin-on-10oz/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358681_AtlSalmonPortions_SkinOn_FZ_FW_2x5oz_FRONT.png', '10 oz (~283.5g) / 2 Portions; frozen FZ packshot with Thaw before cooking instruction.', 'Partial spec on mowisalmon.us.', 'uncertain', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-korean-bbq-10oz', 'MOWI Korean BBQ Style Atlantic Salmon Portions 10oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned portions (2 x 5oz)', 'thaw_and_cook', 283.50, 10, 'oz', 2, 'Atlantic Salmon (Salmo salar) (color added through feed), spice, sea salt, dehydrated garlic, onion, paprika color, soybean oil, silicon dioxide', null, 'Thaw before cooking. Remove all packaging.', null, 'States "Thaw before cooking. Remove all packaging."', null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-korean-bbq-style-atlantic-salmon-portions-10oz/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358690_AtlSalmonPortions_KoreanBBQ_FZ_FW_2x5oz_FRONT.png', '10 oz (~283.5g) / 2 Portions (5 oz each).', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-tuscan-herb-10oz', 'MOWI Tuscan Herb Style Atlantic Salmon 10oz', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned portions (2 portions)', 'thaw_and_cook', 283.50, 10, 'oz', 2, null, null, 'Thaw before cooking. Remove all packaging.', null, null, null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-tuscan-herb-style-atlantic-salmon-10oz/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_357877_AtlSalmonPortions_TuscanHerb_FZ_FW_2x5oz_FRONT.png', '10 oz (~283.5g) / 2 Portions; frozen FZ packshot with Thaw before cooking instruction.', 'Partial spec in extracted snippet.', 'uncertain', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-rtc-lightly-smoked-10oz', 'MOWI Lightly Smoked Atlantic Salmon 2 Portions', 'Ready-to-Cook', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Lightly smoked portions (2 portions)', 'chilled_smoked', 283.50, 10, 'oz', 2, 'Atlantic Salmon (Salmo salar) (color added through feed), salt', null, null, 'Chile, Canada, or Norway', null, null, array['BAP'], 'https://mowisalmon.us/products/mowi-ready-to-cook/ightly-smoked/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/07/MW_TGT_AtlSalmon_Portions_LightlySmoked_SkinOn_PF_FW_2x5oz_Front_Clear-1.png', '10 oz (~283.5g) / 2 Portions (Note: official URL slug omits "l" in lightly-smoked).', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),

  -- Family Value Packs (3 SKUs)
  (12, 'United States', 'MOWI', 'us-family-portions-30oz-6pack', 'MOWI Atlantic Salmon Portions 30oz (6 portions)', 'Family Value Packs', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Family pack portions (6 portions)', 'fresh', 850.49, 30, 'oz', 6, 'Atlantic Salmon (Salmo salar) (color added through feed)', null, null, 'Chile, Canada, or Norway', null, null, array['BAP'], 'https://mowisalmon.us/products/family-value-packs/mowi-atlantic-salmon-portions-30oz-6-pack-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portions_Plain_FNF_FW_6x5oz-pack.png', '30 oz (~850.5g) / 6 Portions.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-family-salmon-side-30oz', 'MOWI Atlantic Salmon Side 30oz', 'Family Value Packs', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Whole trimmed side', 'fresh', 850.49, 30, 'oz', null, 'Atlantic Salmon (Salmo salar), color added through feed', null, null, 'Chile, Canada, or Norway', null, null, array['BAP'], 'https://mowisalmon.us/products/family-value-packs/mowi-essential-salmon-side-30oz-bap/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Plain_FNF_FW_30oz-side.png', '30 oz (~850.5g) in title; weight badge omitted in body.', null, 'verified', true, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-family-scottish-4pack', 'MOWI Scottish Atlantic Salmon Portions 4 pack', 'Family Value Packs', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Family pack (4 portions)', 'fresh', null, null, 'oz', 4, null, 'Nutrition panel shows 4 oz (113 g) serving', null, 'Scotland (implied in title)', null, null, array[]::text[], 'https://mowisalmon.us/products/family-value-packs/mowi-scottish-atlantic-salmon-portions-4-pack/', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/11/MW_357669_Scottish_AtlSalmonPortions_FamilyPack_FNF_CW_FRONT.png', 'Full pack net weight and ingredients missing on official US page.', 'Incomplete official page flagged.', 'uncertain', true, '00000000-0000-4000-8000-000000000001'::uuid),

  -- === RETAIL-ONLY / LEGACY / CONFLICT SKUs (Absent from active official product navigation) ===
  (12, 'United Kingdom', 'MOWI', 'uk-retail-piri-piri-slow-roast', 'Mowi 2 Piri Piri Superior Scottish Slow Roast Salmon Fillets', 'Retail-Only / Legacy', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Slow-roast seasoned fillets (2 portions)', 'chilled_smoked', null, null, null, 2, null, null, null, 'Scotland', null, null, array[]::text[], 'https://www.trolley.co.uk/product/mowi-2-piri-piri-superior-scottish-slow-roast-salmon-fillets/YSY153', null, 'Observed on Trolley/Asda; absent from active mowisalmon.co.uk/products/ catalog.', 'Retail-only or discontinued SKU; net weight unverifiable.', 'uncertain', false, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-retail-cedar-plank-10oz-target', 'MOWI Atlantic Salmon Portion on Cedar Plank (10oz — Target)', 'Retail-Only / Weight Conflict', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Grilling portion on cedar plank', 'fresh', 283.50, 10, 'oz', 1, null, null, null, null, 'Sold on cedar plank', null, array[]::text[], 'https://www.target.com/p/mowi-fresh-atlantic-salmon-portion-on-cedar-plank-10oz/-/A-87985886', null, 'Target TCIN A-87985886 sells 10oz plain Cedar Plank, whereas mowisalmon.us lists 12oz.', 'Kept strictly separate from official 12oz Cedar Plank SKU.', 'conflicting', false, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-retail-parmesan-pepper-butter-12oz', 'MOWI Parmesan Pepper Butter Atlantic Salmon Portion 12oz', 'Retail-Only', 'Atlantic Salmon', 'Salmo salar', 'farmed', 'Seasoned portion with butter', 'fresh', 340.19, 12, 'oz', 1, null, null, null, null, null, null, array[]::text[], 'https://www.target.com/b/mowi/-/N-q643lejt07u', null, 'Observed on Target US ($10.99); absent from mowisalmon.us.', 'Retail-exclusive or regional US flavor.', 'uncertain', false, '00000000-0000-4000-8000-000000000001'::uuid),
  (12, 'United States', 'MOWI', 'us-retail-cold-smoked-sockeye-4oz', 'MOWI Cold Smoked Sockeye Sliced Salmon 4oz', 'Retail-Only', 'Sockeye Salmon', 'Oncorhynchus nerka', 'wild', 'Cold-smoked slices', 'chilled_smoked', 113.40, 4, 'oz', null, null, null, 'Ready to eat', null, null, null, array[]::text[], 'https://www.target.com/b/mowi/-/N-q643lejt07u', null, 'Observed on Target US ($7.99); distinct species (Sockeye) absent from mowisalmon.us.', 'Retail-only SKU on Target US.', 'uncertain', false, '00000000-0000-4000-8000-000000000001'::uuid)
on conflict (competitor_id, market_country, sku_slug) do update set
  product_name = excluded.product_name,
  fresh_or_frozen = excluded.fresh_or_frozen,
  cooking_instructions = excluded.cooking_instructions,
  weight_grams = excluded.weight_grams,
  ingredients_text = excluded.ingredients_text,
  image_url = excluded.image_url,
  audit_notes = excluded.audit_notes,
  verification_status = excluded.verification_status,
  is_active_on_official_site = excluded.is_active_on_official_site,
  updated_at = now();

-- 8. B2B, WHOLESALE, FOODSERVICE & INDUSTRIAL SPECS (Strictly separate from Consumer SKUs)
insert into public.b2b_product_specs (
  competitor_id, business_segment, spec_name, species_common, species_scientific,
  condition_fresh_frozen, size_grade_range, trim_and_cut_specs,
  packaging_formats, origins, certifications, source_url, evidence_excerpt, verification_status
) values
  (12, 'Trading & Bulk Sales', 'Head-On Gutted (HOG) Whole Salmon', 'Atlantic Salmon', 'Salmo salar', 'Fresh or Frozen', 'Multiple commercial size grades', 'Whole head-on gutted salmon', array['Bulk wholesale format (unit not stated on page)'], array['Norway', 'Iceland', 'Scotland', 'Ireland', 'Canada', 'Faroe Islands', 'Chile'], array[]::text[], 'https://mowi.com/products/trading-bulk-sales/', 'Verified on official Trading & Bulk Sales specification page.', 'verified'),
  (12, 'Trading & Bulk Sales', 'Fillet Trim A', 'Atlantic Salmon', 'Salmo salar', 'Fresh or Frozen', 'Standard B2B fillet grades', 'Pre-rigor (or post-rigor PBO); Salmofan min. 24; Collar off, collar bone in, back bone off, majority belly bone off, skin on, pin bone in', array['Industrial / HoReCa bulk'], array['Norway', 'Iceland', 'Scotland', 'Ireland', 'Canada', 'Faroe Islands', 'Chile'], array[]::text[], 'https://mowi.com/products/trading-bulk-sales/', 'Official Trim A cut & Salmofan >= 24 spec.', 'verified'),
  (12, 'Trading & Bulk Sales', 'Fillet Trim B', 'Atlantic Salmon', 'Salmo salar', 'Fresh or Frozen', 'Standard B2B fillet grades', 'Salmofan min. 24; Collar off, back bone off, belly bone off, skin on, pin bones in, ventral fin off', array['Industrial / HoReCa bulk'], array['Norway', 'Iceland', 'Scotland', 'Ireland', 'Canada', 'Faroe Islands', 'Chile'], array[]::text[], 'https://mowi.com/products/trading-bulk-sales/', 'Official Trim B cut spec.', 'verified'),
  (12, 'Trading & Bulk Sales', 'Fillet Trim C & Trim C (Bellies)', 'Atlantic Salmon', 'Salmo salar', 'Fresh or Frozen', 'Standard B2B fillet grades', 'Salmofan min. 24; skin on, dorsal/fat/ventral/anal fins off; Belly off OR belly fat 1–3 cm / 3+ cm', array['Industrial / HoReCa bulk'], array['Norway', 'Iceland', 'Scotland', 'Ireland', 'Canada', 'Faroe Islands', 'Chile'], array[]::text[], 'https://mowi.com/products/trading-bulk-sales/', 'Official Trim C & Trim C Bellies cut spec.', 'verified'),
  (12, 'Trading & Bulk Sales', 'Fillet Trim D & Trim D (Bellies)', 'Atlantic Salmon', 'Salmo salar', 'Fresh or Frozen', 'Standard B2B fillet grades', 'Salmofan min. 24; collar bone off, skin on, all fins off, tail cut; Belly off OR Belly 1–3 cm / 3+ cm', array['Industrial / HoReCa bulk'], array['Norway', 'Iceland', 'Scotland', 'Ireland', 'Canada', 'Faroe Islands', 'Chile'], array[]::text[], 'https://mowi.com/products/trading-bulk-sales/', 'Official Trim D & Trim D Bellies cut spec.', 'verified'),
  (12, 'Trading & Bulk Sales', 'Fillet Trim E', 'Atlantic Salmon', 'Salmo salar', 'Fresh or Frozen', 'Standard B2B fillet grades', 'Salmofan min. 24; skin off, collar/collar bone/back/belly bones off, all fins off, belly & belly fat off, tail cut', array['Industrial / HoReCa bulk'], array['Norway', 'Iceland', 'Scotland', 'Ireland', 'Canada', 'Faroe Islands', 'Chile'], array[]::text[], 'https://mowi.com/products/trading-bulk-sales/', 'Official Trim E skinless fillet cut spec.', 'verified'),
  (12, 'Value-Added B2B / Custom', 'Patties & Burgers / Breaded / Sushi / Gravad', 'Atlantic Salmon & Seafood', 'Salmo salar', 'Chilled & Frozen', 'Custom B2B customer specs', 'Custom-developed secondary processed seafood; ~10% of sushi output is vegetable/plant-based', array['Custom retail/foodservice private-label or Mowi formats'], array['Global Processing Plants'], array[]::text[], 'https://mowi.com/products/value-added-products/', 'Verified secondary processing capabilities.', 'verified'),
  (12, 'Foodservice (US)', 'MOWI Signature', 'Atlantic Salmon', 'Salmo salar', 'Fresh / Chilled Portions', 'Chef portions', 'Pre-trimmed, de-boned portions for US commercial kitchens', array['Foodservice portion packs'], array['Norway', 'Scotland'], array['ASC'], 'https://us.asc-aqua.org/news/responsible-salmon-reinvented-for-chefs-mowi-signature-brings-more-asc-certified-salmon-to-foodservice-nationwide/', 'ASC-certified Norwegian & Scottish salmon foodservice line.', 'verified'),
  (12, 'Industrial Nutrition', 'Xalar Salmon Oil & Salmon Meal', 'Atlantic Salmon', 'Salmo salar', 'Industrial Oil / Dry Meal', 'Human-grade oil & feed protein meal', 'Closed-process salmon oil produced within 1 hour of harvest; marine protein meal for pet food & aquafeed', array['Industrial bulk drums / totes / bags'], array['Norway'], array[]::text[], 'https://mowinutrition.com/products', 'Verified on mowinutrition.com/products.', 'verified')
on conflict (competitor_id, business_segment, spec_name) do update set
  trim_and_cut_specs = excluded.trim_and_cut_specs,
  certifications = excluded.certifications,
  updated_at = now();

-- 9. PACKAGING OVERVIEW, PACKAGING TYPES, TECHNOLOGIES & CORPORATE POLICIES
insert into public.competitor_packaging_overview (
  competitor_id, format_summary, design_notes, weight_range_summary,
  label_specs, verification_status, source_url
) values (
  12,
  'اسکین‌پک خلأ (VSP)، سینی محافظ (MAP)، سیل ترموفرم آمریکا، بسته وکیوم دودی و کارتن موج‌دار حمل‌ونقل (DS Smith)',
  'طراحی اسکاندیناوی با اسلیو مقوایی و پنجره شفاف؛ استفاده از کد QR ردیابی (GS1 Digital Link) روی بسته‌بندی‌های برند MOWI.',
  '100g – 850g (30oz) در خرده‌فروشی؛ مشخصات عمده در B2B',
  array[
    'لوگوی MOWI (با امگا Ω)، منشأ (Scotland / Chile / Canada / Norway) و وزن خالص',
    'گواهی پایداری (ASC / BAP / Soil Association Organic)',
    'کد QR استاندارد GS1 Digital Link متصل به اطلاعات مزرعه و برداشت (Mowi Traceability / Digimarc)'
  ],
  'verified',
  'https://mowi.com/products/traceability/'
)
on conflict (competitor_id) do update set
  format_summary = excluded.format_summary,
  design_notes = excluded.design_notes,
  updated_at = now();

insert into public.packaging_types (
  competitor_id, name, weight_range, description, material_if_documented, image_url, source_url, verification_status
) values
  (12, 'Vacuum Skin Packaging (VSP)', '220g–240g (UK تأییدشده)', 'بسته‌بندی اسکین‌پک خلأ در کارخانه Rosyth اسکاتلند (اتوماسیون Lan Handling با سرعت ۱۰۰ تا ۱۲۰ بسته در دقیقه؛ در منبع فناوری وزن دقیق ذکر نشده و در SKUهای رسمی UK بازه ۲۲۰ تا ۲۴۰ گرم تایید شده است).', null, '/src/assets/images/mowi_vsp_packaging_1796227111027.jpg', 'https://lanhandling.com/projects/mowi-scotland/', 'verified'),
  (12, 'Smoked Salmon Peel-Pack + Film', '100g (4 slices)', 'بسته ۴ اسلایس سالمون دودی که در صفحه رسمی UK بر قابلیت آسان جداشدن هر برش تاکید دارد.', null, '/src/assets/images/mowi_vacuum_pouch_1796230137579.jpg', 'https://mowisalmon.co.uk/products/rich-smoked-salmon-slices/', 'verified'),
  (12, 'Pre-Soaked Western Red Cedar Plank Pack', '10oz – 12oz', 'بسته‌بندی اختصاصی آمریکا همراه با تخته سدر خیس‌خورده آماده گریل روی صفحه رسمی SKU.', 'Western Red Cedar Plank + outer film (resin not specified)', '/src/assets/images/mowi_thermoform_seal_1796230137367.jpg', 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-portionon-a-plank/', 'verified'),
  (12, 'Corrugated Transit Cardboard (DS Smith)', 'Bulk / Secondary', 'بهینه‌سازی بسته‌بندی ثانویه مقوایی موج‌دار برای حمل‌ونقل سالمون.', 'Corrugated cardboard', null, 'https://www.dssmith.com/media/our-stories/2020/9/mowi', 'verified')
on conflict (competitor_id, name) do update set
  weight_range = excluded.weight_range,
  description = excluded.description,
  verification_status = excluded.verification_status;

insert into public.competitor_packaging_tech (
  competitor_id, technology_summary, shelf_life_summary, chilled_shelf_life,
  frozen_shelf_life, storage_condition, tray_material, traceability_summary,
  notes, verification_status, source_url
) values (
  12,
  'GS1 Digital Link QR Traceability (Digimarc) · VSP Automation (Rosyth) · ONE Mowi Packaging Design · DS Smith Corrugated',
  'در سطح SKUهای مصرفی UK/US عدد دقیق روزهای ماندگاری روی وب‌سایت رسمی منتشر نشده است.',
  null,
  null,
  'Chilled / Thaw-and-cook per SKU cooking instructions',
  'مواد پلیمری تک‌جزیی در سطح سیاست کلان شرکتی (۲۰۳۰ EU PPWR) هدف‌گذاری شده اما روی صفحات SKU ذکر نشده است.',
  'GS1 Digital Link QR Code (Egg strain, marine site, harvest & pack dates, vaccination, fat & color)',
  'سیاست کلان بسته‌بندی مووی به هیچ عنوان به‌صورت خودکار به تک‌تک SKUها نسبت داده نشده است.',
  'verified',
  'https://mowi.com/products/traceability/'
)
on conflict (competitor_id) do update set
  technology_summary = excluded.technology_summary,
  notes = excluded.notes,
  updated_at = now();

insert into public.packaging_technologies (competitor_id, name, description, source_url, verification_status) values
  (12, 'GS1 Digital Link QR Code (Digimarc / Mowi Traceability)', 'اسکن کد QR روی بسته‌های برند MOWI برای نمایش نژاد تخم، سایت پرورشی، تاریخ برداشت/بسته‌بندی، واکسیناسیون و شاخص چربی/رنگ.', 'https://www.digimarc.com/resources/case-studies/mowi', 'verified'),
  (12, 'ONE Mowi Packaging Design Procedure', 'چارچوب استانداردسازی طراحی بسته‌بندی برای قابلیت بازیافت و کاهش پلاستیک مصرفی در گروه مووی.', 'https://mowi.com/us/sustainability/commitments/plastics/', 'verified'),
  (12, 'Rosyth VSP Tray Automation (Lan Handling)', 'اتوماسیون خطوط بسته‌بندی سینی وکیوم اسکین‌پک در کارخانه Rosyth اسکاتلند (سایت مبدا موقتاً دسترسی مستقیم را بست).', 'https://lanhandling.com/projects/mowi-scotland/', 'uncertain')
on conflict (competitor_id, name) do update set
  description = excluded.description,
  verification_status = excluded.verification_status;

insert into public.company_packaging_policies (
  competitor_id, policy_title, policy_scope, effective_or_updated_date, target_year,
  target_metrics, summary_text, source_url, pdf_id, verification_status, conflict_note
) values
  (
    12,
    'Mowi Plastic Use & Plastics Waste Management Policy (2030 EU PPWR)',
    'Group-wide (Feed, Farming, Sales & Marketing)',
    '2025-03-25 (valid until 2026-03-25)',
    2030,
    '{
      "eu_ppwr_compliance_pct": 100,
      "min_recycling_performance_grade_pct": 70,
      "recycled_content_contact_sensitive_pet_min_pct": 30,
      "recycled_content_contact_sensitive_other_min_pct": 10,
      "recycled_content_other_plastic_min_pct": 35,
      "mowi_branded_recyclability_grade": ["A", "B"],
      "farming_plastic_reused_or_recycled_pct": 100
    }'::jsonb,
    'بخش ۶ سند رسمی مارس ۲۰۲۵: تا سال ۲۰۳۰، انطباق ۱۰۰٪ بسته‌بندی پلاستیکی اتحادیه اروپا با قانون PPWR، گرید بازیافت A یا B برای تمام محصولات برند MOWI و بیش از ۳۰٪ محتوای بازیافتی در PET تماس‌دار با غذا.',
    'https://mowi.com/wp-content/uploads/2025/03/Mowi-Plastic-Policy.pdf',
    (select id from public.source_pdfs where competitor_id = 12 and pdf_url = 'https://mowi.com/wp-content/uploads/2025/03/Mowi-Plastic-Policy.pdf' limit 1),
    'verified',
    null
  ),
  (
    12,
    'Mowi USA Plastics Commitments Webpage (Legacy 2025 Targets)',
    'Corporate Sustainability Webpage (US / Global)',
    'Pre-2025',
    2025,
    '{"reusable_recyclable_compostable_pct": 100, "min_recycled_plastic_pct": 25}'::jsonb,
    'صفحه وب مووی آمریکا همچنان اهداف قدیمی «تا ۲۰۲۵» (۱۰۰٪ قابل بازیافت/کمپوست و حداقل ۲۵٪ پلاستیک بازیافتی) را نمایش می‌دهد.',
    'https://mowi.com/us/sustainability/commitments/plastics/',
    null,
    'conflicting',
    'تضاد زمانی با سند رسمی مارس ۲۰۲۵ (Mowi-Plastic-Policy.pdf) که اهداف EU PPWR را به سال ۲۰۳۰ منتقل کرده است.'
  )
on conflict (competitor_id, policy_title) do update set
  target_metrics = excluded.target_metrics,
  conflict_note = excluded.conflict_note,
  verification_status = excluded.verification_status;

-- 10. RETAIL PRICE SNAPSHOTS (Third-Party Observations + Weight Accuracy Audits, 2026-12-03)
delete from public.retail_price_snapshots where competitor_id = 12 and run_id = '00000000-0000-4000-8000-000000000001'::uuid;

insert into public.retail_price_snapshots (
  competitor_id, sku_id, run_id, market_country, currency_code, retailer_name, aggregator_name,
  external_listing_id, observed_product_title, package_price, regular_or_historical_price,
  loyalty_price, loyalty_program_name, in_stock,
  retailer_reported_weight_grams, official_weight_grams, weight_accuracy_status,
  calculated_price_per_kg, unit_price_note, source_url, observed_at, verification_status, audit_notes
) values
  -- UK: Fresh Salmon Fillets 230g across 3 supermarkets via Trolley AUE648
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-fresh-salmon-fillets-230g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Asda', 'Trolley.co.uk', 'AUE648', 'Mowi Superior Scottish Salmon Fillets 230g', 6.17, null, null, null, true, 230, 230, 'accurate', 26.83, 'Trolley states £2.68 / 100g', 'https://www.trolley.co.uk/product/mowi-scottish-salmon-fillets/AUE648', '2026-12-03T16:15:00Z', 'verified', 'Weight (230g) matches official mowisalmon.co.uk SKU.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-fresh-salmon-fillets-230g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Tesco', 'Trolley.co.uk', 'AUE648', 'Mowi Superior Scottish Salmon Fillets 230g', 6.75, null, null, null, true, 230, 230, 'accurate', 29.35, 'Trolley states £2.93 / 100g', 'https://www.trolley.co.uk/product/mowi-scottish-salmon-fillets/AUE648', '2026-12-03T16:15:00Z', 'verified', 'Weight (230g) matches official UK SKU; direct Tesco URL HTTP 403.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-fresh-salmon-fillets-230g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Sainsbury''s', 'Trolley.co.uk', 'AUE648', 'Mowi Superior Scottish Salmon Fillets 230g', 6.95, 6.95, 4.50, 'Nectar', true, 230, 230, 'accurate', 30.22, '£3.02 / 100g regular (£19.57/kg with £4.50 Nectar)', 'https://www.trolley.co.uk/product/mowi-scottish-salmon-fillets/AUE648', '2026-12-03T16:15:00Z', 'verified', 'Includes Sainsbury''s Nectar loyalty price £4.50.'),

  -- UK: Smoked Salmon Slices 100g across 3 supermarkets via Trolley KLS922 (Weight Error Flagged!)
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-medium-smoked-slices-100g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Asda', 'Trolley.co.uk', 'KLS922', 'Mowi Scottish Smoked Salmon Slices 100g 4 x', 5.43, null, null, null, true, 400, 100, 'aggregator_unit_error', 54.30, 'Trolley miscalculates £1.36/100g; true price is £54.30/kg for 100g', 'https://www.trolley.co.uk/product/mowi-scottish-smoked-salmon/KLS922', '2026-12-03T16:15:00Z', 'conflicting', 'Aggregator bug: Trolley misreads "4 slices" as 4x100g (400g). Official UK page confirms 100g Net Weight.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-medium-smoked-slices-100g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Tesco', 'Trolley.co.uk', 'KLS922', 'Mowi Scottish Smoked Salmon Slices 100g 4 x', 6.00, null, null, null, true, 400, 100, 'aggregator_unit_error', 60.00, 'Trolley miscalculates £1.50/100g; true price is £60.00/kg for 100g', 'https://www.trolley.co.uk/product/mowi-scottish-smoked-salmon/KLS922', '2026-12-03T16:15:00Z', 'conflicting', 'Aggregator bug: Trolley misreads "4 slices" as 4x100g.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-medium-smoked-slices-100g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Sainsbury''s', 'Trolley.co.uk', 'KLS922', 'Mowi Scottish Smoked Salmon Slices 100g 4 x', 6.50, null, null, null, true, 400, 100, 'aggregator_unit_error', 65.00, 'Trolley miscalculates £1.63/100g; true price is £65.00/kg for 100g', 'https://www.trolley.co.uk/product/mowi-scottish-smoked-salmon/KLS922', '2026-12-03T16:15:00Z', 'conflicting', 'Aggregator bug: Trolley misreads "4 slices" as 4x100g.'),

  -- UK: Bistro, Piri Piri, Organic (Out of Stock)
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-bistro-lemon-herb-butter-240g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Asda', 'Trolley.co.uk', 'IHE510', 'Mowi Bistro Scottish Salmon with Lemon & Herb Butter', 5.97, null, null, null, true, null, 240, 'weight_omitted', 24.88, 'Weight omitted on Trolley; £24.88/kg calculated using official 240g', 'https://www.trolley.co.uk/product/mowi-bistro-scottish-salmon-with-lemon-herb-butter/IHE510', '2026-12-03T16:15:00Z', 'verified', 'Price verified on Trolley; weight verified via official UK Bistro page (240g).'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-retail-piri-piri-slow-roast'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Asda', 'Trolley.co.uk', 'YSY153', 'Mowi 2 Piri Piri Superior Scottish Slow Roast Salmon Fillets', 5.63, null, null, null, true, null, null, 'unverified', null, 'Unit price unavailable; weight omitted on Trolley & absent from mowisalmon.co.uk', 'https://www.trolley.co.uk/product/mowi-2-piri-piri-superior-scottish-slow-roast-salmon-fillets/YSY153', '2026-12-03T16:15:00Z', 'uncertain', 'Likely retired or retailer-exclusive UK SKU.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-organic-salmon-fillets-240g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Trolley Aggregated UK', 'Trolley.co.uk', 'GHY047', 'Mowi Organic Salmon Fillets', null, 8.25, null, null, false, null, 240, 'weight_omitted', null, 'Out of stock; Trolley shows historical "Usually £8.25"', 'https://www.trolley.co.uk/product/mowi-organic-salmon-fillets/GHY047', '2026-12-03T16:15:00Z', 'missing', 'No live stock price; historical £8.25 saved in regular_or_historical_price.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-organic-smoked-slices-100g'), '00000000-0000-4000-8000-000000000001'::uuid, 'United Kingdom', 'GBP', 'Trolley Aggregated UK', 'Trolley.co.uk', 'HAH081', 'Mowi Organic Smoked Salmon Slices 100g', null, 8.05, null, null, false, 100, 100, 'accurate', null, 'Out of stock; Trolley shows historical "Usually £8.05"', 'https://www.trolley.co.uk/product/mowi-organic-smoked-salmon-slices/HAH081', '2026-12-03T16:15:00Z', 'missing', 'Weight matches 100g official SKU; currently out of stock.'),

  -- US: Target observations (via search index; Target SSR HTML omits dynamic prices)
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United States' and sku_slug='us-rtc-garlic-herb-butter-12oz'), '00000000-0000-4000-8000-000000000001'::uuid, 'United States', 'USD', 'Target', null, 'A-87517512', 'MOWI Garlic Herb Butter Atlantic Salmon Portion (12oz)', 10.99, null, null, null, true, 340.19, 340.19, 'accurate', 32.31, 'Target lists $0.92 / oz (~$32.30/kg)', 'https://www.target.com/p/mowi-fresh-garlic-herb-butter-atlantic-salmon-portion-12oz/-/A-87517512', '2026-12-03T16:20:00Z', 'verified', 'Observed via search index; price omitted in Target static SSR HTML.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United States' and sku_slug='us-retail-cedar-plank-10oz-target'), '00000000-0000-4000-8000-000000000001'::uuid, 'United States', 'USD', 'Target', null, 'A-87985886', 'MOWI Atlantic Salmon Portion on Cedar Plank (10oz)', 10.99, null, null, null, true, 283.50, 340.19, 'sku_weight_conflict', 38.77, 'Target lists $1.10 / oz (10oz = 283.5g)', 'https://www.target.com/p/mowi-fresh-atlantic-salmon-portion-on-cedar-plank-10oz/-/A-87985886', '2026-12-03T16:20:00Z', 'conflicting', 'Target sells 10oz plain Cedar Plank whereas official mowisalmon.us lists 12oz.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United States' and sku_slug='us-retail-parmesan-pepper-butter-12oz'), '00000000-0000-4000-8000-000000000001'::uuid, 'United States', 'USD', 'Target', null, 'N-q643lejt07u', 'MOWI Parmesan Pepper Butter Atlantic Salmon Portion (12oz)', 10.99, null, null, null, true, 340.19, null, 'unverified', 32.31, 'Target lists $0.92 / oz', 'https://www.target.com/b/mowi/-/N-q643lejt07u', '2026-12-03T16:20:00Z', 'uncertain', 'Retail-exclusive flavor absent from mowisalmon.us.'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United States' and sku_slug='us-retail-cold-smoked-sockeye-4oz'), '00000000-0000-4000-8000-000000000001'::uuid, 'United States', 'USD', 'Target', null, 'N-q643lejt07u', 'MOWI Cold Smoked Sockeye Sliced Salmon (4oz)', 7.99, null, null, null, true, 113.40, null, 'unverified', 70.45, '~$2.00 / oz', 'https://www.target.com/b/mowi/-/N-q643lejt07u', '2026-12-03T16:20:00Z', 'uncertain', 'Sockeye species absent from mowisalmon.us.');

-- 11. NEW PRODUCT LAUNCHES (Verified Launches)
insert into public.new_product_launches (
  competitor_id, sku_id, name, category, market, launch_date, monitoring_cycle,
  is_added_in_latest_cycle, notes, source_url, verification_status
) values
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United Kingdom' and sku_slug='uk-bistro-lemon-herb-butter-240g'), 'MOWI Bistro Salmon Fillets with Lemon & Herb Butter (240g)', 'Ready to cook (Fresh)', 'United Kingdom', '2025–2026', '2026-W49', true, 'سالمون تازه آماده طبخ در فر با سس کره لیمو و سبزیجات، موجود در Asda.', 'https://mowisalmon.co.uk/products/bistro-salmon-fillets-with-lemon-herb-butter/', 'verified'),
  (12, (select id from public.consumer_skus where competitor_id=12 and market_country='United States' and sku_slug='us-rtc-korean-bbq-10oz'), 'MOWI Korean BBQ Style & Tuscan Herb Atlantic Salmon (10oz)', 'Ready-to-Cook', 'United States', '2025–2026', '2026-W49', true, 'توسعه طعم‌های آماده طبخ ۱۰ اونسی در پورتال آمریکا (mowisalmon.us).', 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-korean-bbq-style-atlantic-salmon-portions-10oz/', 'verified'),
  (12, null, 'MOWI Signature (ASC Foodservice Line)', 'Foodservice / HoReCa', 'United States', '2024–2026', '2026-W49', false, 'فیله‌های پیش‌برش‌خورده بدون استخوان نروژی و اسکاتلندی با گواهی ASC برای سرآشپزها.', 'https://us.asc-aqua.org/news/responsible-salmon-reinvented-for-chefs-mowi-signature-brings-more-asc-certified-salmon-to-foodservice-nationwide/', 'verified')
on conflict (competitor_id, name, market) do update set
  notes = excluded.notes,
  is_added_in_latest_cycle = excluded.is_added_in_latest_cycle;

-- 12. UNIFIED CHANGE LOGS ("گزارش تغییرات در هر مورد")
delete from public.brand_change_logs where competitor_id = 12 and run_id = '00000000-0000-4000-8000-000000000001'::uuid;

insert into public.brand_change_logs (
  competitor_id, run_id, change_domain, period_label, monitoring_cycle,
  title, details, entity_ref, previous_value, new_value, source_url, verification_status
) values
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'visual_identity', '۲۰۱۸–۲۰۱۹', 'Historical Baseline', 'تغییر برند جهانی از Marine Harvest به MOWI', 'گذار از تأمین‌کننده B2B به برند مصرفی B2C با تایپوگرافی مشکی/سفید و نماد امگا (Ω) درون حرف O.', 'brand-identity', '{"brand":"Marine Harvest"}'::jsonb, '{"brand":"MOWI"}'::jsonb, 'https://mowi.com/products/brand-portfolio/', 'verified'),
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'packaging_design', 'SENA America Redesign', 'Initial Seed 2026-12-03', 'بازطراحی بسته‌بندی زیرمجموعه آمریکا در نمایشگاه SENA', 'معرفی طراحی یکپارچه بسته‌بندی در آمریکای شمالی برای برندهای MOWI، Ducktrap و Marine Harvest by Mowi.', 'americas-packaging-refresh', null, '{"brands":["MOWI","Ducktrap","Marine Harvest by Mowi"]}'::jsonb, 'https://www.seafoodsource.com/news/foodservice-retail/mowi-s-us-subsidiary-unveils-new-packaging-at-sena', 'verified'),
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'packaging_tech', '۲۰۲۴–۲۰۲۶', 'Initial Seed 2026-12-03', 'پیاده‌سازی کد QR ردیابی GS1 Digital Link (Digimarc)', 'امکان اسکن بسته توسط مصرف‌کننده برای مشاهده سایت پرورشی، تاریخ برداشت/بسته‌بندی و شاخص کیفیت.', 'gs1-digital-link-qr', null, '{"standard":"GS1 Digital Link","partner":"Digimarc"}'::jsonb, 'https://www.digimarc.com/resources/case-studies/mowi', 'verified'),
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'certification_policy', '2025-03-25', 'Initial Seed 2026-12-03', 'به‌روزرسانی اهداف پلاستیک از ۲۰۲۵ به ۲۰۳۰ (تضاد وب و PDF)', 'سند Mowi-Plastic-Policy.pdf اهداف EU PPWR را تا ۲۰۳۰ تنظیم کرده (>۳۰٪ rPET و گرید بازیافت A/B)، در حالی که صفحه وب آمریکا هنوز اعداد ۲۰۲۵ (>=۲۵٪) را نشان می‌دهد.', 'Mowi-Plastic-Policy.pdf', '{"target_year":2025,"recycled_pct":25}'::jsonb, '{"target_year":2030,"pet_recycled_pct":30,"grade":["A","B"]}'::jsonb, 'https://mowi.com/wp-content/uploads/2025/03/Mowi-Plastic-Policy.pdf', 'conflicting'),
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'consumer_sku', '2026-12-03', 'Initial Seed 2026-12-03', 'کشف تفاوت وزن Cedar Plank (10oz در Target مقابل 12oz سایت رسمی)', 'صفحه رسمی آمریکا وزن 12oz را برای Plain Cedar Plank نشان می‌دهد ولی Target TCIN A-87985886 بسته 10oz را می‌فروشد.', 'us-rtc-cedar-plank-12oz', '{"official_oz":12}'::jsonb, '{"target_oz":10}'::jsonb, 'https://mowisalmon.us/products/mowi-ready-to-cook/mowi-atlantic-salmon-portionon-a-plank/', 'conflicting'),
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'consumer_sku', '2026-12-03', 'Initial Seed 2026-12-03', 'باگ نمایشی حذف واحد g در دو محصول Infusions بریتانیا', 'هر دو صفحه Garlic & Herb و Ginger Chilli & Lime عدد 220 را بدون پسوند g نمایش می‌دهند.', 'uk-infusions-garlic-herb-220g', null, '{"displayed":"220","verified_grams":220}'::jsonb, 'https://mowisalmon.co.uk/products/salmon-infusions-garlic-herb/', 'verified'),
  (12, '00000000-0000-4000-8000-000000000001'::uuid, 'retail_price', '2026-12-03', 'Initial Seed 2026-12-03', 'خطای محاسبه قیمت واحد Trolley برای سالمون دودی ۱۰۰ گرمی (KLS922)', 'Trolley عبارت "4 slices" را به اشتباه "4 x 100g" تفسیر کرده و قیمت هر کیلو را یک‌چهارم مقدار واقعی (£13.60–£16.30 به‌جای £54.30–£65.00) نمایش می‌دهد.', 'uk-medium-smoked-slices-100g', '{"trolley_per_100g_gbp":[1.36,1.50,1.63]}'::jsonb, '{"true_per_100g_gbp":[5.43,6.00,6.50]}'::jsonb, 'https://www.trolley.co.uk/product/mowi-scottish-smoked-salmon/KLS922', 'conflicting');

commit;

-- ============================================================================
-- VERIFICATION QUERIES (Run after committing to validate Parts 1A + 1B + 1C)
-- ============================================================================

-- 1. Check all 16 competitors + Mowi active SKU, B2B, price & change log counts
select * from public.v_competitor_dashboard_summary;

-- 2. Check Mowi consumer SKUs strictly separated by market_country (UK vs US vs Retail-Only)
select
  market_country,
  is_active_on_official_site,
  count(*) as sku_count
from public.consumer_skus
where competitor_id = 12
group by market_country, is_active_on_official_site
order by market_country, is_active_on_official_site desc;

-- 3. Check latest retail prices with weight accuracy flags & price-per-kg audit
select
  market_country,
  currency_code,
  retailer_name,
  external_listing_id,
  observed_product_title,
  package_price,
  loyalty_price,
  regular_or_historical_price,
  weight_accuracy_status,
  calculated_price_per_kg,
  verification_status
from public.v_latest_retail_prices
where competitor_id = 12
order by market_country, retailer_name, observed_product_title;

-- 4. Check all flagged conflicts & audit logs across policies, SKUs & prices
select change_domain, period_label, title, verification_status, source_url
from public.brand_change_logs
where competitor_id = 12
order by detected_at desc, change_domain;
