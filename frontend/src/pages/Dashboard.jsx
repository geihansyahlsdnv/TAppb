import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/reports/summary')
      .then(setSummary)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!summary) return <ErrorMessage message="Ringkasan belum tersedia." />;

  return (
    <div className="page">
      <header className="page-header"><h1>Dashboard</h1><p>Ringkasan setoran daur ulang</p></header>
      <section className="summary-grid" aria-label="Ringkasan setoran">
        <article className="summary-card"><span>Total Setoran</span><strong>{summary.total_deposits}</strong></article>
        <article className="summary-card"><span>Total Berat</span><strong>{summary.total_weight_kg} kg</strong></article>
        <article className="summary-card"><span>Pending</span><strong>{summary.pending_count}</strong></article>
        <article className="summary-card"><span>Sudah Diaudit</span><strong>{summary.audited_count}</strong></article>
      </section>
      <section>
        <h2>Rincian Kategori</h2>
        {summary.categories?.length ? (
          <div className="category-list">
            {summary.categories.map((category) => (
              <article className="category-card" key={category.name}>
                <strong>{category.name}</strong><span>{category.count} setoran</span><span>{category.total_weight_kg} kg</span>
              </article>
            ))}
          </div>
        ) : <p className="empty-state">Belum ada data kategori.</p>}
      </section>
    </div>
  );
}
