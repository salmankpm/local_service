import { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Bookings.css';

export default function Booking() {
  const { workerId }   = useParams();
  const { state }      = useLocation();
  const navigate       = useNavigate();
  const { user }       = useAuth();
  const worker         = state?.worker || {};
  const prefill        = state?.form   || {};
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    service:     prefill.service || '',
    scheduledAt: prefill.date    || '',
    address:     prefill.address || '',
    description: prefill.note   || '',
  });
  const set = k => e => setForm(f => ({...f, [k]:e.target.value}));

  const handleConfirm = async () => {
    if (!form.service || !form.scheduledAt || !form.address)
      return toast.error('Please fill all required fields');
    setLoading(true);
    try {
      const { data } = await bookingService.create({ workerId, ...form });
      toast.success('Booking request sent!');
      navigate(`/payment/${data.booking._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="booking-container">
        <button onClick={() => navigate(-1)} className="back-link">
          ← Back
        </button>
        <h1 className="booking-title">Confirm booking</h1>
        <p className="booking-subtitle">Review your booking details before sending the request.</p>

        {/* Worker summary */}
        <div className="booking-worker-summary">
          <div className="booking-worker-avatar">👨‍🔧</div>
          <div className="booking-worker-info">
            <div className="booking-worker-name">{worker.user?.name || 'Provider'}</div>
            <div className="booking-worker-skills">{worker.skills?.join(', ')}</div>
          </div>
          <div className="booking-worker-price-col">
            <div className="booking-worker-price">₹{worker.hourlyRate || '—'}</div>
            <div className="booking-worker-price-label">starting rate</div>
          </div>
        </div>

        {/* Form */}
        <div className="booking-form-card">
          <div>
            <label className="input-label">Service needed *</label>
            <select className="input-field" value={form.service} onChange={set('service')}>
              <option value="">Select a service...</option>
              {(worker.skills||['Service']).map(s => <option key={s}>{s}</option>)}
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="input-label">Date & time *</label>
            <input className="input-field" type="datetime-local" value={form.scheduledAt} onChange={set('scheduledAt')} />
          </div>
          <div>
            <label className="input-label">Service address *</label>
            <input className="input-field" placeholder="Full address where service is needed" value={form.address} onChange={set('address')} />
          </div>
          <div>
            <label className="input-label">Additional details</label>
            <textarea className="input-field" style={{height:'96px',resize:'none'}} placeholder="Describe the issue in detail..." value={form.description} onChange={set('description')} />
          </div>

          {/* Summary */}
          <div className="booking-summary">
            <div className="booking-summary-row">
              <span className="summary-label">Service fee</span>
              <span className="summary-value">₹{worker.hourlyRate || '—'}</span>
            </div>
            <div className="booking-summary-row">
              <span className="summary-label">Platform fee (15%)</span>
              <span className="summary-value">₹{Math.round((worker.hourlyRate||0)*0.15)}</span>
            </div>
            <div className="booking-total-row">
              <span>Total estimate</span>
              <span className="booking-total-value">₹{Math.round((worker.hourlyRate||0)*1.15)}</span>
            </div>
            <p className="booking-note">Final amount may vary. Payment after job completion.</p>
          </div>

          <button onClick={handleConfirm} disabled={loading} className="btn-primary auth-submit-btn">
            {loading ? 'Sending request...' : 'Confirm & proceed to payment →'}
          </button>
        </div>
      </div>
    </div>
  );
}