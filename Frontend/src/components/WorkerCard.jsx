import { useNavigate } from 'react-router-dom';
import './WorkerCard.css';

const GRADIENTS = [
  'linear-gradient(135deg, var(--forest), #10b981)',
  'linear-gradient(135deg, var(--accent), #fb923c)',
  'linear-gradient(135deg, #1e3a8a, #3b82f6)',
  'linear-gradient(135deg, #581c87, #a855f7)',
  'linear-gradient(135deg, #115e59, #2dd4bf)',
];

function Stars({ rating }) {
  const full  = Math.round(rating || 0);
  const empty = 5 - full;
  return (
    <span className="stars">
      {'★'.repeat(full)}{'☆'.repeat(empty)}
    </span>
  );
}

export default function WorkerCard({ worker, index = 0 }) {
  const navigate = useNavigate();
  const u    = worker.user || {};
  const grad = GRADIENTS[index % GRADIENTS.length];

  return (
    <div
      className="worker-card"
      onClick={() => navigate(`/worker/${worker._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/worker/${worker._id}`)}
    >
      {/* Top color strip */}
      <div className="worker-card-top" style={{ background: grad }}>
        <div className="worker-avatar">👤</div>

        <span className="worker-badge">
          {worker.skills?.[0] || 'Service'}
        </span>

        {worker.isAvailable && (
          <span className="worker-status-badge">
            <span className="avail-dot" />
            Available
          </span>
        )}
      </div>

      {/* Body */}
      <div className="worker-card-body">
        <h3 className="worker-name">{u.name || 'Worker'}</h3>
        <p className="worker-skill">
          {worker.skills?.join(', ')} · {worker.experience || 0} yrs exp
        </p>

        <Stars rating={worker.rating?.average} />

        <div className="worker-stats">
          <div className="worker-stat">
            <strong>{worker.rating?.average ?? '—'}</strong>
            <span>Rating</span>
          </div>
          <div className="worker-stat">
            <strong>{worker.rating?.count || 0}</strong>
            <span>Reviews</span>
          </div>
          <div className="worker-stat stat-right">
            <strong className="stat-accent">₹{worker.hourlyRate || '—'}</strong>
            <span>Starting</span>
          </div>
        </div>
      </div>
    </div>
  );
}