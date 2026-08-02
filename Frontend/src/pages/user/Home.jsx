import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="page-wrapper-cream">
      <Navbar />

      {/* HERO SECTION */}
      <section className="cc-hero">
        <div className="cc-hero-content">
          <div className="section-tag section-tag-accent">Elevate Your Lifestyle With Us</div>
          <h1 className="cc-hero-title">
            Empowering Your Life with <br />Local Expertise
          </h1>
          <p className="cc-hero-desc">
            Find trusted, verified professionals for all your home and personal service needs. From quick repairs to expert tutoring, we connect you with the best in Calicut.
          </p>
          <div className="cc-hero-actions">
            <button className="btn-primary" onClick={() => navigate('')}>Explore More →</button>
            <button className="btn-ghost" onClick={() => navigate('/search')}>View All Services</button>
          </div>
        </div>

        <div className="cc-hero-image-wrapper">
          <img src="/assets/images/hero_collage.png" alt="Service Professionals" className="cc-hero-collage fade-in" />
          <div className="hire-us-badge bounce-in">
            <div className="hire-us-ring"></div>
            <div className="hire-us-text">Hire Us →</div>
          </div>
        </div>
      </section>

      {/* CATEGORY BANNER STRIP */}
      <div className="category-banner">
        <span>Electricians</span>
        <span className="asterisk">✳</span>
        <span>Plumbers</span>
        <span className="asterisk">✳</span>
        <span>Tutors</span>
        <span className="asterisk">✳</span>
        <span>Beauticians</span>
        <span className="asterisk">✳</span>
        <span>Cleaning</span>
      </div>

      {/* ABOUT US SECTION */}
      <section className="cc-about-section">
        <div className="cc-about-images">
          <img src="/assets/images/about_team.png" alt="Our Team" className="about-img-main fade-in" />
          <div className="hire-us-badge small-badge bounce-in">
             <div className="hire-us-ring"></div>
             <div className="hire-us-text">Join Us →</div>
          </div>
        </div>

        <div className="cc-about-content">
          <div className="section-tag section-tag-accent">About Us</div>
          <h2 className="cc-about-title">Empowering Your Success with Trusted Professionals</h2>
          <p className="cc-about-desc">
            We meticulously vet every service provider to ensure you get the highest quality of service. Your satisfaction and safety are our top priorities.
          </p>

          <div className="progress-bars">
            <div className="progress-item">
              <div className="progress-info">
                <span className="progress-label">Customer Satisfaction</span>
                <span className="progress-val">95%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{width: '95%'}}><div className="progress-dot"></div></div></div>
            </div>
            <div className="progress-item">
              <div className="progress-info">
                <span className="progress-label">Verified Professionals</span>
                <span className="progress-val">100%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{width: '100%'}}><div className="progress-dot"></div></div></div>
            </div>
            <div className="progress-item">
              <div className="progress-info">
                <span className="progress-label">On-Time Service</span>
                <span className="progress-val">90%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{width: '90%'}}><div className="progress-dot"></div></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS ROW */}
      <section className="cc-stats-row container-lg">
        <div className="stat-item">
          <h3>3k+</h3>
          <p>Successful Projects</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h3>200+</h3>
          <p>Expert Team</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h3>350+</h3>
          <p>Happy Customers</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h3>16+</h3>
          <p>Years of Experience</p>
        </div>
      </section>

      {/* OUR SERVICES SECTION */}
      <section className="cc-services-section-dark">
        <div className="container-lg">
          <div className="services-dark-header">
            <div>
              <div className="section-tag section-tag-accent">Our Services</div>
              <h2 className="services-dark-title">Boost Your Home <br/>with Our Expertise</h2>
            </div>
            <button className="btn-white" onClick={() => navigate('/search')} style={{ borderRadius: '30px' }}>View All Services →</button>
          </div>

          <div className="services-dark-grid">
            <div className="service-card-dark">
              <img src="/assets/images/service_electrician.png" alt="Electrician" />
              <div className="scd-body">
                <h3>Electrical Repairs</h3>
                <button className="scd-link">Learn more →</button>
              </div>
            </div>

            {/* Highlighted Card */}
            <div className="service-card-dark highlighted">
              <div className="scd-body">
                <h3 style={{ color: 'var(--forest)' }}>Plumbing Services</h3>
                <p>Expert leak fixing, pipe installation, and comprehensive plumbing solutions for your home.</p>
                <button className="scd-link" style={{ color: 'var(--forest)', borderBottomColor: 'var(--forest)' }}>Learn more →</button>
              </div>
              <img src="/assets/images/service_plumber.png" alt="Plumbing" style={{marginTop: 'auto', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }} />
            </div>

            <div className="service-card-dark">
              <img src="/assets/images/about_team.png" alt="Tutors" />
              <div className="scd-body">
                <h3>Expert Tutoring</h3>
                <button className="scd-link">Learn more →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}