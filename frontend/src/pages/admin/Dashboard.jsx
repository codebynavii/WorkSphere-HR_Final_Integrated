import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { dashboardService } from '../../services/dashboardService';
import { chartColors, commonOptions } from '../../utils/chartSetup';
import '../../utils/chartSetup';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.admin().then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (!data) return <EmptyState title="Unable to load dashboard" subtitle="Please refresh the page." />;

  const trendLabels = data.attendance_trend.map((d) => new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' }));
  const trendData = {
    labels: trendLabels,
    datasets: [
      { label: 'Present', data: data.attendance_trend.map((d) => d.present), backgroundColor: chartColors.success },
      { label: 'Half Day', data: data.attendance_trend.map((d) => d.half_day), backgroundColor: chartColors.warning },
      { label: 'Absent', data: data.attendance_trend.map((d) => d.absent), backgroundColor: chartColors.danger },
    ],
  };

  const deptData = {
    labels: data.department_distribution.map((d) => d.department),
    datasets: [{
      data: data.department_distribution.map((d) => d.count),
      backgroundColor: [chartColors.primary, chartColors.accent, chartColors.success, chartColors.warning, chartColors.danger, chartColors.info, '#9aa1c9', '#5cc9a7'],
    }],
  };

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Organization-wide overview at a glance" />

      <div className="row g-3 row-cols-2 row-cols-md-3 row-cols-lg-5 mb-4">
        <div className="col"><StatCard icon="bi-people-fill" label="Total Employees" value={data.stats.total_employees} variant={1} /></div>
        <div className="col"><StatCard icon="bi-person-check-fill" label="Active Employees" value={data.stats.active_employees} variant={2} /></div>
        <div className="col"><StatCard icon="bi-calendar-check-fill" label="Present Today" value={data.stats.present_today} variant={3} /></div>
        <div className="col"><StatCard icon="bi-airplane-fill" label="On Leave" value={data.stats.on_leave} variant={4} /></div>
        <div className="col"><StatCard icon="bi-hourglass-split" label="Pending Leave Requests" value={data.stats.pending_leave_requests} variant={5} /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <div className="ws-card ws-card-body h-100">
            <h6 className="fw-semibold mb-3">Attendance Trend (Last 7 Days)</h6>
            <div style={{ height: 260 }}>
              <Bar data={trendData} options={{ ...commonOptions, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <h6 className="fw-semibold mb-3">Employees by Department</h6>
            <div style={{ height: 260 }}>
              {data.department_distribution.length > 0 ? (
                <Doughnut data={deptData} options={commonOptions} />
              ) : <EmptyState title="No department data" subtitle="Add departments to see this chart." />}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Recent Employees</h6>
              <Link to="/admin/employees" className="small">View all</Link>
            </div>
            {data.recent_employees.length === 0 ? <EmptyState title="No employees yet" /> : data.recent_employees.map((e) => (
              <div key={e.id} className="d-flex align-items-center gap-2 py-2 border-bottom">
                <div className="ws-avatar">{(e.first_name?.[0] || '') + (e.last_name?.[0] || '')}</div>
                <div className="flex-grow-1">
                  <div className="small fw-semibold">{e.full_name}</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>{e.department_name}</div>
                </div>
                <StatusBadge status={e.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Recent Leave Requests</h6>
              <Link to="/admin/leaves" className="small">View all</Link>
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

        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold mb-0">Recent Announcements</h6>
              <Link to="/admin/announcements" className="small">View all</Link>
            </div>
            {data.recent_announcements.length === 0 ? <EmptyState title="No announcements" /> : data.recent_announcements.map((a) => (
              <div key={a.id} className="py-2 border-bottom">
                <div className="small fw-semibold">{a.title}</div>
                <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>{a.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
