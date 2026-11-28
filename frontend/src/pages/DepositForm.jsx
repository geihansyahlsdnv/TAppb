import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function DepositForm() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ depositor_name: '', category_id: '', weight_kg: '', deposit_date: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCategories = useCallback(() => {
    apiRequest('/api/categories')
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Format data kategori dari API tidak valid.');
        setCategories(data);
      })
      .catch((err) => {
        setError(err.message === 'Failed to fetch'
          ? 'Tidak dapat terhubung ke backend. Pastikan server API sudah berjalan.'
          : err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.depositor_name.trim()) return setError('Nama penyetor wajib diisi.');
    if (!form.category_id) return setError('Kategori wajib dipilih.');
    if (!form.weight_kg || Number(form.weight_kg) <= 0) return setError('Berat setoran harus lebih dari 0.');
    setError('');
    try {
      await apiRequest('/api/deposits', {
        method: 'POST',
        body: JSON.stringify({ ...form, weight_kg: Number(form.weight_kg), status: 'pending', deposit_date: form.deposit_date || undefined }),
      });
      navigate('/deposits');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  if (!categories.length) {
    return (
      <div className="page">
        <header className="page-header"><h1>Tambah Setoran</h1></header>
        {error ? <ErrorMessage message={error} /> : <p className="empty-state">Belum ada kategori. Pastikan kategori sudah ditambahkan di Supabase.</p>}
        <button
          className="primary-button"
          type="button"
          onClick={() => {
            setLoading(true);
            setError('');
            loadCategories();
          }}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header"><h1>Tambah Setoran</h1></header>
      {error && <ErrorMessage message={error} />}
      <form className="form-card" onSubmit={submit}>
        <label>Nama Penyetor<input value={form.depositor_name} onChange={(event) => update('depositor_name', event.target.value)} /></label>
        <label>Kategori<select value={form.category_id} onChange={(event) => update('category_id', event.target.value)}>
          <option value="">Pilih kategori</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select></label>
        <label>Berat (kg)<input type="number" step="0.01" min="0.01" value={form.weight_kg} onChange={(event) => update('weight_kg', event.target.value)} /></label>
        <label>Tanggal<input type="date" value={form.deposit_date} onChange={(event) => update('deposit_date', event.target.value)} /></label>
        <label>Catatan<textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} /></label>
        <button className="primary-button" type="submit">Simpan Setoran</button>
      </form>
    </div>
  );
}
