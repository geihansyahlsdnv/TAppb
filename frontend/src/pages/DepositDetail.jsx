import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';

export default function DepositDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deposit, setDeposit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/api/deposits/${id}`)
      .then(setDeposit)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function removeDeposit() {
    if (!window.confirm('Hapus setoran ini?')) return;
    try {
      await apiRequest(`/api/deposits/${id}`, { method: 'DELETE' });
      navigate('/deposits');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!deposit) return <p className="empty-state">Setoran tidak ditemukan.</p>;
  const audit = deposit.audits?.[0];

  return (
    <div className="page">
      <header className="page-header"><h1>Detail Setoran</h1></header>
      <article className="detail-card">
        <StatusBadge status={deposit.status} />
        <dl>
          <dt>Penyetor</dt><dd>{deposit.depositor_name}</dd>
          <dt>Kategori</dt><dd>{deposit.waste_categories?.name || '-'}</dd>
          <dt>Berat tercatat</dt><dd>{deposit.weight_kg} kg</dd>
          <dt>Tanggal</dt><dd>{deposit.deposit_date}</dd>
          <dt>Catatan</dt><dd>{deposit.notes || '-'}</dd>
        </dl>
        {audit && <div className="audit-result">
          <h2>Hasil Audit</h2>
          <p>Kategori hasil audit: {audit.audited_category?.name || '-'}</p>
          <p>Auditor: {audit.auditor_name}</p>
          <p>Berat aktual: {audit.actual_weight_kg} kg</p>
          <p>Catatan: {audit.notes || '-'}</p>
        </div>}
      </article>
      <div className="action-row">
        {deposit.status === 'pending' && <Link className="primary-button" to={`/audits/new?deposit_id=${deposit.id}`}>Audit setoran ini</Link>}
        <button className="danger-button" type="button" onClick={removeDeposit}>Hapus setoran</button>
      </div>
    </div>
  );
}
