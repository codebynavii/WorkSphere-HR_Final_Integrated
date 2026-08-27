import PageHeader from './PageHeader';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import { useApiList } from '../hooks/useApiList';
import { notificationService } from '../services/notificationService';

const ICONS = { LEAVE: 'bi-airplane-fill', ANNOUNCEMENT: 'bi-megaphone-fill', ATTENDANCE: 'bi-calendar-check-fill', GENERAL: 'bi-bell-fill' };

export default function NotificationsList() {
  const { rows, loading, reload } = useApiList(notificationService.list, {});

  const markRead = async (id) => {
    await notificationService.markRead(id);
    reload();
  };

  const markAll = async () => {
    await notificationService.markAllRead();
    reload();
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay up to date with leave decisions, announcements, and more"
        actions={<button className="btn btn-ws-outline" onClick={markAll}><i className="bi bi-check2-all me-1"></i>Mark all read</button>}
      />

      {loading ? <LoadingSpinner label="Loading notifications..." /> : rows.length === 0 ? (
        <EmptyState icon="bi-bell" title="No notifications yet." subtitle="You're all caught up." />
      ) : (
        <div className="ws-card">
          {rows.map((n) => (
            <div key={n.id} className={`d-flex align-items-start gap-3 p-3 border-bottom ${!n.is_read ? 'bg-light' : ''}`}>
              <div className="ws-icon-btn" style={{ cursor: 'default' }}>
                <i className={`bi ${ICONS[n.notification_type] || 'bi-bell-fill'}`}></i>
              </div>
              <div className="flex-grow-1">
                <div className="fw-semibold small">{n.title}</div>
                <div className="text-muted small">{n.message}</div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>{new Date(n.created_at).toLocaleString()}</div>
              </div>
              {!n.is_read && (
                <button className="btn btn-sm btn-ws-outline" onClick={() => markRead(n.id)}>Mark read</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
