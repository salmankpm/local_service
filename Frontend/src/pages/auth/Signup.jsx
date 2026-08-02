import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import './Signup.css';

export default function Signup() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.register(form);
      login(data.token, data.user);
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">

      {/* Left panel */}
      <div className="auth-left">
        <Link to="/" className="auth-logo">
          sewa<span className="auth-accent">.</span>
        </Link>
        <h2 className="auth-title">
          Join Calicut's<br />
          <em className="auth-title-italic">service network.</em>
        </h2>
        <p className="auth-desc">
          Whether you need a service or provide one — Sewa connects you with the right people.
        </p>
        <div className="auth-roles-list">
          {[
            ['👤', 'User',   'Book services near you'],
            ['👷', 'Worker', 'Earn by providing services'],
          ].map(([icon, role, desc]) => (
            <div key={role} className="auth-role-item">
              <span className="auth-role-icon">{icon}</span>
              <div>
                <div className="auth-role-title">{role}</div>
                <div className="auth-role-desc">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-right">
        <div className="auth-card">
          <Link to="/" className="auth-mobile-logo">
            sewa<span className="auth-accent">.</span>
          </Link>

          <h1 className="auth-form-title">Create account</h1>
          <p className="auth-form-subtitle">
            Already have one?{' '}
            <Link to="/login" className="auth-link">Sign in</Link>
          </p>

          {/* Role toggle */}
          <div className="auth-toggle-group">
            {['user', 'worker'].map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setForm(f => ({ ...f, role: r }))}
                className={`auth-toggle-btn${form.role === r ? ' active' : ''}`}
              >
                {r === 'user' ? '👤 I need services' : '👷 I provide services'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">Full name</label>
              <input
                className="auth-input"
                placeholder="Your full name"
                value={form.name}
                onChange={set('name')}
                required
              />
            </div>
            <div className="auth-field">
              <label className="auth-label">Phone number</label>
              <input
                className="auth-input"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={set('phone')}
                required
              />
            </div>
            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input
                className="auth-input"
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={set('password')}
                required
                minLength={8}
              />
            </div>
            <button type="submit" disabled={loading} className="auth-submit-btn">
              {loading ? 'Creating account…' : 'Create account →'}
            </button>
          </form>

          <p className="auth-footer-text">
            By signing up, you agree to our{' '}
            <a href="#" className="auth-link-underline">Terms</a> and{' '}
            <a href="#" className="auth-link-underline">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}