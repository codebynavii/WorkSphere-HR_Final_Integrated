import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../../services/authService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const uid = searchParams.get('uid');
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!password || password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!uid || !token) {
      toast.error('This reset link is invalid or incomplete.');
      return;
    }
    if (!validate()) return;

    setSubmitting(true);
    try {
      await authService.confirmPasswordReset(uid, token, password);
      toast.success('Password reset successfully. Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ws-login-shell">
      <div className="ws-login-visual d-flex">
        <div className="d-flex align-items-center gap-2">
          <div className="ws-sidebar-brand-icon"><i className="bi bi-briefcase-fill"></i></div>
          <span className="fw-bold fs-5">WorkSphere HR</span>
        </div>
        <div>
          <h2 className="fw-bold mb-3" style={{ maxWidth: 420 }}>Set a new password</h2>
          <p style={{ maxWidth: 420, opacity: 0.85 }}>Choose a strong password to keep your account secure.</p>
        </div>
        <div className="small" style={{ opacity: 0.6 }}>© {new Date().getFullYear()} WorkSphere HR</div>
      </div>

      <div className="ws-login-form-side">
        <div className="ws-login-card">
          <h3 className="fw-bold mb-1">Reset password</h3>
          <p className="text-muted small mb-4">Enter your new password below.</p>

          {(!uid || !token) && (
            <div className="alert alert-warning small">This reset link is invalid or missing required parameters.</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="ws-form-label" htmlFor="password">New password</label>
              <input
                id="password"
                type="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>
            <div className="mb-3">
              <label className="ws-form-label" htmlFor="confirmPassword">Confirm new password</label>
              <input
                id="confirmPassword"
                type="password"
                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
            </div>
            <button type="submit" className="btn btn-ws-primary w-100 py-2" disabled={submitting}>
              {submitting ? 'Resetting...' : 'Reset password'}
            </button>
          </form>
          <div className="text-center mt-3">
            <Link to="/login" className="small">Back to login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
