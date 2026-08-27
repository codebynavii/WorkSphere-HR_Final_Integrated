export default function EmptyState({ icon = 'bi-inbox', title = 'No records found.', subtitle = 'Try changing your search or filter.' }) {
  return (
    <div className="ws-empty-state">
      <i className={`bi ${icon}`}></i>
      <div className="fw-semibold text-dark">{title}</div>
      <div className="small mt-1">{subtitle}</div>
    </div>
  );
}
