import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function AuditForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const presetDepositId = searchParams.get('deposit_id') || '';
  const [deposits, setDeposits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ deposit_id: presetDepositId, category_id: '', auditor_name: '', actual_weight_kg: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest('/api/deposits?status=pending'),
      apiRequest('/api/categories')
    ])
      .then(([pendingDeposits, availableCategories]) => {
        setDeposits(pendingDeposits);
        setCategories(availableCategories);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const selectedDeposit = deposits.find((deposit) => deposit.id === form.deposit_id);

  async function submit(event) {
    event.preventDefault();
    if (!form.deposit_id) return setError('Setoran wajib dipilih.');
    if (!form.category_id) return setError('Kategori hasil audit wajib dipilih.');
    if (!form.auditor_name.trim()) return setError('Nama auditor wajib diisi.');
    if (form.actual_weight_kg === '' || Number(form.actual_weight_kg) < 0) return setError('Berat aktual harus berupa angka tidak negatif.');
    setError('');
    try {
      await apiRequest('/api/audits', {
        method: 'POST',
        body: JSON.stringify({ ...form, auditor_name: form.auditor_name.trim(), actual_weight_kg: Number(form.actual_weight_kg) }),
      });
      navigate('/audits');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="page">
      <header className="page-header"><h1>Tambah Audit</h1></header>
      {error && <ErrorMessage message={error} />}
      {selectedDeposit && (
        <div className="comparison-card">
          <strong>{selectedDeposit.depositor_name}</strong>
          <span>Berat tercatat: {selectedDeposit.weight_kg} kg</span>
        </div>
      )}
      {deposits.length ? (
        <form className="form-card" onSubmit={submit}>
          <label>Setoran<select value={form.deposit_id} onChange={(event) => update('deposit_id', event.target.value)}>
            <option value="">Pilih setoran pending</option>
            {deposits.map((deposit) => (
              <option key={deposit.id} value={deposit.id}>{deposit.depositor_name} - {deposit.weight_kg} kg</option>
            ))}
          </select></label>
          <label>Kategori hasil pemeriksaan<select value={form.category_id} onChange={(event) => update('category_id', event.target.value)}>
            <option value="">Pilih kategori sampah</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select></label>
          <label>Nama Auditor<input value={form.auditor_name} onChange={(event) => update('auditor_name', event.target.value)} /></label>
          <label>Berat Aktual (kg)<input type="number" step="0.01" min="0" value={form.actual_weight_kg} onChange={(event) => update('actual_weight_kg', event.target.value)} /></label>
          <label>Catatan<textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} /></label>
          <button className="primary-button" type="submit">Simpan Audit</button>
        </form>
      ) : <p className="empty-state">Tidak ada setoran pending untuk diaudit.</p>}
    </div>
  );
}
