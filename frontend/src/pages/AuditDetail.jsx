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
  const snapshot = audit.deposit_snapshot || {};

  return (
    <div className="page">
      <header className="page-header"><h1>Detail Audit</h1></header>
      <article className="detail-card">
        <dl>
          <dt>Penyetor</dt><dd>{deposit?.depositor_name || snapshot.depositor_name || '-'}</dd>
          <dt>Kategori saat disetor</dt><dd>{snapshot.category_name || deposit?.waste_categories?.name || '-'}</dd>
          <dt>Kategori hasil audit</dt><dd>{audit.audited_category?.name || '-'}</dd>
          <dt>Berat tercatat</dt><dd>{snapshot.weight_kg ?? deposit?.weight_kg ?? '-'} kg</dd>
          <dt>Berat aktual</dt><dd>{audit.actual_weight_kg} kg</dd>
          <dt>Auditor</dt><dd>{audit.auditor_name}</dd>
          <dt>Waktu audit</dt><dd>{new Date(audit.audited_at).toLocaleString('id-ID')}</dd>
          <dt>Catatan audit</dt><dd>{audit.notes || '-'}</dd>
          <dt>Catatan saat disetor</dt><dd>{snapshot.notes || '-'}</dd>
        </dl>
        {!deposit && <p className="empty-state">Setoran telah dihapus. Detail di atas menggunakan snapshot yang tersimpan pada audit.</p>}
      </article>
      <div className="action-row"><button className="danger-button" type="button" onClick={removeAudit}>Hapus audit</button></div>
    </div>
  );
}
