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
-- NOT: events tablosunda updated_at kolonu YOK -> set listesinde kullanilamaz.
-- KULLANIM: Supabase SQL Editor'a yapıştırıp Run'a bas.
-- =====================================================================

update public.events
   set slug              = 'metamorfoz-2027',
       title             = '6. METAMORFOZ',
       subtitle          = '22-25.01.2027 - BURSA',
       city              = 'Bursa',
       start_date        = date '2027-01-22',
       end_date          = date '2027-01-25',
       status            = 'published',
       results_published = false
 where slug = 'metamorfoz-2026';

-- 4. METAMORFOZ'un end_date'i yanlislikla 2026-02-14 kalmis (etiket degisimi
-- sirasinda) -> gercek yarisma tek gundu (22.12.2024), duzeltilir.
update public.events
   set end_date = start_date
 where slug = 'metamorfoz-4';

-- =====================================================================
-- DOGRULAMA
-- =====================================================================
select slug, title, subtitle, city, start_date, end_date, status, results_published
  from public.events
 order by start_date desc;
