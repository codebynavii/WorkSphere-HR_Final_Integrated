import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { leaveService, leaveTypeService } from '../../services/leaveService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

export default function ApplyLeave() {
  const toast = useToast();
  const navigate = useNavigate();
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [balance, setBalance] = useState([]);
  const [form, setForm] = useState({ leave_type: '', start_date: '', end_date: '', reason: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    leaveTypeService.list({ page_size: 50 }).then(({ data }) => setLeaveTypes(data.results || data));
    leaveService.balance().then(({ data }) => setBalance(data));
  }, []);

  const validate = () => {
    const next = {};
    if (!form.leave_type) next.leave_type = 'Select a leave type.';
    if (!form.start_date) next.start_date = 'Start date is required.';
    if (!form.end_date) next.end_date = 'End date is required.';
    if (form.start_date && form.end_date && form.start_date > form.end_date) next.end_date = 'End date cannot be before start date.';
    if (!form.reason.trim()) next.reason = 'Please provide a reason.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await leaveService.create(form);
      toast.success('Leave request submitted successfully.');
      navigate('/employee/leaves');
    } catch (err) {
      const data = err?.response?.data?.errors;
      if (data && typeof data === 'object') setErrors(data);
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader title="Apply for Leave" subtitle="Submit a new leave request for approval" />

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="ws-card ws-card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="ws-form-label">Leave Type</label>
                <select className={`form-select ${errors.leave_type ? 'is-invalid' : ''}`} value={form.leave_type} onChange={(e) => setForm((f) => ({ ...f, leave_type: e.target.value }))}>
                  <option value="">Select leave type</option>
                  {leaveTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                {errors.leave_type && <div className="invalid-feedback">{errors.leave_type}</div>}
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="ws-form-label">Start Date</label>
                  <input type="date" className={`form-control ${errors.start_date ? 'is-invalid' : ''}`} value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} />
                  {errors.start_date && <div className="invalid-feedback">{errors.start_date}</div>}
                </div>
                <div className="col-md-6">
                  <label className="ws-form-label">End Date</label>
                  <input type="date" className={`form-control ${errors.end_date ? 'is-invalid' : ''}`} value={form.end_date} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} />
                  {errors.end_date && <div className="invalid-feedback">{errors.end_date}</div>}
                </div>
              </div>
              <div className="mb-4">
                <label className="ws-form-label">Reason</label>
                <textarea className={`form-control ${errors.reason ? 'is-invalid' : ''}`} rows={4} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} />
                {errors.reason && <div className="invalid-feedback">{errors.reason}</div>}
              </div>
              <button type="submit" className="btn btn-ws-primary px-4" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Request'}</button>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ws-card ws-card-body">
            <h6 className="fw-semibold mb-3">Your Leave Balance</h6>
            {balance.map((b) => (
              <div key={b.leave_type} className="mb-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">{b.leave_type_name}</span>
                  <span className="text-muted">{b.remaining_days} / {b.total_days} days left</span>
                </div>
                <div className="progress" style={{ height: 6, borderRadius: 999 }}>
                  <div className="progress-bar" style={{ width: `${(b.used_days / b.total_days) * 100}%`, background: 'var(--ws-primary)' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
