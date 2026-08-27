import { useState } from 'react';
import PageHeader from './PageHeader';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import { useApiList } from '../hooks/useApiList';
import { announcementService } from '../services/announcementService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

const CATEGORIES = ['GENERAL', 'HOLIDAY', 'MEETING', 'POLICY', 'OTHER'];
const PRIORITY_DOT = { NORMAL: 'var(--ws-info)', IMPORTANT: 'var(--ws-warning)', URGENT: 'var(--ws-danger)' };

export default function AnnouncementsBoard({ title, subtitle, editable = false }) {
  const { rows, loading, reload } = useApiList(announcementService.list, {});
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'GENERAL', priority: 'NORMAL' });
  const [submitting, setSubmitting] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const openAdd = () => {
    setForm({ title: '', description: '', category: 'GENERAL', priority: 'NORMAL' });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    setSubmitting(true);
    try {
      await announcementService.create(form);
      toast.success('Announcement created successfully.');
      setShowModal(false);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await announcementService.remove(confirmTarget.id);
      toast.success('Announcement removed successfully.');
      setConfirmTarget(null);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={editable && <button className="btn btn-ws-primary" onClick={openAdd}><i className="bi bi-plus-lg me-1"></i>New Announcement</button>}
      />

      {loading ? <LoadingSpinner label="Loading announcements..." /> : rows.length === 0 ? (
        <EmptyState icon="bi-megaphone" title="No announcements yet." subtitle="Check back later for updates." />
      ) : (
        <div className="row g-3">
          {rows.map((a) => (
            <div className="col-md-6" key={a.id}>
              <div className={`ws-card ws-card-body ws-announcement-card ${a.priority.toLowerCase()}`}>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span className="ws-badge ws-badge-neutral me-2">{a.category}</span>
                    <span className="ws-priority-dot me-1" style={{ background: PRIORITY_DOT[a.priority] }}></span>
                    <span className="small text-muted">{a.priority}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="text-muted small">{new Date(a.published_date).toLocaleDateString()}</span>
                    {editable && (
                      <button className="ws-icon-action danger" title="Delete" onClick={() => setConfirmTarget(a)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    )}
                  </div>
                </div>
                <h6 className="fw-bold mb-2">{a.title}</h6>
                <p className="text-muted small mb-0">{a.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {editable && (
        <Modal
          show={showModal}
          onClose={() => setShowModal(false)}
          title="New Announcement"
          footer={<>
            <button className="btn btn-ws-outline" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-ws-primary" onClick={handleSave} disabled={submitting}>{submitting ? 'Publishing...' : 'Publish'}</button>
          </>}
        >
          <form onSubmit={handleSave}>
            <div className="mb-3">
              <label className="ws-form-label">Title</label>
              <input className="form-control" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="ws-form-label">Category</label>
                <select className="form-select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="ws-form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
                  <option value="NORMAL">Normal</option>
                  <option value="IMPORTANT">Important</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>
            <div>
              <label className="ws-form-label">Description</label>
              <textarea className="form-control" rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} required />
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        show={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
        loading={submitting}
        title="Remove announcement"
        message={`Remove "${confirmTarget?.title}"? This cannot be undone.`}
      />
    </div>
  );
}
