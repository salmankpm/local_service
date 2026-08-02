import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import WorkerCard from '../../components/WorkerCard';
import { workerService } from '../../services/workerService';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import './SearchServices.css';

// Demo fallback workers
const DEMO = [
  { _id:'1', user:{name:'Rajan K.'},   skills:['Electrical'], experience:9,  rating:{average:4.9,count:312}, hourlyRate:350, isAvailable:true },
  { _id:'2', user:{name:'Anitha M.'}, skills:['Tutoring'],   experience:5,  rating:{average:5.0,count:180}, hourlyRate:500, isAvailable:true },
  { _id:'3', user:{name:'Suresh P.'}, skills:['Plumbing'],   experience:7,  rating:{average:4.7,count:256}, hourlyRate:280, isAvailable:true },
  { _id:'4', user:{name:'Meera S.'},  skills:['Beauty'],     experience:6,  rating:{average:4.8,count:94},  hourlyRate:600, isAvailable:true },
  { _id:'5', user:{name:'Arun C.'},   skills:['Carpentry'],  experience:11, rating:{average:4.9,count:112}, hourlyRate:400, isAvailable:true },
  { _id:'6', user:{name:'Priya V.'},  skills:['Cleaning'],   experience:3,  rating:{average:4.6,count:67},  hourlyRate:250, isAvailable:false },
];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workers,  setWorkers]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [skill,    setSkill]    = useState(searchParams.get('skill') || '');
  const [radius,   setRadius]   = useState(5);
  const [sortBy,   setSortBy]   = useState('rating');
  const [availOnly,setAvailOnly] = useState(false);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      // Temporarily disabled real geolocation so you can see test workers
      // regardless of where you are physically located right now
      let lat, lng; 
      
      const { data } = await workerService.search({ skill, radius, lat, lng });
      setWorkers(data.workers || []);
    } catch {
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWorkers(); }, [skill]);

  const filtered = workers
    .filter(w => !availOnly || w.isAvailable)
    .sort((a,b) =>
      sortBy === 'rating'  ? (b.rating?.average||0)-(a.rating?.average||0) :
      sortBy === 'price'   ? (a.hourlyRate||0)-(b.hourlyRate||0) : 0
    );

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="pt-16">
        {/* Search hero */}
        <div className="search-hero">
          <h1 className="search-title">
            Find a <em className="search-title-highlight">skilled worker</em> near you.
          </h1>
          <div className="search-input-group">
            <input
              value={skill}
              onChange={e => setSkill(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchWorkers()}
              className="search-input"
              placeholder="Electrician, plumber, tutor..."
            />
            <button onClick={fetchWorkers} className="btn-forest search-btn">
              Search →
            </button>
          </div>
        </div>

        {/* Category chips */}
        <div className="search-chips-container">
          <button onClick={() => setSkill('')}
                  className={`search-chip ${!skill ? 'active' : ''}`}>
            All
          </button>
          {SERVICE_CATEGORIES.map(s => (
            <button key={s.id} onClick={() => setSkill(s.label)}
                    className={`search-chip ${skill===s.label ? 'active' : ''}`}>
              {s.emoji} {s.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="search-layout">
          {/* Sidebar */}
          <aside className="search-sidebar">
            <h3 className="filter-title">Filters</h3>

            <div className="filter-group">
              <label className="filter-label">Distance</label>
              <input type="range" min="1" max="20" value={radius}
                     onChange={e => setRadius(e.target.value)}
                     className="filter-range" />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>1km</span><span className="font-medium text-ink">{radius}km</span><span>20km</span>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Sort by</label>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                      className="filter-select">
                <option value="rating">Highest rated</option>
                <option value="price">Lowest price</option>
              </select>
            </div>

            <div className="filter-group">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={availOnly}
                       onChange={e => setAvailOnly(e.target.checked)}
                       className="accent-accent w-4 h-4" />
                <span className="text-sm">Available now only</span>
              </label>
            </div>
          </aside>

          {/* Results */}
          <div className="search-results-container">
            <div className="results-header">
              <p className="text-sm text-muted">
                {loading ? 'Searching...' : `${filtered.length} workers found`}
                {skill && <span> for <strong className="text-ink">"{skill}"</strong></span>}
              </p>
            </div>

            {loading ? (
              <div className="results-grid">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="worker-skeleton">
                    <div className="worker-skeleton-top" />
                    <div className="worker-skeleton-body">
                      <div className="worker-skeleton-line1" />
                      <div className="worker-skeleton-line2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3 className="empty-title">No workers found</h3>
                <p className="empty-desc">Try a different skill or increase the radius.</p>
              </div>
            ) : (
              <div className="results-grid">
                {filtered.map((w, i) => <WorkerCard key={w._id} worker={w} index={i} />)}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}