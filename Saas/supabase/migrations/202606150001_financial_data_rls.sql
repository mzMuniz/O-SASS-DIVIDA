create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text,
  full_name text,
  access_status text not null default 'active',
  demo_seeded boolean not null default false,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date,
  source text not null,
  category text not null,
  value numeric(12,2) not null default 0,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  value numeric(12,2) not null default 0,
  due_day text,
  status text not null default 'pendente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.variable_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date,
  category text not null,
  value numeric(12,2) not null default 0,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  creditor text not null,
  total numeric(12,2) not null default 0,
  installment numeric(12,2) not null default 0,
  remaining integer not null default 0,
  interest numeric(8,2) not null default 0,
  status text not null default 'em dia',
  priority text not null default 'media',
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.financial_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target numeric(12,2) not null default 0,
  current numeric(12,2) not null default 0,
  deadline date,
  category text not null default 'outro',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.challenge_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day integer not null,
  title text not null,
  objective text,
  tasks jsonb not null default '[]'::jsonb,
  note text,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day)
);

create table if not exists public.plan_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month integer not null,
  objective text not null,
  task text not null,
  status text not null default 'nao iniciado',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  kiwify_order_id text unique,
  buyer_email text not null,
  product_id text,
  status text not null default 'pending',
  approved_at timestamptz,
  refunded_at timestamptz,
  canceled_at timestamptz,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_user_id_idx on public.profiles(user_id);
create index if not exists incomes_user_id_idx on public.incomes(user_id);
create index if not exists fixed_expenses_user_id_idx on public.fixed_expenses(user_id);
create index if not exists variable_expenses_user_id_idx on public.variable_expenses(user_id);
create index if not exists debts_user_id_idx on public.debts(user_id);
create index if not exists financial_goals_user_id_idx on public.financial_goals(user_id);
create index if not exists challenge_progress_user_id_idx on public.challenge_progress(user_id);
create index if not exists plan_tasks_user_id_idx on public.plan_tasks(user_id);
create index if not exists purchases_user_id_idx on public.purchases(user_id);
create index if not exists purchases_buyer_email_idx on public.purchases(buyer_email);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_incomes_updated_at on public.incomes;
create trigger set_incomes_updated_at before update on public.incomes
for each row execute function public.set_updated_at();

drop trigger if exists set_fixed_expenses_updated_at on public.fixed_expenses;
create trigger set_fixed_expenses_updated_at before update on public.fixed_expenses
for each row execute function public.set_updated_at();

drop trigger if exists set_variable_expenses_updated_at on public.variable_expenses;
create trigger set_variable_expenses_updated_at before update on public.variable_expenses
for each row execute function public.set_updated_at();

drop trigger if exists set_debts_updated_at on public.debts;
create trigger set_debts_updated_at before update on public.debts
for each row execute function public.set_updated_at();

drop trigger if exists set_financial_goals_updated_at on public.financial_goals;
create trigger set_financial_goals_updated_at before update on public.financial_goals
for each row execute function public.set_updated_at();

drop trigger if exists set_challenge_progress_updated_at on public.challenge_progress;
create trigger set_challenge_progress_updated_at before update on public.challenge_progress
for each row execute function public.set_updated_at();

drop trigger if exists set_plan_tasks_updated_at on public.plan_tasks;
create trigger set_plan_tasks_updated_at before update on public.plan_tasks
for each row execute function public.set_updated_at();

drop trigger if exists set_purchases_updated_at on public.purchases;
create trigger set_purchases_updated_at before update on public.purchases
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.incomes enable row level security;
alter table public.fixed_expenses enable row level security;
alter table public.variable_expenses enable row level security;
alter table public.debts enable row level security;
alter table public.financial_goals enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.plan_tasks enable row level security;
alter table public.purchases enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
for delete using (auth.uid() = user_id);

drop policy if exists "incomes_select_own" on public.incomes;
create policy "incomes_select_own" on public.incomes
for select using (auth.uid() = user_id);

drop policy if exists "incomes_insert_own" on public.incomes;
create policy "incomes_insert_own" on public.incomes
for insert with check (auth.uid() = user_id);

drop policy if exists "incomes_update_own" on public.incomes;
create policy "incomes_update_own" on public.incomes
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "incomes_delete_own" on public.incomes;
create policy "incomes_delete_own" on public.incomes
for delete using (auth.uid() = user_id);

drop policy if exists "fixed_expenses_select_own" on public.fixed_expenses;
create policy "fixed_expenses_select_own" on public.fixed_expenses
for select using (auth.uid() = user_id);

drop policy if exists "fixed_expenses_insert_own" on public.fixed_expenses;
create policy "fixed_expenses_insert_own" on public.fixed_expenses
for insert with check (auth.uid() = user_id);

drop policy if exists "fixed_expenses_update_own" on public.fixed_expenses;
create policy "fixed_expenses_update_own" on public.fixed_expenses
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "fixed_expenses_delete_own" on public.fixed_expenses;
create policy "fixed_expenses_delete_own" on public.fixed_expenses
for delete using (auth.uid() = user_id);

drop policy if exists "variable_expenses_select_own" on public.variable_expenses;
create policy "variable_expenses_select_own" on public.variable_expenses
for select using (auth.uid() = user_id);

drop policy if exists "variable_expenses_insert_own" on public.variable_expenses;
create policy "variable_expenses_insert_own" on public.variable_expenses
for insert with check (auth.uid() = user_id);

drop policy if exists "variable_expenses_update_own" on public.variable_expenses;
create policy "variable_expenses_update_own" on public.variable_expenses
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "variable_expenses_delete_own" on public.variable_expenses;
create policy "variable_expenses_delete_own" on public.variable_expenses
for delete using (auth.uid() = user_id);

drop policy if exists "debts_select_own" on public.debts;
create policy "debts_select_own" on public.debts
for select using (auth.uid() = user_id);

drop policy if exists "debts_insert_own" on public.debts;
create policy "debts_insert_own" on public.debts
for insert with check (auth.uid() = user_id);

drop policy if exists "debts_update_own" on public.debts;
create policy "debts_update_own" on public.debts
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "debts_delete_own" on public.debts;
create policy "debts_delete_own" on public.debts
for delete using (auth.uid() = user_id);

drop policy if exists "financial_goals_select_own" on public.financial_goals;
create policy "financial_goals_select_own" on public.financial_goals
for select using (auth.uid() = user_id);

drop policy if exists "financial_goals_insert_own" on public.financial_goals;
create policy "financial_goals_insert_own" on public.financial_goals
for insert with check (auth.uid() = user_id);

drop policy if exists "financial_goals_update_own" on public.financial_goals;
create policy "financial_goals_update_own" on public.financial_goals
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "financial_goals_delete_own" on public.financial_goals;
create policy "financial_goals_delete_own" on public.financial_goals
for delete using (auth.uid() = user_id);

drop policy if exists "challenge_progress_select_own" on public.challenge_progress;
create policy "challenge_progress_select_own" on public.challenge_progress
for select using (auth.uid() = user_id);

drop policy if exists "challenge_progress_insert_own" on public.challenge_progress;
create policy "challenge_progress_insert_own" on public.challenge_progress
for insert with check (auth.uid() = user_id);

drop policy if exists "challenge_progress_update_own" on public.challenge_progress;
create policy "challenge_progress_update_own" on public.challenge_progress
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "challenge_progress_delete_own" on public.challenge_progress;
create policy "challenge_progress_delete_own" on public.challenge_progress
for delete using (auth.uid() = user_id);

drop policy if exists "plan_tasks_select_own" on public.plan_tasks;
create policy "plan_tasks_select_own" on public.plan_tasks
for select using (auth.uid() = user_id);

drop policy if exists "plan_tasks_insert_own" on public.plan_tasks;
create policy "plan_tasks_insert_own" on public.plan_tasks
for insert with check (auth.uid() = user_id);

drop policy if exists "plan_tasks_update_own" on public.plan_tasks;
create policy "plan_tasks_update_own" on public.plan_tasks
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "plan_tasks_delete_own" on public.plan_tasks;
create policy "plan_tasks_delete_own" on public.plan_tasks
for delete using (auth.uid() = user_id);

drop policy if exists "purchases_select_own" on public.purchases;
create policy "purchases_select_own" on public.purchases
for select using (auth.uid() = user_id);
