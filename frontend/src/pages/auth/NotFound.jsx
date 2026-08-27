import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HOME_BY_ROLE } from '../../utils/roleNav';

export default function NotFound() {
  const { user } = useAuth();
  const home = user ? HOME_BY_ROLE[user.role] : '/login';

  return (
    <div className="d-flex align-items-center justify-content-center vh-100 bg-light text-center px-3">
      <div>
        <h1 className="fw-bold" style={{ fontSize: '5rem', color: 'var(--ws-primary)' }}>404</h1>
        <h4 className="fw-semibold mb-2">Page not found</h4>
        <p className="text-muted mb-4">The page you're looking for doesn't exist or has been moved.</p>
        <Link to={home} className="btn btn-ws-primary px-4">Go back home</Link>
      </div>
    </div>
  );
}
