-- =====================================================================
-- CİNSİYET (F / M) ALANI
-- ---------------------------------------------------------------------
-- Amaç: her performansa cinsiyet kodu (F / M / FF / MM / FM) eklenir.
-- Kayıt formunda cinsiyet belirlendiğinde aynı kod sisteme otomatik
-- düşecek (F = Kadın, M = Erkek; çift kategorilerde FF/MM/FM).
--
-- NOT 1: view'lar DROP EDİLMEZ, CREATE OR REPLACE ile güncellenir ->
--        mevcut GRANT'lar (anon/authenticated) korunur.
-- NOT 2: Bu dosyadan SONRA supabase/import-metam4.sql de çalıştırılmalı
--        (import fonksiyonu gender kolonunu yazar).
--
-- NOT 3: Mevcut performansların cinsiyeti uygulama tarafında türetiliyor
--        (kategori başlığından) ve panelden elle de yazılabilir; bu yüzden
--        burada geriye dönük UPDATE yok (riski yüksek, gereksiz).
--
-- KULLANIM: Supabase SQL Editor'a yapıştırıp Run'a bas.
-- =====================================================================

-- 1) Kolon
alter table public.performances
  add column if not exists gender text;

-- 2) Kısıt (geçersiz değer gelmesin)
alter table public.performances
  drop constraint if exists performances_gender_check;

alter table public.performances
  add constraint performances_gender_check
  check (gender is null or gender in ('F','M','FF','MM','FM'));

-- 3) Kamuya açık view'lar (kolon en sona ekleniyor)
create or replace view public.public_performances
with (security_invoker = false) as
select
  p.id,
  p.event_category_id,
  p.club_id,
  c.name  as club_name,
  c.slug  as club_slug,
  p.bib_number,
  p.display_name,
  p.is_guest,
  p.guest_number,
  p.choreography_title,
  p.gender
from public.performances p
left join public.clubs c on c.id = p.club_id;

create or replace view public.public_results
with (security_invoker = false) as
select
  r.id,
  r.performance_id,
  r.round,
  r.place,
  r.place_label,
  r.sum,
  r.marks,
  r.qualified_for_final,
  pp.display_name,
  pp.choreography_title,
  pp.guest_number,
  pp.bib_number,
  pp.club_id,
  pp.club_name,
  pp.event_category_id,
  pp.gender
from public.results r
join public.public_performances pp on pp.id = r.performance_id;

-- =====================================================================
-- DOĞRULAMA
-- =====================================================================
select gender, count(*) as performans
  from public.performances
 group by gender
 order by 1 nulls first;
