import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { HOME_BY_ROLE } from '../../utils/roleNav';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login(email, password, remember);
      toast.success(`Welcome back, ${user.full_name || user.email}!`);
      const redirectTo = location.state?.from?.pathname || HOME_BY_ROLE[user.role] || '/';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ws-login-shell">
      <div className="ws-login-visual d-flex">
        <div className="d-flex align-items-center gap-2">
          <div className="ws-sidebar-brand-icon">
            <i className="bi bi-briefcase-fill"></i>
          </div>
          <span className="fw-bold fs-5">WorkSphere HR</span>
        </div>
        <div>
          <h2 className="fw-bold mb-3" style={{ maxWidth: 420 }}>Smart HR. Better Workplaces.</h2>
          <p style={{ maxWidth: 420, opacity: 0.85 }}>
            One platform to manage employees, attendance, leave, and announcements — built for every kind of organization.
          </p>
        </div>
        <div className="small" style={{ opacity: 0.6 }}>© {new Date().getFullYear()} WorkSphere HR</div>
      </div>

      <div className="ws-login-form-side">
        <div className="ws-login-card">
          <div className="mb-4">
            <h3 className="fw-bold mb-1">Sign in</h3>
            <p className="text-muted small mb-0">Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="ws-form-label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="username"
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            <div className="mb-3">
              <label className="ws-form-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="remember">Remember me</label>
              </div>
              <Link to="/forgot-password" className="small">Forgot password?</Link>
            </div>

            <button type="submit" className="btn btn-ws-primary w-100 py-2" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>Signing in...
                </>
              ) : 'Login'}
            </button>
          </form>

          <div className="mt-4 pt-3 border-top small text-muted">
            <div className="fw-semibold mb-1">Demo credentials</div>
            <div>Admin: admin@worksphere.com / Admin@123</div>
            <div>Manager: manager@worksphere.com / Manager@123</div>
            <div>Employee: employee@worksphere.com / Employee@123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
