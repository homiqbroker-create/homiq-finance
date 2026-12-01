-- HomiQ Finance v1 schema
-- Run this file in Supabase SQL Editor while logged in as project owner.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('trader','client','supplier','owner','employee','other')),
  phone text,
  whatsapp text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  account_type text not null check (account_type in ('cash','bank','wallet','custody')),
  opening_balance numeric(14,2) not null default 0,
  current_balance numeric(14,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_no bigint generated always as identity unique,
  kind text not null check (kind in ('expense','income','deposit','transfer','adjustment')),
  total_amount numeric(14,2) not null check (total_amount > 0),
  description text,
  transaction_date date not null default current_date,
  contact_id uuid references public.contacts(id),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  reversed_at timestamptz,
  reversed_by uuid references auth.users(id)
);

create table if not exists public.transaction_lines (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id),
  financial_account_id uuid references public.financial_accounts(id),
  side text not null check (side in ('debit','credit')),
  amount numeric(14,2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.obligations (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id),
  direction text not null check (direction in ('receivable','payable')),
  total_amount numeric(14,2) not null check (total_amount > 0),
  settled_amount numeric(14,2) not null default 0 check (settled_amount >= 0),
  remaining_amount numeric(14,2) generated always as (total_amount - settled_amount) stored,
  description text,
  due_date date,
  status text not null default 'open' check (status in ('open','partial','settled','cancelled')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  obligation_id uuid not null references public.obligations(id),
  transaction_id uuid references public.transactions(id),
  amount numeric(14,2) not null check (amount > 0),
  settlement_date date not null default current_date,
  notes text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references public.contacts(id),
  transaction_id uuid references public.transactions(id),
  project_name text,
  unit_reference text,
  amount numeric(14,2) not null check (amount > 0),
  status text not null default 'held' check (status in ('held','refunded','applied','settled')),
  received_date date not null default current_date,
  notes text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.owners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_id uuid references public.contacts(id),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.owner_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.owners(id),
  account_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id),
  action text not null,
  table_name text not null,
  record_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable row-level security on all application tables.
alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_lines enable row level security;
alter table public.obligations enable row level security;
alter table public.settlements enable row level security;
alter table public.deposits enable row level security;
alter table public.owners enable row level security;
alter table public.owner_accounts enable row level security;
alter table public.audit_logs enable row level security;

-- v1: all authenticated users have equal access, as requested.
do $$
declare t text;
begin
  foreach t in array array['profiles','contacts','financial_accounts','transactions','transaction_lines','obligations','settlements','deposits','owners','owner_accounts','audit_logs']
  loop
    execute format('drop policy if exists "authenticated full access" on public.%I', t);
    execute format('create policy "authenticated full access" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Create a profile row automatically for each new Auth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name',''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Keep this project private: never expose the service_role key in frontend code.
