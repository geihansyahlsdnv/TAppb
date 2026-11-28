import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';

export default function DepositList() {
  const [deposits, setDeposits] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiRequest(`/api/deposits${filter ? `?status=${filter}` : ''}`)
      .then(setDeposits)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="page">
      <header className="page-header split">
        <div><h1>Setoran</h1><p>Daftar setoran sampah</p></div>
        <Link className="primary-button" to="/deposits/new">+ Tambah</Link>
      </header>
      <div className="filter-row" aria-label="Filter status">
        {[['', 'Semua'], ['pending', 'Pending'], ['audited', 'Sudah Diaudit']].map(([value, label]) => (
          <button key={value} type="button" className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{label}</button>
        ))}
      </div>
      {loading && <Loading />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && (deposits.length ? (
        <div className="item-list">
          {deposits.map((deposit) => (
            <Link className="list-card" key={deposit.id} to={`/deposits/${deposit.id}`}>
              <div><strong>{deposit.depositor_name}</strong><span>{deposit.waste_categories?.name || '-'}</span></div>
              <div className="card-meta"><span>{deposit.weight_kg} kg</span><span>{deposit.deposit_date}</span></div>
              <StatusBadge status={deposit.status} />
            </Link>
          ))}
        </div>
      ) : <p className="empty-state">Belum ada setoran.</p>)}
    </div>
  );
}
