import { useEffect, useState } from 'react';
import PageHeader from './PageHeader';
import LoadingSpinner from './LoadingSpinner';
import StatusBadge from './StatusBadge';
import { employeeService } from '../services/employeeService';
import { authService } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';

export default function MyProfileCard() {
  const toast = useToast();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    employeeService.me().then(({ data }) => setEmployee(data)).catch(() => setEmployee(null)).finally(() => setLoading(false));
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const next = {};
    if (!passwords.current_password) next.current_password = 'Current password is required.';
    if (!passwords.new_password || passwords.new_password.length < 8) next.new_password = 'New password must be at least 8 characters.';
    if (passwords.new_password !== passwords.confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await authService.changePassword(passwords.current_password, passwords.new_password);
      toast.success('Password changed successfully.');
      setPasswords({ current_password: '', new_password: '', confirm: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="View your account details and manage your password" />

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="ws-card ws-card-body text-center">
            {employee?.profile_photo ? (
              <img src={employee.profile_photo} alt={employee.full_name} className="ws-avatar-lg mx-auto" />
            ) : (
              <div className="ws-avatar-lg mx-auto"><i className="bi bi-person-fill"></i></div>
            )}
            <h5 className="fw-bold mt-3 mb-0">{employee?.full_name || '—'}</h5>
            <div className="text-muted small mb-2">{employee?.employee_id}</div>
            {employee && <StatusBadge status={employee.status} />}
            {employee && (
              <div className="text-start small mt-3">
                <Row label="Email" value={employee.email} />
                <Row label="Phone" value={employee.phone || '—'} />
                <Row label="Department" value={employee.department_name} />
                <Row label="Designation" value={employee.designation_name} />
                <Row label="Role" value={employee.role} />
                <Row label="Joined" value={employee.joining_date} />
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="ws-card ws-card-body">
            <h6 className="fw-semibold mb-3">Change Password</h6>
            <form onSubmit={handleChangePassword}>
              <div className="mb-3">
                <label className="ws-form-label">Current Password</label>
                <input type="password" className={`form-control ${errors.current_password ? 'is-invalid' : ''}`} value={passwords.current_password} onChange={(e) => setPasswords((p) => ({ ...p, current_password: e.target.value }))} />
                {errors.current_password && <div className="invalid-feedback">{errors.current_password}</div>}
              </div>
              <div className="mb-3">
                <label className="ws-form-label">New Password</label>
                <input type="password" className={`form-control ${errors.new_password ? 'is-invalid' : ''}`} value={passwords.new_password} onChange={(e) => setPasswords((p) => ({ ...p, new_password: e.target.value }))} />
                {errors.new_password && <div className="invalid-feedback">{errors.new_password}</div>}
              </div>
              <div className="mb-4">
                <label className="ws-form-label">Confirm New Password</label>
                <input type="password" className={`form-control ${errors.confirm ? 'is-invalid' : ''}`} value={passwords.confirm} onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} />
                {errors.confirm && <div className="invalid-feedback">{errors.confirm}</div>}
              </div>
              <button type="submit" className="btn btn-ws-primary px-4" disabled={submitting}>{submitting ? 'Updating...' : 'Update Password'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="d-flex justify-content-between py-1 border-bottom">
      <span className="text-muted">{label}</span>
      <span className="fw-medium">{value}</span>
    </div>
  );
}
