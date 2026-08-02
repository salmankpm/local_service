import { useNavigate } from 'react-router-dom';
import './ServiceCard.css';

export default function ServiceCard({ id, emoji, label, count, avg }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/search?skill=${id}`)}
      className="service-card"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/search?skill=${id}`)}
    >
      <span className="service-emoji">{emoji}</span>
      <div className="service-label">{label}</div>
      <div className="service-count">{count} providers</div>
      {avg && <div className="service-avg">from ₹{avg}</div>}
    </div>
  );
}