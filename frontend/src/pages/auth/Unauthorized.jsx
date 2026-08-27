import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HOME_BY_ROLE } from '../../utils/roleNav';

export default function Unauthorized() {
  const { user } = useAuth();
  const home = user ? HOME_BY_ROLE[user.role] : '/login';

  return (
    <div className="d-flex align-items-center justify-content-center vh-100 bg-light text-center px-3">
      <div>
        <i className="bi bi-shield-lock display-1" style={{ color: 'var(--ws-warning)' }}></i>
        <h1 className="fw-bold mt-3">Access Restricted</h1>
        <p className="text-muted mb-4">You don't have permission to view this page.</p>
        <Link to={home} className="btn btn-ws-primary px-4">Go to my dashboard</Link>
      </div>
    </div>
  );
}
