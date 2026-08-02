import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { bookingService } from '../../services/bookingService';
import { BOOKING_STATUS } from '../../utils/constants';
import toast from 'react-hot-toast';
import './Bookings.css';

const DEMO_BOOKINGS = [
  { _id:'b1', service:'Electrical repair', worker:{name:'Rajan K.'}, scheduledAt:'2024-01-15T10:00', address:'Mavoor Road, Kozhikode', status:'completed', amount:350, isPaid:true  },
  { _id:'b2', service:'Plumbing',          worker:{name:'Suresh P.'}, scheduledAt:'2024-01-20T14:00', address:'Palayam, Calicut',    status:'accepted',  amount:280, isPaid:false },
  { _id:'b3', service:'Maths tutoring',    worker:{name:'Anitha M.'}, scheduledAt:'2024-01-25T09:00', address:'Westhill, Calicut',   status:'pending',   amount:500, isPaid:false },
];

export default function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings]   = useState(DEMO_BOOKINGS);
  const [loading,  setLoading]    = useState(false);
  const [tab,      setTab]        = useState('all');
  const [reviewId, setReviewId]   = useState(null);
  const [review,   setReview]     = useState({ rating:5, comment:'' });

  useEffect(() => {
    setLoading(true);
    bookingService.getAll()
      .then(r => setBookings(r.data?.bookings || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = tab === 'all' ? bookings : bookings.filter(b => b.status === tab);

  const submitReview = async (bookingId) => {
    try {
      await bookingService.submitReview({ bookingId, ...review });
      toast.success('Review submitted!');
      setReviewId(null);
    } catch { toast.error('Could not submit review'); }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="pt-16">
        <div className="mybookings-header">
          <h1 className="mybookings-title">
            My <em className="home-title-gold-italic">bookings</em>
          </h1>
          <p className="mybookings-subtitle">Track, pay and review your service bookings.</p>
        </div>

        {/* Tabs */}
        <div className="mybookings-tabs">
          {['all','pending','accepted','in-progress','completed','cancelled'].map(t => (
            <button key={t} onClick={() => setTab(t)}
                    className={`mybookings-tab-btn ${tab===t ? 'active' : ''}`}>
              {t.replace('-',' ')}
            </button>
          ))}
        </div>

        <div className="mybookings-content">
          {loading ? (
            <div className="bookings-list">{[1,2,3].map(i => (
              <div key={i} className="booking-skeleton" />
            ))}</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3 className="empty-title">No bookings yet</h3>
              <p className="empty-desc">Start by finding a service provider near you.</p>
              <button onClick={() => navigate('/search')} className="btn-primary">Find services →</button>
            </div>
          ) : (
            <div className="bookings-list">
              {filtered.map(b => {
                const st = BOOKING_STATUS[b.status] || { label: b.status, color: 'bg-gray-100 text-gray-700' };
                return (
                  <div key={b._id} className="booking-card">
                    <div className="booking-card-header">
                      <div className="flex-1">
                        <div className="booking-service-title-row">
                          <h3 className="booking-service-name">{b.service}</h3>
                          <span className={`booking-status-badge ${st.color}`}>{st.label}</span>
                        </div>
                        <div className="booking-details-list">
                          <div>👷 {b.worker?.name}</div>
                          <div>📅 {new Date(b.scheduledAt).toLocaleString('en-IN', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</div>
                          <div>📍 {b.address}</div>
                        </div>
                      </div>
                      <div className="booking-amount-col">
                        <div className="booking-amount">₹{b.amount}</div>
                        <div className={`booking-payment-status ${b.isPaid ? 'paid' : 'pending'}`}>
                          {b.isPaid ? '✅ Paid' : 'Payment pending'}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="booking-actions">
                      {!b.isPaid && b.status !== 'cancelled' && (
                        <button onClick={() => navigate(`/payment/${b._id}`)} className="btn-primary btn-sm">
                          Pay now
                        </button>
                      )}
                      {b.status === 'completed' && b.isPaid && (
                        <button onClick={() => setReviewId(b._id)} className="btn-ghost btn-sm">
                          ⭐ Leave review
                        </button>
                      )}
                      {b.status === 'pending' && (
                        <button
                          onClick={async () => { await bookingService.updateStatus(b._id,'cancelled'); setBookings(bs => bs.map(x => x._id===b._id ? {...x,status:'cancelled'} : x)); }}
                          className="booking-cancel-btn"
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>

                    {/* Review form */}
                    {reviewId === b._id && (
                      <div className="booking-review-form">
                        <p className="review-title">Rate your experience</p>
                        <div className="review-stars">
                          {[1,2,3,4,5].map(n => (
                            <button key={n} onClick={() => setReview(r => ({...r, rating:n}))}
                                    className={`star-btn ${review.rating >= n ? 'active' : ''}`}
                                    style={{ transform: review.rating >= n ? 'scale(1.1)' : 'scale(1)' }}>
                              {review.rating >= n ? '★' : '☆'}
                            </button>
                          ))}
                        </div>
                        <textarea
                          className="input-field review-textarea"
                          placeholder="Share your experience..."
                          value={review.comment}
                          onChange={e => setReview(r => ({...r, comment:e.target.value}))}
                        />
                        <div className="flex gap-2">
                          <button onClick={() => submitReview(b._id)} className="btn-primary btn-sm">Submit</button>
                          <button onClick={() => setReviewId(null)} className="btn-ghost btn-sm">Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}