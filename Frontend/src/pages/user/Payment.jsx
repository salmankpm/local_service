import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { bookingService } from '../../services/bookingService';
import { paymentService }  from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './UserAccount.css';

export default function Payment() {
  const { bookingId } = useParams();
  const navigate      = useNavigate();
  const { user }      = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying,  setPaying]  = useState(false);

  useEffect(() => {
    bookingService.getById(bookingId)
      .then(r => setBooking(r.data))
      .catch(() => toast.error('Could not load booking'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handlePay = async () => {
    setPaying(true);
    try {
      await paymentService.openCheckout(bookingId, user, () => {
        toast.success('Payment successful! ✅');
        navigate('/my-bookings');
      });
    } catch {
      toast.error('Payment failed. Try again.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-muted text-sm">Loading booking...</div>
    </div>
  );

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="payment-container">
        <h1 className="payment-title">Payment</h1>
        <p className="payment-subtitle">Complete payment to confirm your booking.</p>

        {/* Booking card */}
        <div className="payment-card">
          <h3 className="payment-card-title-b">Booking summary</h3>
          {[
            ['Service',   booking?.service     || '—'],
            ['Provider',  booking?.worker?.name|| '—'],
            ['Date',      booking?.scheduledAt ? new Date(booking.scheduledAt).toLocaleString('en-IN') : '—'],
            ['Address',   booking?.address     || '—'],
            ['Status',    booking?.status      || '—'],
          ].map(([k,v]) => (
            <div key={k} className="payment-summary-row">
              <span className="summary-label">{k}</span>
              <span className="summary-value capitalize">{v}</span>
            </div>
          ))}
          <div className="payment-total-row">
            <span>Total</span>
            <span className="payment-total-amount">₹{booking?.amount || '—'}</span>
          </div>
        </div>

        {/* Payment methods */}
        <div className="payment-card">
          <h3 className="payment-card-title">Pay via Razorpay</h3>
          <div className="payment-methods">
            {['UPI','Credit / Debit Card','Net Banking','Wallets'].map(m => (
              <span key={m} className="payment-method-badge">{m}</span>
            ))}
          </div>
          <button onClick={handlePay} disabled={paying} className="btn-primary auth-submit-btn">
            {paying ? 'Opening payment...' : `Pay ₹${booking?.amount || '—'} →`}
          </button>
          <p className="payment-secure-text">
            🔒 Secured by Razorpay. Payment released to worker only after job completion.
          </p>
        </div>

        <button onClick={() => navigate('/my-bookings')} className="payment-link-btn">
          Pay later — go to my bookings
        </button>
      </div>
    </div>
  );
}