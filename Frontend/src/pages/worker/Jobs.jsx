import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { bookingService } from '../../services/bookingService';
import { BOOKING_STATUS } from '../../utils/constants';
import toast from 'react-hot-toast';
import './WorkerPages.css';

export default function Jobs() {
  const [jobs,  setJobs]  = useState([]);
  const [tab,   setTab]   = useState('all');

  useEffect(() => {
    bookingService.getAll()
      .then(r => { 
        const allBookings = r.data?.bookings || [];
        const active = allBookings.filter(b => ['accepted','in-progress','completed'].includes(b.status)); 
        setJobs(active); 
      })
      .catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    await bookingService.updateStatus(id, status).catch(() => {});
    setJobs(js => js.map(j => j._id === id ? {...j, status} : j));
    toast.success(`Job marked as ${status}`);
  };

  const filtered = tab === 'all' ? jobs : jobs.filter(j => j.status === tab);

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="pt-16">
        <div className="worker-header">
          <div>
            <h1 className="worker-title">My jobs</h1>
            <p className="worker-subtitle">Manage your accepted and ongoing jobs</p>
          </div>
        </div>

        <div className="worker-tabs">
          {['all','accepted','in-progress','completed'].map(t => (
            <button key={t} onClick={() => setTab(t)}
                    className={`worker-tab-btn ${tab===t ? 'active' : ''}`}>
              {t.replace('-',' ')}
            </button>
          ))}
        </div>

        <div className="worker-content worker-list" style={{paddingTop: '40px'}}>
          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3 className="empty-title">No jobs found</h3>
              <p className="empty-desc">You do not have any ongoing or completed jobs.</p>
            </div>
          )}
          {filtered.map(j => {
            const st = BOOKING_STATUS[j.status] || { label:j.status, color:'bg-gray-100 text-gray-700' };
            return (
              <div key={j._id} className="worker-list-item">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="worker-item-title">{j.service}</h3>
                    <span className={`worker-item-badge ${st.color}`}>{st.label}</span>
                  </div>
                  <div className="worker-item-meta">
                    👤 {j.user?.name} &nbsp;·&nbsp;
                    📅 {new Date(j.scheduledAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} &nbsp;·&nbsp;
                    📍 {j.address}
                  </div>
                </div>
                <div className="worker-item-price">₹{j.amount}</div>
                {j.status === 'accepted' && (
                  <button onClick={() => updateStatus(j._id,'in-progress')} className="btn-primary text-sm px-4 py-2">Start job</button>
                )}
                {j.status === 'in-progress' && (
                  <button onClick={() => updateStatus(j._id,'completed')} className="btn-forest text-sm px-4 py-2">Complete ✅</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}