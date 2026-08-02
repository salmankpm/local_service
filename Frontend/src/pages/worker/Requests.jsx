// ── Requests.jsx ─────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { bookingService } from '../../services/bookingService';
import { BOOKING_STATUS } from '../../utils/constants';
import toast from 'react-hot-toast';
import './WorkerPages.css';

export function Requests() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    bookingService.getAll()
      .then(r => { 
        const allBookings = r.data?.bookings || [];
        const pending = allBookings.filter(b => b.status === 'pending'); 
        setBookings(pending); 
      })
      .catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    await bookingService.updateStatus(id, status).catch(() => {});
    setBookings(bs => bs.filter(b => b._id !== id));
    toast.success(`Booking ${status}`);
  };

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="pt-16 worker-container">
        <div style={{marginBottom:'32px'}}>
          <h1 className="payment-title">Booking requests</h1>
          <p className="payment-subtitle">{bookings.length} pending requests</p>
        </div>
        {bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3 className="empty-title">No pending requests</h3>
            <p className="empty-desc">New booking requests will appear here.</p>
          </div>
        ) : (
          <div className="worker-list">
            {bookings.map(b => (
              <div key={b._id} className="worker-request-card">
                <div className="worker-request-header">
                  <div>
                    <h3 className="worker-item-title" style={{marginBottom:'4px'}}>{b.service}</h3>
                    <div className="worker-item-meta">
                      <div>👤 {b.user?.name} · 📞 {b.user?.phone}</div>
                      <div>📅 {new Date(b.scheduledAt).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
                      <div>📍 {b.address}</div>
                      {b.description && <div>📝 {b.description}</div>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="worker-item-price">₹{b.amount}</div>
                    <div className="text-xs text-muted">estimated</div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => updateStatus(b._id,'accepted')}  className="btn-forest flex-1 py-3">✅ Accept</button>
                  <button onClick={() => updateStatus(b._id,'cancelled')} className="btn-ghost  flex-1 py-3 text-accent border-accent/30">✗ Decline</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Requests;