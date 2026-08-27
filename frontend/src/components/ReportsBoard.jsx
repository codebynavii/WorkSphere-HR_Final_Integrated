import { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import PageHeader from './PageHeader';
import LoadingSpinner from './LoadingSpinner';
import { reportService } from '../services/dashboardService';
import { chartColors, commonOptions } from '../utils/chartSetup';
import '../utils/chartSetup';

export default function ReportsBoard({ title = 'Reports & Analytics', subtitle = 'Insights across employees, attendance, and leave' }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [employeeReport, setEmployeeReport] = useState(null);
  const [attendanceReport, setAttendanceReport] = useState(null);
  const [leaveReport, setLeaveReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = { date_from: dateFrom || undefined, date_to: dateTo || undefined };
    Promise.all([
      reportService.employees(),
      reportService.attendance(params),
      reportService.leaves(params),
    ]).then(([e, a, l]) => {
      setEmployeeReport(e.data);
      setAttendanceReport(a.data);
      setLeaveReport(l.data);
    }).finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !employeeReport) return <LoadingSpinner label="Loading reports..." />;

  const deptChart = {
    labels: employeeReport.by_department.map((d) => d.department),
    datasets: [{ data: employeeReport.by_department.map((d) => d.count), backgroundColor: [chartColors.primary, chartColors.accent, chartColors.success, chartColors.warning, chartColors.danger, chartColors.info, '#9aa1c9', '#5cc9a7'] }],
  };

  const attendanceChart = {
    labels: ['Present', 'Absent', 'Half Day', 'Leave'],
    datasets: [{
      label: 'Records',
      data: [attendanceReport.present, attendanceReport.absent, attendanceReport.half_day, attendanceReport.leave],
      backgroundColor: [chartColors.success, chartColors.danger, chartColors.warning, chartColors.info],
    }],
  };

  const leaveChart = {
    labels: ['Approved', 'Rejected', 'Pending', 'Cancelled'],
    datasets: [{
      label: 'Requests',
      data: [leaveReport.approved, leaveReport.rejected, leaveReport.pending, leaveReport.cancelled],
      backgroundColor: [chartColors.success, chartColors.danger, chartColors.warning, chartColors.muted],
    }],
  };

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />

      <div className="ws-card ws-card-body mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="ws-form-label">From</label>
            <input type="date" className="form-control" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="ws-form-label">To</label>
            <input type="date" className="form-control" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          <div className="col-md-3">
            <button className="btn btn-ws-primary" onClick={load}>Apply Filter</button>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <h6 className="fw-semibold mb-3">Employee Report</h6>
            <ReportStat label="Total Employees" value={employeeReport.total_employees} />
            <ReportStat label="Active" value={employeeReport.active_employees} variant="success" />
            <ReportStat label="Inactive" value={employeeReport.inactive_employees} variant="danger" />
            <div style={{ height: 200 }} className="mt-3">
              <Doughnut data={deptChart} options={commonOptions} />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <h6 className="fw-semibold mb-3">Attendance Report</h6>
            <ReportStat label="Total Records" value={attendanceReport.total_records} />
            <div style={{ height: 220 }} className="mt-3">
              <Bar data={attendanceChart} options={{ ...commonOptions, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="ws-card ws-card-body h-100">
            <h6 className="fw-semibold mb-3">Leave Report</h6>
            <ReportStat label="Total Requests" value={leaveReport.total_requests} />
            <div style={{ height: 220 }} className="mt-3">
              <Bar data={leaveChart} options={{ ...commonOptions, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportStat({ label, value, variant }) {
  const color = variant === 'success' ? 'var(--ws-success)' : variant === 'danger' ? 'var(--ws-danger)' : 'var(--ws-text)';
  return (
    <div className="d-flex justify-content-between py-1 small">
      <span className="text-muted">{label}</span>
      <span className="fw-bold" style={{ color }}>{value}</span>
    </div>
  );
}
