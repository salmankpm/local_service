import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AdminPages.css';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const NAV_LINKS = [
    { label: 'Dashboard', path: '/admin', icon: '📊' },
    { label: 'Users', path: '/admin/users', icon: '👥' },
    { label: 'Workers', path: '/admin/workers', icon: '👷' },
    { label: 'Bookings', path: '/admin/bookings', icon: '📅' },
  ];

  return (
    <div className="cc-admin-layout">
      {/* SIDEBAR */}
      <aside className="cc-admin-sidebar">
        <div className="cc-sidebar-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          sewa<span>.</span>
        </div>
        <nav className="cc-sidebar-nav">
          {NAV_LINKS.map(link => (
            <button
              key={link.label}
              className={`cc-sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => navigate(link.path)}
            >
              <span className="cc-sidebar-link-icon">{link.icon}</span>
              {link.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="cc-admin-main">
        {/* TOPBAR */}
        <header className="cc-admin-topbar">
          <div className="cc-admin-search">
            <span className="cc-search-icon">🔍</span>
            <input type="text" placeholder="Search..." />
          </div>
          <div className="cc-admin-actions">
            <span className="cc-admin-bell">🔔</span>
            <div className="cc-admin-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
          </div>
        </header>

        {/* DYNAMIC CONTENT */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
