-- ============================================================================
-- Patch 06: Add 7 Mediterranean & Gulf Aquaculture Competitors (IDs 17..23)
-- Idempotent (safe to re-run in Supabase SQL Editor).
-- ============================================================================

begin;

insert into public.competitors (
  id, slug, name, legal_name, country, headquarters_address, category_group,
  priority, review_status, note, official_website, logo_url, last_run_id, last_updated
) values
  (
    17,
    'andromeda-iberica',
    'Andromeda Ibérica (Spain)',
    'Andromeda Ibérica S.L.',
    'اسپانیا',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'عملیات اسپانیایی گروه آندرومدا (Frescamar / Andromeda Ibérica)؛ ادغام‌شده در Avramar و نیازمند راستی‌آزمایی تفکیک برند در اسپانیا',
    'https://avramar.eu',
    null,
    null,
    null
  ),
  (
    18,
    'fmd-ferme-marine-de-douhet',
    'FMD (Ferme Marine de Douhet)',
    'Fermes Marines du Soleil / Ferme Marine de Douhet',
    'فرانسه',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'هچری و پرورش‌دهنده پیشگام گونه‌های دریایی مدیترانه (سی‌بس، سی‌بریم و می‌گر) در جزیره اولرون فرانسه (Fermes Marines du Soleil)',
    'https://www.fermesmarinesdusoleil.com',
    null,
    null,
    null
  ),
  (
    19,
    'avramar',
    'Avramar',
    'AVRAMAR Aquaculture S.A.',
    'یونان / اسپانیا',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'بزرگ‌ترین تولیدکننده سی‌بس و سی‌بریم مدیترانه در یونان و اسپانیا (حاصل ادغام Andromeda، Nireus، Selonda و Perseus)',
    'https://avramar.eu',
    null,
    null,
    null
  ),
  (
    20,
    'hanchia-fish',
    'Hanchia Fish',
    'Hanchia Fish Company',
    'تونس',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'تولیدکننده پیشرو پرورش ماهی در قفس دریایی در تونس (سی‌بریم، سی‌بس و می‌گر)',
    'https://www.hanchiafish.com',
    null,
    null,
    null
  ),
  (
    21,
    'blue-waters-oman',
    'Blue Waters',
    'Blue Waters LLC',
    'عمان',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'بزرگ‌ترین پرورش‌دهنده دریایی سی‌بریم در سلطنت عمان (زیرمجموعه Fisheries Development Oman - FDO)',
    'https://bluewaters.om',
    null,
    null,
    null
  ),
  (
    22,
    'kimagro-cyprus',
    'Kimagro (Levantina Fish)',
    'Kimagro Fishfarming Ltd.',
    'قبرس',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'از پیشگامان پرورش دریایی سی‌بس و سی‌بریم در قبرس (با برند تجاری Levantina Fish)',
    'https://www.levantinafish.com',
    null,
    null,
    null
  ),
  (
    23,
    'blue-island-cyprus',
    'Blue Island',
    'Blue Island Plc',
    'قبرس',
    null,
    'پرورش‌دهنده‌ی مدیترانه',
    'دوم',
    'بررسی نشده',
    'تولیدکننده و توزیع‌کننده یکپارچه آبزیان دریایی در قبرس (هچری، مزارع دریایی و زنجیره فروشگاه‌های خرده‌فروشی)',
    'https://blue-island.com',
    null,
    null,
    null
  )
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  legal_name = excluded.legal_name,
  country = excluded.country,
  category_group = excluded.category_group,
  priority = excluded.priority,
  review_status = excluded.review_status,
  note = excluded.note,
  official_website = excluded.official_website,
  updated_at = now();

commit;
