import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { extractErrorMessage } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authService.requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(extractErrorMessage(err));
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
          <h2 className="fw-bold mb-3" style={{ maxWidth: 420 }}>Forgot your password?</h2>
          <p style={{ maxWidth: 420, opacity: 0.85 }}>No worries — we'll send you a secure link to set a new one.</p>
        </div>
        <div className="small" style={{ opacity: 0.6 }}>© {new Date().getFullYear()} WorkSphere HR</div>
      </div>

      <div className="ws-login-form-side">
        <div className="ws-login-card">
          {sent ? (
            <div className="text-center">
              <i className="bi bi-envelope-check-fill text-success" style={{ fontSize: '2.5rem' }}></i>
              <h4 className="fw-bold mt-3">Check your inbox</h4>
              <p className="text-muted small">
                If an account exists for <strong>{email}</strong>, a password reset link has been sent.
                In development, check the Django server console for the email output.
              </p>
              <Link to="/login" className="btn btn-ws-outline w-100 mt-2">Back to login</Link>
            </div>
          ) : (
            <>
              <h3 className="fw-bold mb-1">Reset your password</h3>
              <p className="text-muted small mb-4">Enter the email associated with your account.</p>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="ws-form-label" htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    className={`form-control ${error ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  {error && <div className="invalid-feedback">{error}</div>}
                </div>
                <button type="submit" className="btn btn-ws-primary w-100 py-2" disabled={submitting}>
                  {submitting ? 'Sending link...' : 'Send reset link'}
                </button>
              </form>
              <div className="text-center mt-3">
                <Link to="/login" className="small">Back to login</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
