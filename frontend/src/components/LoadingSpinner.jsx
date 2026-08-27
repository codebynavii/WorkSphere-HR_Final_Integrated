export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="ws-spinner-wrap">
      <div className="text-center">
        <div className="spinner-border" style={{ color: 'var(--ws-primary)' }} role="status">
          <span className="visually-hidden">{label}</span>
        </div>
        <div className="mt-2 text-muted small">{label}</div>
      </div>
    </div>
  );
}
