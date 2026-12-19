-- ============================================================
-- Velora — Supabase cədvəli
-- Supabase → SQL Editor → New query → bu faylı yapışdırın → Run
-- ============================================================

create table if not exists public.leads (
  id           bigint generated always as identity primary key,
  name         text not null check (char_length(name) between 2 and 100),
  phone        text not null check (char_length(phone) between 7 and 20),
  product      text check (char_length(product) <= 100),
  message      text check (char_length(message) <= 1000),
  source_page  text,
  -- Analitika dərsi üçün: müraciət hansı kampaniyadan gəlib
  utm_source   text,
  utm_medium   text,
  utm_campaign text,
  created_at   timestamptz not null default now()
);

-- RLS: sətir səviyyəsində təhlükəsizlik — MƏCBURİDİR
alter table public.leads enable row level security;

-- Ziyarətçiyə (anon) YALNIZ yeni sətir əlavə etmək icazəsi.
-- Oxumaq, dəyişmək, silmək icazəsi yoxdur — müraciətləri
-- yalnız siz Supabase panelindən (Table Editor) görürsünüz.
drop policy if exists "anon can insert leads" on public.leads;
create policy "anon can insert leads"
  on public.leads
  for insert
  to anon
  with check (true);

grant insert on public.leads to anon;
