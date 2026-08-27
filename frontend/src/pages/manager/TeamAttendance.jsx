import { useState } from 'react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApiList } from '../../hooks/useApiList';
import { attendanceService } from '../../services/attendanceService';

export default function TeamAttendance() {
  const [date, setDate] = useState('');
  const { rows, page, setPage, totalPages, loading } = useApiList(attendanceService.list, { date: date || undefined });

  const columns = [
    { key: 'employee_name', label: 'Employee', render: (r) => <div><div className="fw-semibold">{r.employee_name}</div><div className="text-muted small">{r.employee_code}</div></div> },
    { key: 'date', label: 'Date' },
    { key: 'check_in', label: 'Check In', render: (r) => r.check_in ? new Date(r.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    { key: 'check_out', label: 'Check Out', render: (r) => r.check_out ? new Date(r.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    { key: 'working_hours', label: 'Hours' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title="Team Attendance" subtitle="Attendance records for employees reporting to you" />
      <div className="ws-card ws-card-body mb-3">
        <input type="date" className="form-control" style={{ maxWidth: 220 }} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <DataTable columns={columns} rows={rows} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
        emptyTitle="No attendance records found." emptySubtitle="Try a different date." />
    </div>
  );
}
