import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApiList } from '../../hooks/useApiList';
import { attendanceService } from '../../services/attendanceService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

export default function MyAttendance() {
  const toast = useToast();
  const { rows, page, setPage, totalPages, loading, reload } = useApiList(attendanceService.my, {});
  const [today, setToday] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const record = rows.find((r) => r.date === todayStr);
    setToday(record || null);
  }, [rows]);

  const handleCheckIn = async () => {
    setBusy(true);
    try {
      await attendanceService.checkIn();
      toast.success('Checked in successfully.');
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setBusy(true);
    try {
      await attendanceService.checkOut();
      toast.success('Checked out successfully.');
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'check_in', label: 'Check In', render: (r) => r.check_in ? new Date(r.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    { key: 'check_out', label: 'Check Out', render: (r) => r.check_out ? new Date(r.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    { key: 'working_hours', label: 'Working Hours' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader title="My Attendance" subtitle="Mark your attendance and review your history" />

      <div className="ws-card ws-card-body mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <div className="text-muted small">Today, {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <div className="fw-semibold">
            {today ? (
              <>Checked in at {today.check_in ? new Date(today.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                {today.check_out && <> · Checked out at {new Date(today.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>}
              </>
            ) : 'You have not checked in today.'}
          </div>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-ws-primary" onClick={handleCheckIn} disabled={busy || (today && today.check_in)}>
            <i className="bi bi-box-arrow-in-right me-1"></i>Check In
          </button>
          <button className="btn btn-ws-outline" onClick={handleCheckOut} disabled={busy || !today?.check_in || today?.check_out}>
            <i className="bi bi-box-arrow-right me-1"></i>Check Out
          </button>
        </div>
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
        emptyTitle="No attendance records yet." emptySubtitle="Check in to start recording your attendance." />
    </div>
  );
}
