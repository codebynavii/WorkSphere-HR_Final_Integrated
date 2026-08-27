import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';
import { HOME_BY_ROLE } from '../utils/roleNav';

export default function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [unread, setUnread] = useState(0);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showUserPanel, setShowUserPanel] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchUnread = async () => {
      try {
        const { data } = await notificationService.unreadCount();
        if (active) setUnread(data.unread_count);
      } catch {
        /* silent - non-critical widget */
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifPanel(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserPanel(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openNotifications = async () => {
    setShowNotifPanel((v) => !v);
    if (!showNotifPanel) {
      try {
        const { data } = await notificationService.list();
        setNotifications(data.results || data);
      } catch {
        setNotifications([]);
      }
    }
  };

  const markAllRead = async () => {
    await notificationService.markAllRead();
    setUnread(0);
    setNotifications((current) => current.map((n) => ({ ...n, is_read: true })));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    if (user.role === 'ADMIN') navigate(`/admin/employees?search=${encodeURIComponent(search)}`);
    else if (user.role === 'MANAGER') navigate(`/manager/team?search=${encodeURIComponent(search)}`);
  };

  const initials = (user?.full_name || user?.email || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <header className="ws-topbar">
      <button className="ws-topbar-toggle" onClick={onToggleSidebar} aria-label="Toggle menu">
        <i className="bi bi-list fs-5"></i>
      </button>

      {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
        <form className="ws-topbar-search d-none d-md-block" onSubmit={handleSearchSubmit}>
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      )}

      <div className="ws-topbar-actions">
        <div className="position-relative" ref={notifRef}>
          <button className="ws-icon-btn" onClick={openNotifications} aria-label="Notifications">
            <i className="bi bi-bell"></i>
            {unread > 0 && <span className="ws-notif-dot"></span>}
          </button>
          {showNotifPanel && (
            <div className="ws-dropdown-panel">
              <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                <span className="fw-semibold small">Notifications</span>
                {unread > 0 && (
                  <button className="btn btn-link btn-sm p-0" onClick={markAllRead}>Mark all read</button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="text-center text-muted small py-4">No notifications yet.</div>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className={`px-3 py-2 border-bottom small ${!n.is_read ? 'bg-light' : ''}`}>
                    <div className="fw-semibold">{n.title}</div>
                    <div className="text-muted">{n.message}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="position-relative" ref={userRef}>
          <div className="ws-user-chip" onClick={() => setShowUserPanel((v) => !v)}>
            <div className="ws-avatar">{initials}</div>
            <div className="d-none d-sm-block">
              <div className="small fw-semibold lh-1">{user?.full_name}</div>
              <div className="text-muted" style={{ fontSize: '0.72rem' }}>{user?.role}</div>
            </div>
            <i className="bi bi-chevron-down small text-muted"></i>
          </div>
          {showUserPanel && (
            <div className="ws-dropdown-panel" style={{ minWidth: 200 }}>
              <button
                className="dropdown-item px-3 py-2 small"
                onClick={() => { setShowUserPanel(false); navigate(`${HOME_BY_ROLE[user.role].replace('/dashboard', '')}/profile`); }}
              >
                <i className="bi bi-person me-2"></i>Profile
              </button>
              <button className="dropdown-item px-3 py-2 small text-danger" onClick={logout}>
                <i className="bi bi-box-arrow-right me-2"></i>Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
