import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { dashboardService } from '../../services/dashboardService';

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.manager().then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (!data) return <EmptyState title="Unable to load dashboard" />;

  return (
    <div>
      <PageHeader title="Manager Dashboard" subtitle="An overview of your team" />

      <div className="row g-3 row-cols-2 row-cols-md-4 mb-4">
        <div className="col"><StatCard icon="bi-people-fill" label="Team Members" value={data.stats.team_members} variant={1} /></div>
        <div className="col"><StatCard icon="bi-calendar-check-fill" label="Present Today" value={data.stats.present_today} variant={2} /></div>
        <div className="col"><StatCard icon="bi-airplane-fill" label="On Leave" value={data.stats.on_leave} variant={4} /></div>
        <div className="col"><StatCard icon="bi-hourglass-split" label="Pending Requests" value={data.stats.pending_requests} variant={5} /></div>
      </div>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Today's Team Attendance</h6>
              <Link to="/manager/attendance" className="small">View all</Link>
            </div>
            {data.team_attendance_today.length === 0 ? <EmptyState title="No attendance recorded yet today" /> : data.team_attendance_today.map((a) => (
              <div key={a.id} className="d-flex justify-content-between py-2 border-bottom small">
                <span>{a.employee_name}</span>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Recent Leave Requests</h6>
              <Link to="/manager/leaves" className="small">View all</Link>
            </div>
            {data.recent_leave_requests.length === 0 ? <EmptyState title="No leave requests" /> : data.recent_leave_requests.map((l) => (
              <div key={l.id} className="py-2 border-bottom">
                <div className="d-flex justify-content-between">
                  <span className="small fw-semibold">{l.employee_name}</span>
                  <StatusBadge status={l.status} />
                </div>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>{l.leave_type_name} · {l.number_of_days} day(s)</div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-3">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Announcements</h6>
              <Link to="/manager/announcements" className="small">View all</Link>
            </div>
            {data.recent_announcements.length === 0 ? <EmptyState title="No announcements" /> : data.recent_announcements.map((a) => (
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
