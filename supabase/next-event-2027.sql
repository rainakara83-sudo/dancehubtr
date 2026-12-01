-- =====================================================================
-- METAMORFOZ 2027 ETKİNLİĞİ
-- ---------------------------------------------------------------------
-- "Yaklaşan etkinlik" artık METAMORFOZ 2027 (EPS 6) olacak.
-- Tarih: 22-25 Ocak 2027, Bursa.
--
-- Şu an boş duran "5. METAMORFOZ SHOW DANCE" (14.02.2026, İstanbul) satırı
-- 2027'nin etkinliğine dönüştürülür. Sonuçlar yüklenene kadar boş kalır
-- (results_published = false) -> ana sayfadaki sonuç tablosu 4. METAMORFOZ
-- (2024) sonuçlarını göstermeye devam eder.
--
-- KULLANIM: Bu dosyayı Supabase SQL Editor'a yapıştırıp Run'a bas.
-- =====================================================================

update public.events
   set slug              = 'metamorfoz-2027',
       title             = '6. METAMORFOZ',
       subtitle          = '22-25.01.2027 - BURSA',
       city              = 'Bursa',
       start_date        = date '2027-01-22',
       status            = 'published',
       results_published = false,
       updated_at        = now()
 where slug = 'metamorfoz-2026';

-- =====================================================================
-- DOGRULAMA
-- =====================================================================
select slug, title, subtitle, city, start_date, status, results_published
  from public.events
 order by start_date desc;

-- Etkinlik başına kategori/performans/sonuç sayısı
-- (2027 boş olmalı, 2024 dolu)
select e.slug,
       e.title,
       e.start_date,
       (select count(*) from public.event_categories ec where ec.event_id = e.id) as kategori,
       (select count(*) from public.performances p
          join public.event_categories ec on ec.id = p.event_category_id
         where ec.event_id = e.id) as performans,
       (select count(*) from public.results r
          join public.performances p on p.id = r.performance_id
          join public.event_categories ec on ec.id = p.event_category_id
         where ec.event_id = e.id) as sonuc
  from public.events e
 order by e.start_date desc;
