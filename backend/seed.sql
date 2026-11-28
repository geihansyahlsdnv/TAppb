insert into waste_categories (id, name) values
  ('10000000-0000-0000-0000-000000000001', 'Plastik'),
  ('10000000-0000-0000-0000-000000000002', 'Kertas'),
  ('10000000-0000-0000-0000-000000000003', 'Logam'),
  ('10000000-0000-0000-0000-000000000004', 'Kaca'),
  ('10000000-0000-0000-0000-000000000005', 'Elektronik')
on conflict (name) do nothing;

insert into deposits (id, depositor_name, category_id, weight_kg, deposit_date, status, notes) values
  ('20000000-0000-0000-0000-000000000001', 'Ayu Lestari', '10000000-0000-0000-0000-000000000001', 12.50, '2026-11-20', 'audited', 'Botol plastik bekas'),
  ('20000000-0000-0000-0000-000000000002', 'Budi Santoso', '10000000-0000-0000-0000-000000000002', 8.75, '2026-11-21', 'audited', 'Kertas karton'),
  ('20000000-0000-0000-0000-000000000003', 'Citra Dewi', '10000000-0000-0000-0000-000000000003', 15.20, '2026-11-22', 'audited', 'Kaleng bekas'),
  ('20000000-0000-0000-0000-000000000004', 'Dimas Pratama', '10000000-0000-0000-0000-000000000004', 6.30, '2026-11-23', 'audited', 'Botol kaca'),
  ('20000000-0000-0000-0000-000000000005', 'Eka Putri', '10000000-0000-0000-0000-000000000005', 3.40, '2026-11-24', 'pending', 'Bekas elektronik rumah tangga'),
  ('20000000-0000-0000-0000-000000000006', 'Farhan Aditya', '10000000-0000-0000-0000-000000000001', 9.80, '2026-11-25', 'pending', 'Kemasan plastik'),
  ('20000000-0000-0000-0000-000000000007', 'Gita Maharani', '10000000-0000-0000-0000-000000000002', 11.10, '2026-11-26', 'pending', 'Kertas kantor'),
  ('20000000-0000-0000-0000-000000000008', 'Hadi Kusuma', '10000000-0000-0000-0000-000000000003', 7.25, '2026-11-27', 'pending', 'Paku dan logam kecil');

insert into audits (deposit_id, auditor_name, actual_weight_kg, result, notes) values
  ('20000000-0000-0000-0000-000000000001', 'Petugas 1', 12.50, 'sesuai', 'Berat sesuai'),
  ('20000000-0000-0000-0000-000000000002', 'Petugas 2', 8.50, 'selisih', 'Berat aktual lebih ringan'),
  ('20000000-0000-0000-0000-000000000003', 'Petugas 1', 15.20, 'sesuai', 'Berat sesuai'),
  ('20000000-0000-0000-0000-000000000004', 'Petugas 3', 0.00, 'ditolak', 'Kontaminasi kaca');
