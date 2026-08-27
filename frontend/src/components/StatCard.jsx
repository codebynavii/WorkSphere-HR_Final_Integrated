export default function StatCard({ icon, label, value, variant = 1 }) {
  return (
    <div className={`ws-stat-card ws-grad-${variant}`}>
      <div className="ws-stat-icon">
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="ws-stat-value">{value}</div>
      <div className="ws-stat-label">{label}</div>
    </div>
  );
}
