import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

export default function AuditList() {
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/audits')
      .then(setAudits)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="page">
      <header className="page-header split">
        <div><h1>Audit</h1><p>Daftar hasil pemeriksaan</p></div>
      </header>
      {error && <ErrorMessage message={error} />}
      {!error && (audits.length ? (
        <div className="item-list">
          {audits.map((audit) => {
            const deposit = audit.deposits;
            const difference = Number(audit.actual_weight_kg) - Number(deposit?.weight_kg || 0);
            return (
              <Link className="list-card" key={audit.id} to={`/audits/${audit.id}`}>
                <div><strong>{deposit?.depositor_name || '-'}</strong><span>{deposit?.waste_categories?.name || '-'}</span></div>
                <div className="card-meta"><span>Hasil: {audit.result}</span><span>Selisih: {difference.toFixed(2)} kg</span></div>
              </Link>
            );
          })}
        </div>
      ) : <p className="empty-state">Belum ada hasil audit.</p>)}
    </div>
  );
}
