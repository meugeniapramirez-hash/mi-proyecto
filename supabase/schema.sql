-- ============================================================
-- Meal Planner – Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- ── Custom enum types ──────────────────────────────────────
create type meal_category as enum ('breakfast', 'lunch', 'snack', 'dinner');
create type weekday as enum ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');

-- ── profiles ───────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ── meals ──────────────────────────────────────────────────
create table public.meals (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  title                text not null,
  description          text,
  ingredients          text[] not null default '{}',
  protein_grams        numeric(6,1) not null default 0,
  calories             integer not null default 0,
  prep_time_minutes    integer not null default 0,
  category             meal_category not null,
  recipe_instructions  text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table public.meals enable row level security;

create policy "Users can manage own meals"
  on public.meals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── weekly_plans ───────────────────────────────────────────
create table public.weekly_plans (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  week_start_date  date not null,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, week_start_date)
);

alter table public.weekly_plans enable row level security;

create policy "Users can manage own weekly plans"
  on public.weekly_plans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── meal_entries ───────────────────────────────────────────
create table public.meal_entries (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  weekly_plan_id  uuid not null references public.weekly_plans(id) on delete cascade,
  meal_id         uuid not null references public.meals(id) on delete cascade,
  weekday         weekday not null,
  category        meal_category not null,
  created_at      timestamptz not null default now(),
  unique (weekly_plan_id, weekday, category)
);

alter table public.meal_entries enable row level security;

create policy "Users can manage own meal entries"
  on public.meal_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── shopping_lists ─────────────────────────────────────────
create table public.shopping_lists (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  weekly_plan_id  uuid references public.weekly_plans(id) on delete set null,
  name            text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.shopping_lists enable row level security;

create policy "Users can manage own shopping lists"
  on public.shopping_lists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── shopping_items ─────────────────────────────────────────
create table public.shopping_items (
  id                uuid primary key default gen_random_uuid(),
  shopping_list_id  uuid not null references public.shopping_lists(id) on delete cascade,
  ingredient        text not null,
  category          text,
  checked           boolean not null default false,
  created_at        timestamptz not null default now()
);

alter table public.shopping_items enable row level security;

-- RLS via join to shopping_lists (owns the list ⟹ owns the items)
create policy "Users can manage own shopping items"
  on public.shopping_items for all
  using (
    exists (
      select 1 from public.shopping_lists sl
      where sl.id = shopping_list_id
        and sl.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.shopping_lists sl
      where sl.id = shopping_list_id
        and sl.user_id = auth.uid()
    )
  );

-- ── nutrition_goals ────────────────────────────────────────
create table public.nutrition_goals (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade unique,
  daily_protein_grams  numeric(6,1) not null default 150,
  daily_calories       integer not null default 2000,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table public.nutrition_goals enable row level security;

create policy "Users can manage own nutrition goals"
  on public.nutrition_goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Auto-create profile on sign-up ────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );

  insert into public.nutrition_goals (user_id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── updated_at auto-refresh ────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at_profiles        before update on public.profiles        for each row execute function public.set_updated_at();
create trigger set_updated_at_meals           before update on public.meals           for each row execute function public.set_updated_at();
create trigger set_updated_at_weekly_plans    before update on public.weekly_plans    for each row execute function public.set_updated_at();
create trigger set_updated_at_shopping_lists  before update on public.shopping_lists  for each row execute function public.set_updated_at();
create trigger set_updated_at_nutrition_goals before update on public.nutrition_goals for each row execute function public.set_updated_at();
