export default function Loading({ message = 'Memuat data...' }) {
  return <div className="loading" role="status">{message}</div>;
}
