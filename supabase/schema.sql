-- HomiQ Finance v1 schema
-- Run in Supabase SQL Editor. Intended for the three approved owners only.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'owner' check (role in ('owner')),
  is_active boolean not null default true,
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

create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  party_type text not null default 'other' check (party_type in ('customer','supplier','owner','merchant','employee','other')),
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  txn_no text unique,
  txn_date date not null default current_date,
  txn_type text not null,
  party_id uuid references public.parties(id) on delete set null,
  description text,
  status text not null default 'draft' check (status in ('draft','posted','void')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.transaction_lines (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  account_id uuid not null references public.financial_accounts(id),
  party_id uuid references public.parties(id) on delete set null,
  description text,
  debit numeric(14,2) not null default 0 check (debit >= 0),
  credit numeric(14,2) not null default 0 check (credit >= 0),
  created_at timestamptz not null default now(),
  check (not (debit > 0 and credit > 0)),
  check (debit > 0 or credit > 0)
);

create table if not exists public.obligations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  direction text not null check (direction in ('receivable','payable')),
  amount numeric(14,2) not null check (amount > 0),
  due_date date,
  status text not null default 'open' check (status in ('open','partial','settled','cancelled')),
  party_id uuid references public.parties(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  description text not null,
  amount numeric(14,2) not null check (amount > 0),
  deposit_date date not null default current_date,
  party_id uuid references public.parties(id) on delete set null,
  status text not null default 'held' check (status in ('held','refunded','applied')),
  account_id uuid references public.financial_accounts(id),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.account_transfers (
  id uuid primary key default gen_random_uuid(),
  transfer_date date not null default current_date,
  from_account_id uuid not null references public.financial_accounts(id),
  to_account_id uuid not null references public.financial_accounts(id),
  amount numeric(14,2) not null check (amount > 0),
  description text,
  created_at timestamptz not null default now(),
  check (from_account_id <> to_account_id)
);

create table if not exists public.account_adjustments (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.financial_accounts(id),
  adjustment_date date not null default current_date,
  amount numeric(14,2) not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  table_name text not null,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

-- Only active profiles can access shared company data.
create or replace function public.is_active_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_active = true and p.role = 'owner'
  );
$$;

alter table public.profiles enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.parties enable row level security;
alter table public.transactions enable row level security;
alter table public.transaction_lines enable row level security;
alter table public.obligations enable row level security;
alter table public.deposits enable row level security;
alter table public.account_transfers enable row level security;
alter table public.account_adjustments enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "profile self read" on public.profiles;
create policy "profile self read" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "owners read shared profiles" on public.profiles;
create policy "owners read shared profiles" on public.profiles for select to authenticated using (public.is_active_owner());

-- Remove the broad policies created during the earlier setup.
drop policy if exists "Authenticated users manage financial accounts" on public.financial_accounts;
drop policy if exists "Authenticated users manage parties" on public.parties;
drop policy if exists "Authenticated users manage transactions" on public.transactions;
drop policy if exists "Authenticated users manage transaction lines" on public.transaction_lines;
drop policy if exists "Authenticated users manage obligations" on public.obligations;
drop policy if exists "Authenticated users manage deposits" on public.deposits;
drop policy if exists "Authenticated users manage transfers" on public.account_transfers;
drop policy if exists "Authenticated users manage adjustments" on public.account_adjustments;
drop policy if exists "Authenticated users manage audit logs" on public.audit_logs;
drop policy if exists "Authenticated users manage owner accounts" on public.owner_accounts;

drop policy if exists "active owners manage financial_accounts" on public.financial_accounts;
create policy "active owners manage financial_accounts" on public.financial_accounts
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage parties" on public.parties;
create policy "active owners manage parties" on public.parties
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage transactions" on public.transactions;
create policy "active owners manage transactions" on public.transactions
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage transaction_lines" on public.transaction_lines;
create policy "active owners manage transaction_lines" on public.transaction_lines
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage obligations" on public.obligations;
create policy "active owners manage obligations" on public.obligations
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage deposits" on public.deposits;
create policy "active owners manage deposits" on public.deposits
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage account_transfers" on public.account_transfers;
create policy "active owners manage account_transfers" on public.account_transfers
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners manage account_adjustments" on public.account_adjustments;
create policy "active owners manage account_adjustments" on public.account_adjustments
  for all to authenticated using (public.is_active_owner()) with check (public.is_active_owner());

drop policy if exists "active owners read audit logs" on public.audit_logs;
create policy "active owners read audit logs" on public.audit_logs for select to authenticated using (public.is_active_owner());
drop policy if exists "active owners insert audit logs" on public.audit_logs;
create policy "active owners insert audit logs" on public.audit_logs for insert to authenticated with check (public.is_active_owner());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.financial_accounts, public.parties,
  public.transactions, public.transaction_lines, public.obligations, public.deposits,
  public.account_transfers, public.account_adjustments to authenticated;
grant select on public.profiles, public.audit_logs to authenticated;
grant insert on public.audit_logs to authenticated;

-- Seed the three owner profiles already created in this project.
insert into public.profiles (id, full_name, role, is_active)
select id,
       case id
         when 'b184574a-52ee-49f4-8426-2de536c75c48'::uuid then 'awad'
         when 'c3cd562e-da98-4b19-9114-ae19a18d36a1'::uuid then 'ayman'
         when '771a79f5-a1c7-418a-8aae-d1a3ab357ad3'::uuid then 'ali'
         else 'Owner'
       end,
       'owner', true
from auth.users
where id in (
  'b184574a-52ee-49f4-8426-2de536c75c48',
  'c3cd562e-da98-4b19-9114-ae19a18d36a1',
  '771a79f5-a1c7-418a-8aae-d1a3ab357ad3'
)
on conflict (id) do update set role='owner', is_active=true;

insert into public.financial_accounts (name, account_type, opening_balance, current_balance)
select seed.name, seed.account_type, 0, 0
from (values
  ('الخزنة الرئيسية','cash'),
  ('الحساب البنكي','bank'),
  ('إنستاباي','wallet'),
  ('العهدة','custody')
) as seed(name, account_type)
where not exists (
  select 1 from public.financial_accounts a where a.name = seed.name
);
