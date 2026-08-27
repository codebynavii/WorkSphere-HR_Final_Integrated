import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { dashboardService } from '../../services/dashboardService';

export default function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.employee().then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (!data) return <EmptyState title="Unable to load dashboard" />;

  return (
    <div>
      <PageHeader title="My Dashboard" subtitle="Your attendance, leave, and updates in one place" />

      <div className="row g-3 row-cols-2 row-cols-md-4 mb-4">
        <div className="col"><StatCard icon="bi-calendar-check-fill" label="Present Days This Month" value={data.stats.present_days_this_month} variant={1} /></div>
        <div className="col"><StatCard icon="bi-hourglass-split" label="Pending Leave Requests" value={data.stats.pending_leave_requests} variant={3} /></div>
        <div className="col">
          <div className="ws-stat-card ws-grad-2">
            <div className="ws-stat-icon"><i className="bi bi-clock-fill"></i></div>
            <div className="ws-stat-value" style={{ fontSize: '1.1rem' }}>{data.today_attendance ? data.today_attendance.status.replaceAll('_', ' ') : 'Not marked'}</div>
            <div className="ws-stat-label">Today's Attendance</div>
          </div>
        </div>
        <div className="col">
          <div className="ws-stat-card ws-grad-4">
            <div className="ws-stat-icon"><i className="bi bi-airplane-fill"></i></div>
            <div className="ws-stat-value" style={{ fontSize: '1.1rem' }}>{data.leave_balance.reduce((s, b) => s + b.remaining_days, 0)} days</div>
            <div className="ws-stat-label">Total Leave Remaining</div>
          </div>
        </div>
      </div>

      <div className="ws-card ws-card-body mb-4">
        <h6 className="fw-semibold mb-3">Quick Actions</h6>
        <div className="d-flex gap-2 flex-wrap">
          <Link to="/employee/attendance" className="btn btn-ws-primary"><i className="bi bi-calendar-check me-1"></i>Mark Attendance</Link>
          <Link to="/employee/leaves/apply" className="btn btn-ws-outline"><i className="bi bi-send-plus me-1"></i>Apply Leave</Link>
          <Link to="/employee/profile" className="btn btn-ws-outline"><i className="bi bi-person me-1"></i>View Profile</Link>
          <Link to="/employee/attendance" className="btn btn-ws-outline"><i className="bi bi-calendar3 me-1"></i>View Attendance</Link>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="ws-card ws-card-body h-100">
            <h6 className="fw-semibold mb-3">Leave Balance</h6>
            {data.leave_balance.map((b) => (
              <div key={b.leave_type} className="mb-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">{b.leave_type_name}</span>
                  <span className="text-muted">Used: {b.used_days} · Remaining: {b.remaining_days}</span>
                </div>
                <div className="progress" style={{ height: 6, borderRadius: 999 }}>
                  <div className="progress-bar" style={{ width: `${(b.used_days / b.total_days) * 100}%`, background: 'var(--ws-primary)' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Recent Leave History</h6>
              <Link to="/employee/leaves" className="small">View all</Link>
            </div>
            {data.recent_leave_requests.length === 0 ? <EmptyState title="No leave history" /> : data.recent_leave_requests.map((l) => (
              <div key={l.id} className="py-2 border-bottom">
                <div className="d-flex justify-content-between">
                  <span className="small fw-semibold">{l.leave_type_name}</span>
                  <StatusBadge status={l.status} />
                </div>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>{l.start_date} to {l.end_date}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-3">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Announcements</h6>
              <Link to="/employee/announcements" className="small">View all</Link>
            </div>
            {data.announcements.length === 0 ? <EmptyState title="No announcements" /> : data.announcements.map((a) => (
              <div key={a.id} className="py-2 border-bottom small">
                <div className="fw-semibold">{a.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
