begin;

insert into public.waste_categories (name)
values ('Belum terpilah')
on conflict (name) do nothing;

alter table public.audits
  add column if not exists category_id uuid,
  add column if not exists deposit_snapshot jsonb;

-- Older audits did not record an audit category; use the deposit's recorded category.
update public.audits a
set category_id = d.category_id
from public.deposits d
where a.deposit_id = d.id
  and a.category_id is null;

update public.audits a
set deposit_snapshot = jsonb_build_object(
  'deposit_id', d.id,
  'depositor_name', d.depositor_name,
  'category_id', d.category_id,
  'category_name', c.name,
  'weight_kg', d.weight_kg,
  'deposit_date', d.deposit_date,
  'notes', d.notes
)
from public.deposits d
join public.waste_categories c on c.id = d.category_id
where a.deposit_id = d.id
  and a.deposit_snapshot is null;

alter table public.audits
  alter column category_id set not null,
  alter column deposit_snapshot set not null,
  alter column deposit_id drop not null,
  alter column result drop not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'audits_category_id_fkey'
      and conrelid = 'public.audits'::regclass
  ) then
    alter table public.audits
      add constraint audits_category_id_fkey
      foreign key (category_id) references public.waste_categories(id);
  end if;
end
$$;

alter table public.audits
  drop constraint if exists audits_deposit_id_fkey,
  add constraint audits_deposit_id_fkey
    foreign key (deposit_id) references public.deposits(id) on delete set null;

commit;
