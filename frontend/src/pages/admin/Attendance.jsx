import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { useApiList } from '../../hooks/useApiList';
import { attendanceService } from '../../services/attendanceService';
import { departmentService } from '../../services/departmentService';
import { employeeService } from '../../services/employeeService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

const STATUS_OPTIONS = ['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE'];

export default function AdminAttendance() {
  const toast = useToast();
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ employee: '', date: '', check_in: '', check_out: '', status: 'PRESENT', remarks: '' });
  const [submitting, setSubmitting] = useState(false);

  const params = { department: department || undefined, status: status || undefined, date: date || undefined };
  const { rows, page, setPage, totalPages, loading, reload } = useApiList(attendanceService.list, params);

  useEffect(() => {
    departmentService.list({ page_size: 100 }).then(({ data }) => setDepartments(data.results || data));
    employeeService.list({ page_size: 200, status: 'ACTIVE' }).then(({ data }) => setEmployees(data.results || data));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ employee: '', date: new Date().toISOString().slice(0, 10), check_in: '', check_out: '', status: 'PRESENT', remarks: '' });
    setShowModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      employee: row.employee, date: row.date,
      check_in: row.check_in ? row.check_in.slice(0, 16) : '', check_out: row.check_out ? row.check_out.slice(0, 16) : '',
      status: row.status, remarks: row.remarks || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        check_in: form.check_in ? new Date(form.check_in).toISOString() : null,
        check_out: form.check_out ? new Date(form.check_out).toISOString() : null,
      };
      if (editing) {
        await attendanceService.update(editing.id, payload);
        toast.success('Attendance record updated successfully.');
      } else {
        await attendanceService.create(payload);
        toast.success('Attendance record added successfully.');
      }
      setShowModal(false);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'employee_name', label: 'Employee', render: (r) => <div><div className="fw-semibold">{r.employee_name}</div><div className="text-muted small">{r.employee_code}</div></div> },
    { key: 'department_name', label: 'Department' },
    { key: 'date', label: 'Date' },
    { key: 'check_in', label: 'Check In', render: (r) => r.check_in ? new Date(r.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    { key: 'check_out', label: 'Check Out', render: (r) => r.check_out ? new Date(r.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    { key: 'working_hours', label: 'Hours' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <button className="ws-icon-action" title="Correct" onClick={() => openEdit(r)}><i className="bi bi-pencil"></i></button>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Monitor and correct employee attendance"
        actions={<button className="btn btn-ws-primary" onClick={openAdd}><i className="bi bi-plus-lg me-1"></i>Add / Correct Record</button>}
      />

      <div className="ws-card ws-card-body mb-3">
        <div className="row g-2">
          <div className="col-md-3">
            <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}
            </select>
          </div>
        </div>
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
        emptyTitle="No attendance records found." emptySubtitle="Try a different date or filter." />

      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Correct Attendance' : 'Add Attendance Record'}
        footer={<>
          <button className="btn btn-ws-outline" onClick={() => setShowModal(false)}>Cancel</button>
          <button className="btn btn-ws-primary" onClick={handleSave} disabled={submitting}>{submitting ? 'Saving...' : 'Save'}</button>
        </>}
      >
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="ws-form-label">Employee</label>
            <select className="form-select" value={form.employee} onChange={(e) => setForm((f) => ({ ...f, employee: e.target.value }))} disabled={!!editing} required>
              <option value="">Select employee</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.full_name} ({e.employee_id})</option>)}
            </select>
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="ws-form-label">Date</label>
              <input type="date" className="form-control" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} required />
            </div>
            <div className="col-md-4">
              <label className="ws-form-label">Check In</label>
              <input type="datetime-local" className="form-control" value={form.check_in} onChange={(e) => setForm((f) => ({ ...f, check_in: e.target.value }))} />
            </div>
            <div className="col-md-4">
              <label className="ws-form-label">Check Out</label>
              <input type="datetime-local" className="form-control" value={form.check_out} onChange={(e) => setForm((f) => ({ ...f, check_out: e.target.value }))} />
            </div>
          </div>
          <div className="mb-3">
            <label className="ws-form-label">Status</label>
            <select className="form-select" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="ws-form-label">Remarks</label>
            <textarea className="form-control" rows={2} value={form.remarks} onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
