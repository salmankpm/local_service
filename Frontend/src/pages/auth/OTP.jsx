import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import './OTP.css';

export default function OTP() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const phone     = location.state?.phone || '';

  const [digits,  setDigits]  = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timer,   setTimer]   = useState(30);

  const refs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    refs[0].current?.focus();
    const id = setInterval(() => setTimer(t => (t > 0 ? t - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < 5) refs[i + 1].current?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs[i - 1].current?.focus();
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length < 6) return toast.error('Enter all 6 digits');
    setLoading(true);
    try {
      const { data } = await authService.verifyOTP(phone, otp);
      login(data.token, data.user);
      toast.success('Verified! Welcome to Sewa.');
      const dest = data.user.role === 'admin'
        ? '/admin'
        : '/';
      navigate(dest);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    if (timer > 0) return;
    await authService.sendOTP(phone);
    setTimer(30);
    toast.success('OTP resent!');
  };

  return (
    <div className="otp-page">
      <div className="otp-card">

        <Link to="/" className="otp-logo">
          sewa<span className="otp-accent">.</span>
        </Link>

        <div className="otp-icon">📱</div>

        <h1 className="otp-title">Check your phone</h1>
        <p className="otp-subtitle">We sent a 6-digit OTP to</p>
        <p className="otp-phone">{phone}</p>

        {/* OTP digit boxes */}
        <div className="otp-input-group">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={refs[i]}
              value={d}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              maxLength={1}
              inputMode="numeric"
              className={`otp-input${d ? ' filled' : ''}`}
            />
          ))}
        </div>

        <button
          onClick={handleVerify}
          disabled={loading}
          className="otp-verify-btn"
        >
          {loading ? 'Verifying…' : 'Verify OTP →'}
        </button>

        <button
          onClick={resendOTP}
          disabled={timer > 0}
          className="otp-resend-btn"
        >
          {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
        </button>

        <p className="otp-footer-text">
          Wrong number?{' '}
          <Link to="/login" className="otp-back-link">Go back</Link>
        </p>
      </div>
    </div>
  );
}