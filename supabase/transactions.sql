create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  owner_key text not null,
  owner_email text,
  amount numeric(12, 2) not null check (amount >= 0),
  category text not null,
  description text,
  type text not null check (type in ('inflow', 'outflow')),
  transaction_date timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists transactions_owner_key_idx
  on public.transactions (owner_key, transaction_date desc);
