insert into waste_categories (id, name) values
  ('10000000-0000-0000-0000-000000000001', 'Plastik'),
  ('10000000-0000-0000-0000-000000000002', 'Kertas'),
  ('10000000-0000-0000-0000-000000000003', 'Logam'),
  ('10000000-0000-0000-0000-000000000004', 'Kaca'),
  ('10000000-0000-0000-0000-000000000005', 'Elektronik'),
  ('10000000-0000-0000-0000-000000000006', 'Belum terpilah')
on conflict (name) do nothing;

insert into deposits (id, depositor_name, category_id, weight_kg, deposit_date, status, notes) values
  ('20000000-0000-0000-0000-000000000002', 'jane', '10000000-0000-0000-0000-000000000002', 8.75, '2026-11-21', 'audited', 'Kertas karton'),
  ('20000000-0000-0000-0000-000000000003', 'doe', '10000000-0000-0000-0000-000000000003', 15.20, '2026-11-22', 'audited', 'Kaleng bekas'),
  
insert into audits (
  deposit_id,
  category_id,
  deposit_snapshot,
  auditor_name,
  actual_weight_kg,
  notes
)
select
  d.id,
  seed.category_id,
  jsonb_build_object(
    'deposit_id', d.id,
    'depositor_name', d.depositor_name,
    'category_id', d.category_id,
    'category_name', original_category.name,
    'weight_kg', d.weight_kg,
    'deposit_date', d.deposit_date,
    'notes', d.notes
  ),
  seed.auditor_name,
  seed.actual_weight_kg,
  seed.notes
from (
  values
    ('20000000-0000-0000-0000-000000000001'::uuid, '10000000-0000-0000-0000-000000000001'::uuid, 'Petugas 1', 12.50::numeric, 'Botol plastik bekas'),
) as seed(deposit_id, category_id, auditor_name, actual_weight_kg, notes)
join deposits d on d.id = seed.deposit_id
join waste_categories original_category on original_category.id = d.category_id;
