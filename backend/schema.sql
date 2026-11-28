create table waste_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table deposits (
  id uuid primary key default gen_random_uuid(),
  depositor_name text not null,
  category_id uuid not null references waste_categories(id),
  weight_kg numeric(10,2) not null check (weight_kg > 0),
  deposit_date date not null default current_date,
  status text not null default 'pending' check (status in ('pending', 'audited')),
  notes text
);

create table audits (
  id uuid primary key default gen_random_uuid(),
  deposit_id uuid not null unique references deposits(id) on delete cascade,
  auditor_name text not null,
  actual_weight_kg numeric(10,2) not null check (actual_weight_kg >= 0),
  result text not null check (result in ('sesuai', 'selisih', 'ditolak')),
  notes text,
  audited_at timestamptz not null default now()
);
