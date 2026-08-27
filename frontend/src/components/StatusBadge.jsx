const STATUS_MAP = {
  ACTIVE: 'success', PRESENT: 'success', APPROVED: 'success',
  INACTIVE: 'neutral', ABSENT: 'danger', REJECTED: 'danger', CANCELLED: 'neutral',
  PENDING: 'warning', HALF_DAY: 'warning', LEAVE: 'info',
  URGENT: 'danger', IMPORTANT: 'warning', NORMAL: 'info',
};

const ICON_MAP = {
  ACTIVE: 'bi-check-circle-fill', PRESENT: 'bi-check-circle-fill', APPROVED: 'bi-check-circle-fill',
  INACTIVE: 'bi-slash-circle', ABSENT: 'bi-x-circle-fill', REJECTED: 'bi-x-circle-fill', CANCELLED: 'bi-x-circle',
  PENDING: 'bi-hourglass-split', HALF_DAY: 'bi-hourglass-split', LEAVE: 'bi-airplane-fill',
  URGENT: 'bi-exclamation-triangle-fill', IMPORTANT: 'bi-info-circle-fill', NORMAL: 'bi-flag-fill',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  const variant = STATUS_MAP[status] || 'neutral';
  const icon = ICON_MAP[status];
  const label = status.replaceAll('_', ' ');
  return (
    <span className={`ws-badge ws-badge-${variant}`}>
      {icon && <i className={`bi ${icon}`}></i>}
      {label}
    </span>
  );
}
