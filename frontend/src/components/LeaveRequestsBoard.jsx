import { useState } from 'react';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import ConfirmDialog from './ConfirmDialog';
import { useApiList } from '../hooks/useApiList';
import { leaveService } from '../services/leaveService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function LeaveRequestsBoard({ title, subtitle }) {
  const [status, setStatus] = useState('');
  const { rows, page, setPage, totalPages, loading, reload } = useApiList(leaveService.list, { status: status || undefined });
  const toast = useToast();
  const [confirm, setConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleDecision = async () => {
    setActionLoading(true);
    try {
      if (confirm.action === 'approve') {
        await leaveService.approve(confirm.row.id);
        toast.success('Leave request approved.');
      } else {
        await leaveService.reject(confirm.row.id);
        toast.success('Leave request rejected.');
      }
      setConfirm(null);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'employee_name', label: 'Employee', render: (r) => <div><div className="fw-semibold">{r.employee_name}</div><div className="text-muted small">{r.department_name}</div></div> },
    { key: 'leave_type_name', label: 'Leave Type' },
    { key: 'start_date', label: 'From' },
    { key: 'end_date', label: 'To' },
    { key: 'number_of_days', label: 'Days' },
    { key: 'reason', label: 'Reason', render: (r) => <span className="text-truncate d-inline-block" style={{ maxWidth: 180 }} title={r.reason}>{r.reason}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', label: 'Actions', render: (r) => r.status === 'PENDING' ? (
        <div className="ws-row-actions">
          <button className="ws-icon-action" style={{ color: 'var(--ws-success)' }} title="Approve" onClick={() => setConfirm({ action: 'approve', row: r })}><i className="bi bi-check-lg"></i></button>
          <button className="ws-icon-action danger" title="Reject" onClick={() => setConfirm({ action: 'reject', row: r })}><i className="bi bi-x-lg"></i></button>
        </div>
      ) : <span className="text-muted small">—</span>,
    },
  ];

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />

      <div className="ws-card ws-card-body mb-3">
        <select className="form-select" style={{ maxWidth: 220 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
        emptyTitle="No leave requests found." emptySubtitle="Try a different status filter." />

      <ConfirmDialog
        show={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleDecision}
        loading={actionLoading}
        title={confirm?.action === 'approve' ? 'Approve leave request' : 'Reject leave request'}
        message={`Are you sure you want to ${confirm?.action} ${confirm?.row?.employee_name}'s leave request?`}
        confirmLabel={confirm?.action === 'approve' ? 'Approve' : 'Reject'}
        confirmVariant={confirm?.action === 'approve' ? 'success' : 'danger'}
      />
    </div>
  );
}
