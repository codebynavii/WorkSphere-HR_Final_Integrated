import { useState } from 'react';
import PageHeader from './PageHeader';
import SearchBar from './SearchBar';
import DataTable from './DataTable';
import StatusBadge from './StatusBadge';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import { useApiList } from '../hooks/useApiList';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function SimpleCrudManager({ title, subtitle, service, itemLabel, addLabel }) {
  const [search, setSearch] = useState('');
  const { rows, page, setPage, totalPages, loading, reload } = useApiList(service.list, { search });
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, description: item.description || '' });
    setErrors({});
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: 'Name is required.' });
      return;
    }
    setSubmitting(true);
    try {
      if (editing) {
        await service.update(editing.id, { ...form, is_active: editing.is_active });
        toast.success(`${itemLabel} updated successfully.`);
      } else {
        await service.create(form);
        toast.success(`${itemLabel} added successfully.`);
      }
      setShowModal(false);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      await service.update(item.id, { name: item.name, description: item.description, is_active: !item.is_active });
      toast.success(`${itemLabel} ${item.is_active ? 'deactivated' : 'activated'} successfully.`);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await service.remove(confirmTarget.id);
      toast.success(`${itemLabel} removed successfully.`);
      setConfirmTarget(null);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (row) => <span className="fw-semibold">{row.name}</span> },
    { key: 'description', label: 'Description', render: (row) => row.description || '—' },
    ...(rows[0]?.employee_count !== undefined ? [{ key: 'employee_count', label: 'Employees' }] : []),
    { key: 'is_active', label: 'Status', render: (row) => <StatusBadge status={row.is_active ? 'ACTIVE' : 'INACTIVE'} /> },
    {
      key: 'actions', label: 'Actions', render: (row) => (
        <div className="ws-row-actions">
          <button className="ws-icon-action" title="Edit" onClick={() => openEdit(row)}><i className="bi bi-pencil"></i></button>
          <button className="ws-icon-action" title={row.is_active ? 'Deactivate' : 'Activate'} onClick={() => toggleActive(row)}>
            <i className={`bi ${row.is_active ? 'bi-toggle-on' : 'bi-toggle-off'}`}></i>
          </button>
          <button className="ws-icon-action danger" title="Delete" onClick={() => setConfirmTarget(row)}><i className="bi bi-trash"></i></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={<button className="btn btn-ws-primary" onClick={openAdd}><i className="bi bi-plus-lg me-1"></i>{addLabel}</button>}
      />

      <div className="mb-3"><SearchBar value={search} onChange={setSearch} placeholder={`Search ${title.toLowerCase()}...`} /></div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        emptyTitle={`No ${title.toLowerCase()} found.`}
        emptySubtitle="Try a different search, or add a new one."
      />

      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? `Edit ${itemLabel}` : `Add ${itemLabel}`}
        footer={
          <>
            <button className="btn btn-ws-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-ws-primary" onClick={handleSave} disabled={submitting}>{submitting ? 'Saving...' : 'Save'}</button>
          </>
        }
      >
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="ws-form-label">Name</label>
            <input
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>
          <div className="mb-1">
            <label className="ws-form-label">Description</label>
            <textarea
              className="form-control"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        show={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
        loading={submitting}
        title={`Delete ${itemLabel.toLowerCase()}`}
        message={`Are you sure you want to delete "${confirmTarget?.name}"? This cannot be undone.`}
      />
    </div>
  );
}
