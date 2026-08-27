import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useApiList } from '../../hooks/useApiList';
import { leaveService } from '../../services/leaveService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

export default function MyLeave() {
  const toast = useToast();
  const { rows, page, setPage, totalPages, loading, reload } = useApiList(leaveService.list, {});
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleCancel = async () => {
    setBusy(true);
    try {
      await leaveService.cancel(confirmTarget.id);
      toast.success('Leave request cancelled.');
      setConfirmTarget(null);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'leave_type_name', label: 'Leave Type' },
    { key: 'start_date', label: 'From' },
    { key: 'end_date', label: 'To' },
    { key: 'number_of_days', label: 'Days' },
    { key: 'reason', label: 'Reason', render: (r) => <span className="text-truncate d-inline-block" style={{ maxWidth: 200 }} title={r.reason}>{r.reason}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', label: 'Actions', render: (r) => ['PENDING', 'APPROVED'].includes(r.status) ? (
        <button className="ws-icon-action danger" title="Cancel" onClick={() => setConfirmTarget(r)}><i className="bi bi-x-lg"></i></button>
      ) : <span className="text-muted small">—</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="My Leaves"
        subtitle="Track your leave requests and history"
        actions={<Link to="/employee/leaves/apply" className="btn btn-ws-primary"><i className="bi bi-plus-lg me-1"></i>Apply Leave</Link>}
      />

      <DataTable columns={columns} rows={rows} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
        emptyTitle="No leave requests yet." emptySubtitle="Apply for leave to see it listed here." />

      <ConfirmDialog
        show={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleCancel}
        loading={busy}
        title="Cancel leave request"
        message="Are you sure you want to cancel this leave request?"
        confirmLabel="Cancel Request"
      />
    </div>
  );
}
