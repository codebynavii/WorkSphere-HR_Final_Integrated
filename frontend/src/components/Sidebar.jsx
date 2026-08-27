import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NAV_BY_ROLE } from '../utils/roleNav';

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const links = NAV_BY_ROLE[user?.role] || [];

  return (
    <>
      {open && <div className="ws-sidebar-backdrop d-lg-none" onClick={onClose}></div>}
      <aside className={`ws-sidebar ${open ? 'show' : ''}`}>
        <div className="ws-sidebar-brand">
          <div className="ws-sidebar-brand-icon">
            <i className="bi bi-briefcase-fill"></i>
          </div>
          <div>
            <div className="ws-sidebar-brand-text">WorkSphere HR</div>
            <div className="ws-sidebar-brand-tagline">Smart HR. Better Workplaces.</div>
          </div>
        </div>

        <nav className="ws-sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `ws-sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <i className={`bi ${link.icon}`}></i>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="ws-sidebar-footer">
          <button className="ws-sidebar-logout" onClick={logout}>
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
