import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [form,    setForm]    = useState({ phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [useOtp,  setUseOtp]  = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.login({
        phone: form.phone.trim(),
        password: form.password,
      });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      const dest = data.user.role === 'admin'
        ? '/admin'
        : '/';
      navigate(dest);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!form.phone) return toast.error('Enter your phone number');
    setLoading(true);
    try {
      await authService.sendOTP(form.phone);
      navigate('/otp', { state: { phone: form.phone } });
    } catch {
      toast.error('Could not send OTP');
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
          Good to see<br />
          <em className="auth-title-italic">you again.</em>
        </h2>
        <p className="auth-desc">
          Sign in to book services, track your jobs, and manage your account.
        </p>
        <div className="auth-stats-grid">
          {[['1,200+', 'Providers'], ['4.8★', 'Avg rating'], ['18k+', 'Jobs done']].map(([n, l]) => (
            <div key={l} className="auth-stat-box">
              <div className="auth-stat-num">{n}</div>
              <div className="auth-stat-label">{l}</div>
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

          <h1 className="auth-form-title">Login</h1>
          <p className="auth-form-subtitle">
            Don't have an account?{' '}
            <Link to="/signup" className="auth-link">Create one</Link>
          </p>

          {/* Toggle */}
          <div className="auth-toggle-group">
            <button
              type="button"
              onClick={() => setUseOtp(false)}
              className={`auth-toggle-btn${!useOtp ? ' active' : ''}`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setUseOtp(true)}
              className={`auth-toggle-btn${useOtp ? ' active' : ''}`}
            >
              OTP
            </button>
          </div>

          <form onSubmit={useOtp ? handleSendOtp : handleLogin} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">
                {useOtp ? 'Phone number' : 'Phone number or Email'}
              </label>
              <input
                className="auth-input"
                placeholder={useOtp ? '+91 98765 43210' : '+91 98765 43210 or admin@sewa.com'}
                value={form.phone}
                onChange={set('phone')}
                required
              />
            </div>

            {!useOtp && (
              <div className="auth-field">
                <label className="auth-label">Password</label>
                <input
                  className="auth-input"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="auth-submit-btn"
            >
              {loading ? 'Please wait…' : useOtp ? 'Send OTP →' : 'Sign in →'}
            </button>
          </form>

          <p className="auth-footer-text">
            By continuing, you agree to our{' '}
            <a href="#" className="auth-link-underline">Terms</a> and{' '}
            <a href="#" className="auth-link-underline">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}