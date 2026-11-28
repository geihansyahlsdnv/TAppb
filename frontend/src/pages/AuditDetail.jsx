import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function AuditDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/api/audits/${id}`)
      .then(setAudit)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function removeAudit() {
    if (!window.confirm('Hapus hasil audit ini?')) return;
    try {
      await apiRequest(`/api/audits/${id}`, { method: 'DELETE' });
      navigate('/audits');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!audit) return <p className="empty-state">Audit tidak ditemukan.</p>;
  const deposit = audit.deposits;
  const difference = Number(audit.actual_weight_kg) - Number(deposit?.weight_kg || 0);

  return (
    <div className="page">
      <header className="page-header"><h1>Detail Audit</h1></header>
      <article className="detail-card">
        <dl>
          <dt>Penyetor</dt><dd>{deposit?.depositor_name || '-'}</dd>
          <dt>Kategori</dt><dd>{deposit?.waste_categories?.name || '-'}</dd>
          <dt>Berat tercatat</dt><dd>{deposit?.weight_kg || '-'} kg</dd>
          <dt>Berat aktual</dt><dd>{audit.actual_weight_kg} kg</dd>
          <dt>Selisih berat</dt><dd>{difference.toFixed(2)} kg</dd>
          <dt>Auditor</dt><dd>{audit.auditor_name}</dd>
          <dt>Hasil</dt><dd>{audit.result}</dd>
          <dt>Waktu audit</dt><dd>{new Date(audit.audited_at).toLocaleString('id-ID')}</dd>
          <dt>Catatan</dt><dd>{audit.notes || '-'}</dd>
        </dl>
      </article>
      <div className="action-row"><button className="danger-button" type="button" onClick={removeAudit}>Hapus audit</button></div>
    </div>
  );
}
