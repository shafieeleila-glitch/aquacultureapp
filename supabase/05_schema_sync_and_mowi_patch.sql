-- ============================================================================
-- Patch 05: Schema Sync + Mowi Full DB Persistence (Idempotent)
-- Covers all recent dashboard updates:
--   1. Adds product_name_fa, is_added_in_latest_cycle, added_date, monitoring_cycle, image_url to consumer_skus
--   2. Adds product_changes_summary_fa & product_changes_cycle_label to competitor_market_profiles
--   3. Populates all 26 Mowi official packshots (including us-family-scottish-4pack) & Persian names
--   4. Marks Mowi latest-cycle new SKUs with is_added_in_latest_cycle = true and added_date
--   5. Unifies 'Ready-to-Cook' / 'Ready to cook' categories directly in consumer_skus
--   6. Aligns US fresh_or_frozen / cooking instructions & VSP packaging_types weight range (220g–240g)
--   7. Populates Mowi executive textual change report in competitor_market_profiles
--   8. Exposes new-cycle columns in v_latest_retail_prices view
-- Safe & idempotent: Run once in Supabase SQL Editor.
-- ============================================================================

begin;

-- 1. Schema extensions on consumer_skus
alter table public.consumer_skus
  add column if not exists product_name_fa text,
  add column if not exists image_url text,
  add column if not exists is_added_in_latest_cycle boolean not null default false,
  add column if not exists added_date text,
  add column if not exists monitoring_cycle text;

-- 2. Schema extensions on competitor_market_profiles for dynamic textual product change reports
alter table public.competitor_market_profiles
  add column if not exists product_changes_summary_fa text,
  add column if not exists product_changes_cycle_label text;

-- 3. Populate Mowi 26 Official Packshots + Persian Names + New-Cycle Badges
update public.consumer_skus as t
set
  image_url = v.image_url,
  product_name_fa = v.product_name_fa,
  is_added_in_latest_cycle = v.is_added_in_latest_cycle,
  added_date = v.added_date,
  monitoring_cycle = v.monitoring_cycle,
  updated_at = now()
from (
  values
    -- United Kingdom (7 Active Official SKUs)
    ('United Kingdom', 'uk-fresh-salmon-fillets-230g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000770-MOI-061025.png', 'فیله‌های سالمون تازه برگزیده مووی', false, null, null),
    ('United Kingdom', 'uk-bistro-lemon-herb-butter-240g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2024/01/5055946001432_T1-e1721125297435.png', 'فیله‌های سالمون بیسترو با کره لیمو و سبزیجات معطر مووی', true, '۲۰۲۵–۲۰۲۶', 'پایش ۲۰۲۵–۲۰۲۶'),
    ('United Kingdom', 'uk-infusions-garlic-herb-220g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001685-MOWI-Infusions-GARLIC-HERB-MOI.png', 'فیله‌های سالمون طعم‌دار با سیر و سبزیجات معطر مووی', false, null, null),
    ('United Kingdom', 'uk-infusions-ginger-chilli-lime-220g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001708-MOWI-Infusions-Ginger-Chilli-Lime-MOI.png', 'فیله‌های سالمون طعم‌دار با زنجبیل، چیلی و لیموترش مووی', false, null, null),
    ('United Kingdom', 'uk-medium-smoked-slices-100g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000855_MOI-July-24-2026-at-08.52-v2.jpg', 'برش‌های سالمون دودی مدیوم مووی', false, null, null),
    ('United Kingdom', 'uk-organic-salmon-fillets-240g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/MOWI-20240715-18-Organic-Fillet-Optimised-Pack-e1756806250395.png', 'فیله‌های سالمون ارگانیک مووی', false, null, null),
    ('United Kingdom', 'uk-organic-smoked-slices-100g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946001104_T1.png', 'برش‌های سالمون دودی ارگانیک مووی', false, null, null),
    -- United States (19 Active Official SKUs)
    ('United States', 'us-single-plain-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Plain_FNF_FW_6oz.png', 'پُرشِن تک‌نفره ساده سالمون آتلانتیک (۶ اونس) مووی', false, null, null),
    ('United States', 'us-single-garlic-herb-butter-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MOWI-6oz-portion-garlic-herb-butter-1-e1747073145820.jpg', 'پُرشِن تک‌نفره سالمون آتلانتیک با کره سیر و سبزیجات (۶ اونس) مووی', false, null, null),
    ('United States', 'us-single-honey-maple-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_HoneyMaple_FNF_FW_6oz.png', 'پُرشِن تک‌نفره سالمون آتلانتیک با عسل و افرا (۶ اونس) مووی', false, null, null),
    ('United States', 'us-single-sweet-bourbon-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_SweetBourbon_FNF_FW_6oz.png', 'پُرشِن تک‌نفره سالمون آتلانتیک با سوئیت بوربون (۶ اونس) مووی', false, null, null),
    ('United States', 'us-single-tuscan-herb-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_TuscanHerb_FNF_FW_6oz.png', 'پُرشِن تک‌نفره سالمون آتلانتیک با سبزیجات توسکانی (۶ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-plain-12oz-2pack', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_Portions_Plain_SkinOn_FNF_FW_2x6oz.png', 'سالمون آتلانتیک ساده ۲ تکه (۱۲ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-garlic-herb-butter-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Butter_GarlicHerb_FNF_FW_12oz.jpg', 'پُرشِن سالمون آتلانتیک با کره سیر و سبزیجات (۱۲ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-honey-maple-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_Portion_AtlSalmon_HoneyMaple_FNF_FW_12oz.png', 'پُرشِن سالمون آتلانتیک با عسل و افرا (۱۲ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-sweet-bourbon-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_SweetBourbon_FNF_FW_12oz.jpg', 'پُرشِن سالمون آتلانتیک با طعم سوئیت بوربون (۱۲ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-tuscan-herb-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_TuscanHerb_FNF_FW_12oz.png', 'پُرشِن سالمون آتلانتیک با سبزیجات توسکانی (۱۲ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-cedar-plank-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_CedarPlank_Plain_FNF_FW_12oz.png', 'پُرشِن سالمون آتلانتیک روی تخته چوب سدر (۱۲ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-sweet-bourbon-plank-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_358680_AtlSalmonPortion_SweetBourbon_CedarPlank_FZ_FW_10oz_FRONT.png', 'پُرشِن سالمون آتلانتیک سوئیت بوربون روی تخته چوب سدر (۱۰ اونس) مووی', true, '۲۰۲۵–۲۰۲۶', 'پایش ۲۰۲۵–۲۰۲۶'),
    ('United States', 'us-rtc-skin-on-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358681_AtlSalmonPortions_SkinOn_FZ_FW_2x5oz_FRONT.png', 'سالمون آتلانتیک با پوست (۱۰ اونس) مووی', false, null, null),
    ('United States', 'us-rtc-korean-bbq-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358690_AtlSalmonPortions_KoreanBBQ_FZ_FW_2x5oz_FRONT.png', 'برش‌های سالمون آتلانتیک سبک باربیکیو کره‌ای (۱۰ اونس) مووی', true, '۲۰۲۵–۲۰۲۶', 'پایش ۲۰۲۵–۲۰۲۶'),
    ('United States', 'us-rtc-tuscan-herb-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_357877_AtlSalmonPortions_TuscanHerb_FZ_FW_2x5oz_FRONT.png', 'سالمون آتلانتیک سبک سبزیجات توسکانی (۱۰ اونس) مووی', true, '۲۰۲۵–۲۰۲۶', 'پایش ۲۰۲۵–۲۰۲۶'),
    ('United States', 'us-rtc-lightly-smoked-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/07/MW_TGT_AtlSalmon_Portions_LightlySmoked_SkinOn_PF_FW_2x5oz_Front_Clear-1.png', 'سالمون آتلانتیک لایت‌اسموک ۲ تکه (۱۰ اونس) مووی', false, null, null),
    ('United States', 'us-family-portions-30oz-6pack', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portions_Plain_FNF_FW_6x5oz-pack.png', 'بسته خانوادگی ۶ تکه سالمون آتلانتیک (۳۰ اونس) مووی', false, null, null),
    ('United States', 'us-family-salmon-side-30oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Plain_FNF_FW_30oz-side.png', 'فیله کامل (ساید) سالمون آتلانتیک (۳۰ اونس) مووی', false, null, null),
    ('United States', 'us-family-scottish-4pack', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/11/MW_357669_Scottish_AtlSalmonPortions_FamilyPack_FNF_CW_FRONT.png', 'بسته خانوادگی ۴ تکه سالمون آتلانتیک اسکاتلندی مووی', true, '۲۰۲۵–۲۰۲۶', 'پایش ۲۰۲۵–۲۰۲۶')
) as v(market_country, sku_slug, image_url, product_name_fa, is_added_in_latest_cycle, added_date, monitoring_cycle)
where t.competitor_id = 12
  and t.market_country = v.market_country
  and t.sku_slug = v.sku_slug;

-- 4. Unify category variants ('Ready-to-Cook', 'Ready to Cook' -> 'Ready to cook') across consumer_skus
update public.consumer_skus
set
  category = 'Ready to cook',
  updated_at = now()
where category ~* '^ready[- ]?to[- ]?cook$'
  and category is distinct from 'Ready to cook';

-- 5. Align fresh_or_frozen & cooking instructions with official mowisalmon.us FNF/FZ pages
update public.consumer_skus
set
  fresh_or_frozen = 'fresh',
  updated_at = now()
where competitor_id = 12
  and market_country = 'United States'
  and sku_slug in (
    'us-single-plain-6oz',
    'us-single-garlic-herb-butter-6oz',
    'us-single-honey-maple-6oz',
    'us-single-sweet-bourbon-6oz',
    'us-single-tuscan-herb-6oz'
  );

update public.consumer_skus
set
  fresh_or_frozen = 'thaw_and_cook',
  cooking_instructions = 'Thaw before cooking. Remove all packaging.',
  updated_at = now()
where competitor_id = 12
  and market_country = 'United States'
  and sku_slug in ('us-rtc-skin-on-10oz', 'us-rtc-tuscan-herb-10oz');

-- 6. Ensure VSP packaging_types weight_range aligns with verified UK SKUs (220g–240g)
update public.packaging_types
set
  weight_range = '220g–240g (UK تأییدشده)',
  description = 'بسته‌بندی اسکین‌پک خلأ در کارخانه Rosyth اسکاتلند (اتوماسیون Lan Handling با سرعت ۱۰۰ تا ۱۲۰ بسته در دقیقه؛ در منبع فناوری وزن دقیق ذکر نشده و در SKUهای رسمی UK بازه ۲۲۰ تا ۲۴۰ گرم تایید شده است).'
where competitor_id = 12
  and name = 'Vacuum Skin Packaging (VSP)';

-- 7. Populate Mowi executive textual product changes report in competitor_market_profiles
update public.competitor_market_profiles
set
  product_changes_cycle_label = 'آخرین پایش و به‌روزرسانی (دوره ۲۰۲۵–۲۰۲۶)',
  product_changes_summary_fa = E'۱. معرفی و عرضه محصولات و طعم‌های جدید:\nدر آخرین چرخه به‌روزرسانی پایش، فیله سالمون تازه آماده طبخ در فر با سس کره لیمو و سبزیجات معطر (MOWI Bistro Salmon Fillets with Lemon & Herb Butter 240g) در سوپرمارکت‌های زنجیره‌ای بریتانیا (Asda و Sainsbury’s) در سینی مقاوم فر (MAP) عرضه شد. همچنین در پورتال ایالات متحده، طعم‌های جدید آماده طبخ سبک باربیکیو کره‌ای (Korean BBQ Style) و سبزیجات توسکانی (Tuscan Herb) در بسته‌های ۱۰ اونسی (۲۸۳ گرم) و لاین اختصاصی خدمات غذایی رستورانی (MOWI Signature) با گواهی ASC به پورتفولیو اضافه شدند.\n\n۲. تدقیق اوزان بسته و رفع مغایرت‌های فروشگاهی:\nدر پایش فروشگاهی اخیر، عرضه اختصاصی فیله سالمون روی تخته چوب سدر با وزن ۱۰ اونس (۲۸۳ گرم) در فروشگاه‌های Target آمریکا رصد و ثبت شد که با نسخه استاندارد ۱۲ اونسی (۳۴۰ گرم) سایت رسمی تفکیک گردید. همچنین وزن خالص فیله‌های سری Infusions بریتانیا (سیر و سبزیجات / زنجبیل و لیمو) بر روی ۲۲۰ گرم تدقیق و تثبیت شد.\n\n۳. ارتقای فناوری بسته‌بندی و رهگیری دیجیتال:\nفناوری اسکین‌پک خلأ در سینی (VSP) برای ارتقای ماندگاری فیله‌های تازه بدون انجماد در کارخانه Rosyth اسکاتلند با سرعت ۱۰۰ تا ۱۲۰ بسته در دقیقه تثبیت شده و چاپ کدهای QR هوشمند دیجیتال (GS1 Digital Link) روی بسته‌بندی‌ها امکان رهگیری مستقیم مزرعه پرورشی، تاریخ صید و اصالت محصول را برای مصرف‌کننده فراهم ساخته است.',
  updated_at = now()
where competitor_id = 12;

-- 8. Expose new-cycle fields at the end of v_latest_retail_prices view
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

grant select on public.v_latest_retail_prices to anon, authenticated, service_role;

commit;
