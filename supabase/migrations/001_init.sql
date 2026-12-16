-- 丸丸大排檔：客製化章魚燒 — Supabase PostgreSQL Schema
-- Execute this migration in your Supabase SQL Editor or via Supabase CLI / MCP.

create extension if not exists pgcrypto;

-- 1. Players table (stores stall coins, best score, unlocked/active shop items, preferences)
create table if not exists public.players (
  id uuid primary key,
  stall_name text not null default '丸丸大排檔',
  coins integer not null default 450 check (coins >= 0),
  best_revenue integer not null default 1280 check (best_revenue >= 0),
  rounds_completed integer not null default 0 check (rounds_completed >= 0),
  unlocked_shop_ids text[] not null default '{}',
  active_shop_ids text[] not null default '{}',
  sound_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Round summaries table (stores each completed challenge round)
create table if not exists public.round_summaries (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  round_number integer not null check (round_number >= 1),
  total_revenue integer not null check (total_revenue >= 0),
  base_revenue integer not null check (base_revenue >= 0),
  filling_bonus integer not null check (filling_bonus >= 0),
  heat_tip integer not null check (heat_tip >= 0),
  combo_bonus integer not null check (combo_bonus >= 0),
  max_combo integer not null check (max_combo >= 0),
  average_accuracy integer not null check (average_accuracy >= 0 and average_accuracy <= 100),
  average_rating numeric(3, 1) not null check (average_rating >= 0 and average_rating <= 5),
  grade text not null check (grade in ('S', 'A', 'B')),
  grade_label text not null,
  headline text not null,
  orders_count integer not null default 0 check (orders_count >= 0),
  created_at timestamptz not null default now()
);

-- 3. Order reviews table (stores individual served customer orders within each round)
create table if not exists public.order_reviews (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.round_summaries(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  order_number integer not null check (order_number >= 1),
  customer_id text not null,
  customer_name text not null,
  customer_avatar text not null,
  fillings_used text[] not null default '{}',
  sauces_used text[] not null default '{}',
  payout integer not null check (payout >= 0),
  base_revenue integer not null check (base_revenue >= 0),
  filling_bonus integer not null check (filling_bonus >= 0),
  heat_tip integer not null check (heat_tip >= 0),
  combo_bonus integer not null check (combo_bonus >= 0),
  rating numeric(2, 1) not null check (rating >= 0 and rating <= 5),
  status_tag text not null,
  accuracy integer not null check (accuracy >= 0 and accuracy <= 100),
  created_at timestamptz not null default now()
);

-- 4. Free-mode creations table (custom takoyaki recipes)
create table if not exists public.free_creations (
  id text primary key,
  player_id uuid not null references public.players(id) on delete cascade,
  title text not null,
  fillings text[] not null default '{}',
  sauces text[] not null default '{}',
  heat integer not null check (heat >= 0 and heat <= 100),
  display_time text not null,
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_players_best_revenue
  on public.players (best_revenue desc);

create index if not exists idx_round_summaries_player_created
  on public.round_summaries (player_id, created_at desc);

create index if not exists idx_order_reviews_round_id
  on public.order_reviews (round_id, order_number asc);

create index if not exists idx_free_creations_player_created
  on public.free_creations (player_id, created_at desc);

-- Auto-update updated_at on players
create or replace function public.set_players_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_players_updated_at on public.players;
create trigger trg_players_updated_at
  before update on public.players
  for each row
  execute function public.set_players_updated_at();

-- Enable Row Level Security (backend uses service_role key; deny direct anon/authenticated REST access by default)
alter table public.players enable row level security;
alter table public.round_summaries enable row level security;
alter table public.order_reviews enable row level security;
alter table public.free_creations enable row level security;

-- Clean up any previously created public policy so player rows remain server-mediated
drop policy if exists "Allow public read leaderboard fields" on public.players;
