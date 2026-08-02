import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import './SearchServices.css';

export default function Services() {
  const navigate = useNavigate();

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="pt-16">

        {/* Header */}
        <div className="services-hero">
          <div className="section-tag-gold">All services</div>
          <h1 className="services-title">
            What do you<br />
            {/* Fix 3: added font-display so it inherits the serif correctly */}
            <em className="services-title-highlight">need today?</em>
          </h1>
          <p className="services-desc">
            Browse all service categories available in Calicut. Verified providers, fair prices, honest reviews.
          </p>
        </div>

        {/* Grid */}
        <div className="services-content">
          <div className="services-grid">
            {SERVICE_CATEGORIES.map((s) => (
              // Fix 4: button gives keyboard + screen-reader support for free
              <button
                key={s.id}
                onClick={() => navigate(`/search?skill=${s.id}`)}
                className="service-list-card group"
              >
                <div className="service-list-icon">{s.emoji}</div>
                <h3 className="service-list-title">
                  {s.label}
                </h3>
                {/* Fix 1 & 2: s.count comes from same object — no index needed */}
                <p className="service-list-count">{s.count} providers available</p>
                <div className="service-list-footer">
                  <span className="service-list-price">from ₹{s.avg}/visit</span>
                  <span className="service-list-arrow">→</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Info strip — no changes needed */}
        <div className="info-strip">
          {[
            ['✅', 'Verified providers',    'Every worker is background-checked and skill-verified before joining Sewa.'],
            ['🔒', 'Secure payments',       'Pay via UPI, card, or wallet. Money released only after job completion.'],
           ['⭐', 'Satisfaction guarantee', `Not happy? We'll make it right. Every booking is covered.`],
          ].map(([icon, title, desc]) => (
            <div key={title} className="info-item">
              <div className="info-icon">{icon}</div>
              <h3 className="info-title">{title}</h3>
              <p className="info-desc">{desc}</p>
            </div>
          ))}
        </div>

      </div>
      <Footer />
    </div>
  );
}