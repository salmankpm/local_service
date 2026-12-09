import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBell, FiUser, FiMenu, FiX, FiPhone, FiMail, FiMapPin, FiFacebook, FiTwitter, FiInstagram } from 'react-icons/fi';
import './Navbar.css';

/* ─── Custom SVG Logo ─────────────────────────────────────────────────────── */
function SewaLogo({ size = 32 }) {
  return (
    <div className="navbar-brand-icon" style={{
      width: size, height: size, background: 'var(--accent)', borderRadius: '8px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--forest)', fontWeight: 900, fontSize: '18px',
      fontFamily: 'var(--font-display)', letterSpacing: '-1px'
    }}>
      S.
    </div>
  );
}

export default function Navbar() {
  const { isLoggedIn, user, logout, isWorker, isAdmin } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [open,    setOpen]    = useState(false);
  const [dropOpen,setDropOpen]= useState(false);

  const isActive = (path) => location.pathname === path;

  const navLinks = isWorker
    ? [
        { to: '/worker-dashboard', label: 'Dashboard' },
        { to: '/worker-requests',  label: 'Requests'  },
        { to: '/worker-earnings',  label: 'Earnings'  },
      ]
    : isAdmin
    ? [
        { to: '/admin',          label: 'Dashboard' },
        { to: '/admin/users',    label: 'Users'     },
        { to: '/admin/workers',  label: 'Workers'   },
        { to: '/admin/bookings', label: 'Bookings'  },
      ]
    : [
        { to: '/',         label: 'Home'     },
        { to: '/services', label: 'Services' },
        // { to: '/projects', label: 'Projects' },
        { to: '/about',    label: 'About Us' },
      ];

  return (
    <header className="navbar-wrapper">
      {/* ── TOP CONTACT STRIP ── */}
      <div className="top-contact-strip">
        <div className="tcs-left">
          <div className="tcs-item">
            <FiPhone /> <span>(+91) 7594 8466 00</span>
          </div>
          <div className="tcs-item">
            <FiMail /> <span>contact@sewa.com</span>
          </div>
          <div className="tcs-item">
            <FiMapPin /> <span>Calicut, Kerala, India</span>
          </div>
        </div>
        <div className="tcs-right">
          <div className="tcs-socials">
            <a href="#"><FiFacebook /></a>
            <a href="#"><FiTwitter /></a>
            <a href="#"><FiInstagram /></a>
          </div>
        </div>
      </div>

      {/* ── MAIN NAVBAR ── */}
      <nav className="main-navbar">
        {/* Logo */}
        <Link to="/" className="main-nav-brand">
          <SewaLogo size={36} />
          <span className="brand-text">Sewa Marketplace</span>
        </Link>

        {/* Desktop Links */}
        <ul className="main-nav-links">
          {navLinks.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className={`nav-link ${isActive(to) ? 'active' : ''}`}>{label}</Link>
            </li>
          ))}
        </ul>

        {/* Right Actions */}
        <div className="main-nav-actions">
          {isLoggedIn ? (
            <div className="nav-user-actions">
              <button className="icon-btn" aria-label="Notifications">
                <FiBell size={20} />
                <span className="notification-dot" />
              </button>

              <div className="dropdown-wrapper">
                <button
                  className="avatar-btn"
                  onClick={() => setDropOpen(!dropOpen)}
                  aria-label="User menu"
                >
                  <FiUser size={18} />
                </button>

                {dropOpen && (
                  <div className="dropdown-menu">
                    <Link to="/profile" className="dropdown-item" onClick={() => setDropOpen(false)}>My profile</Link>
                    <Link to="/my-bookings" className="dropdown-item" onClick={() => setDropOpen(false)}>My bookings</Link>
                    {isWorker && (
                      <Link to="/worker-dashboard" className="dropdown-item" onClick={() => setDropOpen(false)}>Worker panel</Link>
                    )}
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item" onClick={() => setDropOpen(false)}>Admin panel</Link>
                    )}
                    <div className="dropdown-divider" />
                    <button
                      className="dropdown-item text-danger"
                      onClick={() => { logout(); setDropOpen(false); navigate('/'); }}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="nav-auth-actions">
              <Link to="/login" className="nav-link">Log in</Link>
              <Link to="/signup" className="btn-primary btn-sm">Get A Quote</Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <FiX size={28} /> : <FiMenu size={28} />}
        </button>
      </nav>

      {/* ── MOBILE MENU ── */}
      {open && (
        <div className="mobile-menu">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`mobile-nav-link ${isActive(to) ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <div className="mobile-divider" />
          {isLoggedIn ? (
            <button
              className="mobile-nav-link text-danger"
              onClick={() => { logout(); setOpen(false); navigate('/'); }}
            >
              Sign out
            </button>
          ) : (
            <>
              <Link to="/login" className="mobile-nav-link" onClick={() => setOpen(false)}>Log in</Link>
              <Link to="/signup" className="mobile-nav-link active" onClick={() => setOpen(false)}>Get A Quote</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}