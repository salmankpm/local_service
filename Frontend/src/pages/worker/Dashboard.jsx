import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { bookingService } from '../../services/bookingService';
import { workerService }  from '../../services/workerService';
import { useAuth } from '../../context/AuthContext';
import { BOOKING_STATUS } from '../../utils/constants';
import toast from 'react-hot-toast';
import './WorkerPages.css';

// Bookings are fetched dynamically from the API
const STATS = [
  { label:'Total earnings',   value:'₹12,400', icon:'💰', color:'bg-green-50 border-green-200' },
  { label:'Jobs completed',   value:'47',       icon:'✅', color:'bg-blue-50 border-blue-200'   },
  { label:'Rating',           value:'4.9★',     icon:'⭐', color:'bg-yellow-50 border-yellow-200'},
  { label:'Pending requests', value:'3',        icon:'📋', color:'bg-orange-50 border-orange-200'},
];

export default function Dashboard() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [avail,    setAvail]    = useState(true);

  useEffect(() => {
    bookingService.getAll()
      .then(r => setBookings(r.data.bookings || []))
      .catch(() => {});
  }, []);

  const toggleAvail = async () => {
    const next = !avail;
    setAvail(next);
    await workerService.setAvailability(next).catch(() => {});
    toast.success(next ? 'You are now available' : 'You are now offline');
  };

  const updateStatus = async (id, status) => {
    await bookingService.updateStatus(id, status).catch(() => {});
    setBookings(bs => bs.map(b => b._id === id ? {...b, status} : b));
    toast.success(`Booking ${status}`);
  };

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="pt-16">
        {/* Header */}
        <div className="worker-header">
          <div>
            <h1 className="worker-title">
              Welcome, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="worker-subtitle">Here's your dashboard overview</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-cream/60">{avail ? 'Available' : 'Offline'}</span>
            <button
              onClick={toggleAvail}
              className={`toggle-switch ${avail ? 'on' : 'off'}`}
            >
              <span className="toggle-thumb" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="worker-stats-grid">
          {STATS.map(({ label, value, icon, color }) => (
            <div key={label} className={`worker-stat-card ${color}`}>
              <div className="worker-stat-icon">{icon}</div>
              <div className="worker-stat-val">{value}</div>
              <div className="worker-stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Recent bookings */}
        <div className="worker-content">
          <div className="worker-section-header">
            <h2 className="worker-section-title" style={{marginBottom: 0}}>Recent bookings</h2>
            <button onClick={() => navigate('/worker-requests')} className="worker-link">
              View all →
            </button>
          </div>
          <div className="worker-list">
            {bookings.map(b => {
              const st = BOOKING_STATUS[b.status] || { label: b.status, color: 'bg-gray-100 text-gray-700' };
              return (
                <div key={b._id} className="worker-list-item">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="worker-item-title">{b.service}</h3>
                      <span className={`worker-item-badge ${st.color}`}>{st.label}</span>
                    </div>
                    <div className="worker-item-meta">
                      👤 {b.user?.name} &nbsp;·&nbsp;
                      📅 {new Date(b.scheduledAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} &nbsp;·&nbsp;
                      📍 {b.address}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="worker-item-price">₹{b.amount}</div>
                  </div>
                  {b.status === 'pending' && (
                    <div className="flex gap-2 w-full md:w-auto">
                      <button onClick={() => updateStatus(b._id,'accepted')}
                              className="btn-forest text-sm px-4 py-2 flex-1 md:flex-none">Accept</button>
                      <button onClick={() => updateStatus(b._id,'cancelled')}
                              className="btn-ghost text-sm px-4 py-2 flex-1 md:flex-none text-accent border-accent/30">Decline</button>
                    </div>
                  )}
                  {b.status === 'accepted' && (
                    <button onClick={() => updateStatus(b._id,'in-progress')}
                            className="btn-primary text-sm px-4 py-2">Mark in-progress</button>
                  )}
                  {b.status === 'in-progress' && (
                    <button onClick={() => updateStatus(b._id,'completed')}
                            className="btn-forest text-sm px-4 py-2">Mark complete ✅</button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}