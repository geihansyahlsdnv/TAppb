export default function StatusBadge({ status }) {
  const label = status === 'audited' ? 'Sudah diaudit' : 'Menunggu audit';
  return <span className={`status-badge ${status}`}>{label}</span>;
}
