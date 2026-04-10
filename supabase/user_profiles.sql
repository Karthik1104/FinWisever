create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_key text not null unique,
  owner_email text,
  full_name text,
  primary_goal text,
  monthly_budget numeric(12, 2),
  motivation_anchor text,
  proud_win text,
  emotional_trigger text,
  financial_pain_point text,
  identity_check text,
  reward_style text,
  savings_check text,
  spending_leak_category text,
  next_month_focus text,
  categories_to_reduce text[] default '{}',
  created_at timestamptz not null default now()
);
