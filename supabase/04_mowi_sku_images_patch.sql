-- ============================================================================
-- Patch 04: Add consumer_skus.image_url & Populate Mowi 26 Official Packshots
-- Safe & idempotent: Run once in Supabase SQL Editor.
-- ============================================================================

begin;

alter table public.consumer_skus
  add column if not exists image_url text;

update public.consumer_skus as t
set
  image_url = v.image_url,
  updated_at = now()
from (
  values
    -- United Kingdom (7 Active Official SKUs)
    ('United Kingdom', 'uk-fresh-salmon-fillets-230g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000770-MOI-061025.png'),
    ('United Kingdom', 'uk-bistro-lemon-herb-butter-240g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2024/01/5055946001432_T1-e1721125297435.png'),
    ('United Kingdom', 'uk-infusions-garlic-herb-220g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001685-MOWI-Infusions-GARLIC-HERB-MOI.png'),
    ('United Kingdom', 'uk-infusions-ginger-chilli-lime-220g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2026/05/5055946001708-MOWI-Infusions-Ginger-Chilli-Lime-MOI.png'),
    ('United Kingdom', 'uk-medium-smoked-slices-100g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946000855_MOI-July-24-2026-at-08.52-v2.jpg'),
    ('United Kingdom', 'uk-organic-salmon-fillets-240g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/MOWI-20240715-18-Organic-Fillet-Optimised-Pack-e1756806250395.png'),
    ('United Kingdom', 'uk-organic-smoked-slices-100g', 'https://mowisalmon.co.uk/wp-content/uploads/sites/9/2023/06/5055946001104_T1.png'),
    -- United States (19 Active Official SKUs)
    ('United States', 'us-single-plain-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Plain_FNF_FW_6oz.png'),
    ('United States', 'us-single-garlic-herb-butter-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MOWI-6oz-portion-garlic-herb-butter-1-e1747073145820.jpg'),
    ('United States', 'us-single-honey-maple-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_HoneyMaple_FNF_FW_6oz.png'),
    ('United States', 'us-single-sweet-bourbon-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_SweetBourbon_FNF_FW_6oz.png'),
    ('United States', 'us-single-tuscan-herb-6oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_SinglePortion_Seasoning_TuscanHerb_FNF_FW_6oz.png'),
    ('United States', 'us-rtc-plain-12oz-2pack', 'https://mowisalmon.us/wp-content/uploads/sites/3/2022/04/MW_GHK_BAP_AtlSalmon_Portions_Plain_SkinOn_FNF_FW_2x6oz.png'),
    ('United States', 'us-rtc-garlic-herb-butter-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Butter_GarlicHerb_FNF_FW_12oz.jpg'),
    ('United States', 'us-rtc-honey-maple-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_Portion_AtlSalmon_HoneyMaple_FNF_FW_12oz.png'),
    ('United States', 'us-rtc-sweet-bourbon-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_SweetBourbon_FNF_FW_12oz.jpg'),
    ('United States', 'us-rtc-tuscan-herb-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_Seasoning_TuscanHerb_FNF_FW_12oz.png'),
    ('United States', 'us-rtc-cedar-plank-12oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portion_CedarPlank_Plain_FNF_FW_12oz.png'),
    ('United States', 'us-rtc-sweet-bourbon-plank-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_358680_AtlSalmonPortion_SweetBourbon_CedarPlank_FZ_FW_10oz_FRONT.png'),
    ('United States', 'us-rtc-skin-on-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358681_AtlSalmonPortions_SkinOn_FZ_FW_2x5oz_FRONT.png'),
    ('United States', 'us-rtc-korean-bbq-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/10/MW_358690_AtlSalmonPortions_KoreanBBQ_FZ_FW_2x5oz_FRONT.png'),
    ('United States', 'us-rtc-tuscan-herb-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/12/MW_357877_AtlSalmonPortions_TuscanHerb_FZ_FW_2x5oz_FRONT.png'),
    ('United States', 'us-rtc-lightly-smoked-10oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/07/MW_TGT_AtlSalmon_Portions_LightlySmoked_SkinOn_PF_FW_2x5oz_Front_Clear-1.png'),
    ('United States', 'us-family-portions-30oz-6pack', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Portions_Plain_FNF_FW_6x5oz-pack.png'),
    ('United States', 'us-family-salmon-side-30oz', 'https://mowisalmon.us/wp-content/uploads/sites/3/2024/04/MW_BAP_AtlSalmon_Plain_FNF_FW_30oz-side.png'),
    ('United States', 'us-family-scottish-4pack', 'https://mowisalmon.us/wp-content/uploads/sites/3/2026/11/MW_357669_Scottish_AtlSalmonPortions_FamilyPack_FNF_CW_FRONT.png')
) as v(market_country, sku_slug, image_url)
where t.competitor_id = 12
  and t.market_country = v.market_country
  and t.sku_slug = v.sku_slug;

-- Align fresh_or_frozen & cooking instructions with official mowisalmon.us FNF/FZ pages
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

-- Ensure VSP packaging_types weight_range aligns with verified UK SKUs (220g–240g)
update public.packaging_types
set
  weight_range = '220g–240g (UK تأییدشده)',
  description = 'بسته‌بندی اسکین‌پک خلأ در کارخانه Rosyth اسکاتلند (اتوماسیون Lan Handling با سرعت ۱۰۰ تا ۱۲۰ بسته در دقیقه؛ در منبع فناوری وزن دقیق ذکر نشده و در SKUهای رسمی UK بازه ۲۲۰ تا ۲۴۰ گرم تایید شده است).'
where competitor_id = 12
  and name = 'Vacuum Skin Packaging (VSP)';

commit;
