import { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';
import {
  FiGrid,
  FiUsers,
  FiBriefcase,
  FiCalendar,
  FiExternalLink,
  FiLogOut,
  FiSearch,
  FiBell,
  FiMenu,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import './AdminPages.css';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingWorkers, setPendingWorkers] = useState([]);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);

  const NAV_LINKS = [
    { label: 'Dashboard', path: '/admin', icon: <FiGrid size={18} /> },
    { label: 'Users', path: '/admin/users', icon: <FiUsers size={18} /> },
    { label: 'Workers', path: '/admin/workers', icon: <FiBriefcase size={18} /> },
    { label: 'Bookings', path: '/admin/bookings', icon: <FiCalendar size={18} /> },
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    adminService.getStats()
      .then((res) => {
        if (res.data?.success) {
          setPendingCount(res.data.stats?.workers?.pending || 0);
          setPendingWorkers(res.data.stats?.pendingWorkers || []);
        }
      })
      .catch(() => {});
  }, [location.pathname]);

  const currentRouteName = () => {
    switch (location.pathname) {
      case '/admin/users': return 'User Management';
      case '/admin/workers': return 'Service Providers';
      case '/admin/bookings': return 'Platform Bookings';
      default: return 'Overview & Analytics';
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    const searchableRoutes = ['/admin/users', '/admin/workers', '/admin/bookings'];
    const targetRoute = searchableRoutes.includes(location.pathname)
      ? location.pathname
      : '/admin/users';
    navigate(q ? `${targetRoute}?search=${encodeURIComponent(q)}` : targetRoute);
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="cc-admin-layout">
      {/* MOBILE BACKDROP */}
      {mobileMenuOpen && (
        <div
          className="cc-admin-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`cc-admin-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* LOGO */}
        <div className="cc-sidebar-header">
          <div
            className="cc-sidebar-logo"
            onClick={() => navigate('/')}
            title="Go to Sewa Homepage"
          >
            sewa<span>.</span>
          </div>
          <span className="cc-sidebar-tag">ADMIN</span>
          <button
            className="cc-sidebar-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close Sidebar"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* NAVIGATION */}
        <div className="cc-sidebar-nav-section">
          <span className="cc-sidebar-section-title">Navigation</span>
          <nav className="cc-sidebar-nav">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <button
                  key={link.label}
                  className={`cc-sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    navigate(link.path);
                    setMobileMenuOpen(false);
                  }}
                >
                  <span className="cc-sidebar-link-icon">{link.icon}</span>
                  <span className="cc-sidebar-link-label">{link.label}</span>
                  {link.path === '/admin/workers' && pendingCount > 0 && (
                    <span className="cc-sidebar-count-pill">{pendingCount}</span>
                  )}
                  {isActive && <span className="cc-sidebar-active-indicator" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* SIDEBAR FOOTER */}
        <div className="cc-sidebar-footer">
          <div className="cc-sidebar-user-card">
            <div className="cc-sidebar-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
              <span className="cc-sidebar-online-dot" />
            </div>
            <div className="cc-sidebar-user-details">
              <span className="cc-sidebar-user-name" title={user?.name || 'Administrator'}>
                {user?.name || 'Administrator'}
              </span>
              <span className="cc-sidebar-user-badge">Super Admin</span>
            </div>
          </div>

          <div className="cc-sidebar-footer-actions">
            <button
              onClick={() => navigate('/')}
              className="cc-sidebar-action-btn"
              title="Go to public website"
            >
              <FiExternalLink size={14} /> View Site
            </button>
            <button
              onClick={handleSignOut}
              className="cc-sidebar-action-btn cc-sidebar-action-logout"
              title="Sign Out"
            >
              <FiLogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="cc-admin-main">
        {/* TOPBAR */}
        <header className="cc-admin-topbar">
          <div className="cc-topbar-left">
            <button
              className="cc-topbar-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Sidebar"
            >
              <FiMenu size={22} />
            </button>
            <div className="cc-topbar-breadcrumb">
              <span className="cc-breadcrumb-root">Admin</span>
              <span className="cc-breadcrumb-sep">/</span>
              <span className="cc-breadcrumb-curr">{currentRouteName()}</span>
            </div>
          </div>

          <div className="cc-topbar-right">
            <form onSubmit={handleSearchSubmit} className="cc-admin-search">
              <FiSearch className="cc-search-icon" size={15} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search users, workers, bookings..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
              <span className="cc-search-kbd">⌘K</span>
            </form>

            <div className="cc-topbar-status-chip">
              <FiCheckCircle size={13} className="text-emerald-500" />
              <span>Live System</span>
            </div>

            <div className="cc-admin-actions">
              <div className="cc-notif-container" ref={notifRef}>
                <button
                  type="button"
                  className="cc-admin-bell-wrapper"
                  title="Platform Notifications"
                  onClick={() => setNotifOpen((o) => !o)}
                >
                  <FiBell className="cc-admin-bell" size={18} />
                  {pendingCount > 0 && <span className="cc-admin-bell-dot" />}
                </button>

                {notifOpen && (
                  <div className="cc-notif-dropdown">
                    <div className="cc-notif-header">
                      <span>Notifications</span>
                      <span className="text-xs text-muted">{pendingCount} pending</span>
                    </div>
                    {pendingWorkers.length === 0 ? (
                      <div className="cc-notif-empty">
                        All caught up! No pending approvals.
                      </div>
                    ) : (
                      <div className="cc-notif-list">
                        {pendingWorkers.map((pw) => (
                          <button
                            key={pw._id}
                            type="button"
                            className="cc-notif-item"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate('/admin/workers');
                            }}
                          >
                            <FiAlertCircle className="text-amber-500 flex-shrink-0" size={15} />
                            <div>
                              <div className="text-xs font-semibold text-ink">
                                {pw.user?.name || 'New Provider'} awaiting approval
                              </div>
                              <div className="text-[11px] text-muted">
                                {pw.skills?.join(', ') || 'General'}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div
                className="cc-topbar-profile"
                onClick={() => navigate('/admin')}
                title={`Logged in as ${user?.name || 'Admin'}`}
              >
                <div className="cc-admin-avatar">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="cc-topbar-profile-info">
                  <span className="cc-topbar-profile-name">{user?.name || 'Admin'}</span>
                  <span className="cc-topbar-profile-role">
                    {user?.email || user?.phone || 'Administrator'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* DYNAMIC SUBPAGE CONTENT */}
        <div className="cc-admin-body">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
