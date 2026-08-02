import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { workerService } from '../../services/workerService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './WorkerProfile.css';

const DEMO_WORKERS = {
  '1': { _id:'1', user:{name:'Rajan K.', phone:'9876543210'}, skills:['Electrical','AC Repair','Solar Setup'], bio:'Licensed master electrician with 9 years experience.', experience:9, hourlyRate:350, isAvailable:true, rating:{average:4.9, count:312} },
  '2': { _id:'2', user:{name:'Anitha M.', phone:'9876543211'}, skills:['Tutoring','Maths','Science'], bio:'Professional tutor with 5 years experience helping students excel.', experience:5, hourlyRate:500, isAvailable:true, rating:{average:5.0, count:180} },
  '3': { _id:'3', user:{name:'Suresh P.', phone:'9876543212'}, skills:['Plumbing','Pipe Fitting'], bio:'Expert plumber available for immediate repairs.', experience:7, hourlyRate:280, isAvailable:true, rating:{average:4.7, count:256} },
  '4': { _id:'4', user:{name:'Meera S.', phone:'9876543213'}, skills:['Beauty','Makeup','Hair'], bio:'Certified beautician offering premium services at home.', experience:6, hourlyRate:600, isAvailable:true, rating:{average:4.8, count:94} },
  '5': { _id:'5', user:{name:'Arun C.', phone:'9876543214'}, skills:['Carpentry','Furniture'], bio:'Skilled carpenter for all your wood working needs.', experience:11, hourlyRate:400, isAvailable:true, rating:{average:4.9, count:112} },
  '6': { _id:'6', user:{name:'Priya V.', phone:'9876543215'}, skills:['Cleaning','Deep Clean'], bio:'Professional home cleaner.', experience:3, hourlyRate:250, isAvailable:false, rating:{average:4.6, count:67} }
};

function Stars({ n }) {
  return <span className="text-gold">{('★').repeat(Math.round(n || 0))}{('☆').repeat(5-Math.round(n || 0))}</span>;
}

export default function WorkerProfile() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const { isLoggedIn } = useAuth();
  
  const tomorrow = () => {
    const d = new Date(); d.setDate(d.getDate()+1); d.setHours(9,0,0,0);
    return d.toISOString().slice(0,16);
  };

  // Default to the correct demo worker based on the URL ID, or fallback to Rajan if not found
  const [worker, setWorker] = useState(DEMO_WORKERS[id] || DEMO_WORKERS['1']);
  const [form, setForm]     = useState({ service:'', date: tomorrow(), address:'', note:'' });
  const set = k => e => setForm(f => ({...f, [k]:e.target.value}));

  useEffect(() => {
    workerService.getById(id)
      .then(r => {
        const fetchedWorker = r.data.worker;
        if (r.data.reviews) {
          fetchedWorker.reviews = r.data.reviews;
        }
        setWorker(fetchedWorker);
      })
      .catch(() => {
        // If backend fails (e.g. mock ID), fallback to the local mock data
        if (DEMO_WORKERS[id]) {
          setWorker(DEMO_WORKERS[id]);
        }
      });
  }, [id]);


  const handleBook = () => {
    if (!isLoggedIn) return navigate('/login');
    if (!form.service || !form.date || !form.address)
      return toast.error('Fill in all booking details');
    const targetId = worker.user?._id || worker.user || worker._id;
    navigate(`/book/${targetId}`, { state: { worker, form } });
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="pt-16">
        {/* Hero */}
        <div className="worker-profile-hero">
          <div className="worker-profile-avatar">👨‍🔧</div>
          <div>
            <h1 className="worker-profile-name">
              {worker.user?.name}
            </h1>
            <p className="worker-profile-meta">
              {worker.skills?.join(' · ')} · {worker.experience} yrs experience
            </p>
            <div className="worker-profile-skills-row">
              {worker.skills?.map(s => (
                <span key={s} className="worker-profile-skill-badge">{s}</span>
              ))}
            </div>
          </div>
          <div className="worker-profile-stats-grid">
            {[
              [worker.rating?.average,'Rating'],
              [worker.rating?.count,'Reviews'],
              [worker.isAvailable?'Open':'Busy','Status'],
            ].map(([v,l]) => (
              <div key={l} className="worker-profile-stat-box">
                <div className="worker-profile-stat-val">{v}</div>
                <div className="worker-profile-stat-label">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="worker-profile-content-grid">
          {/* Left */}
          <div>
            <h2 className="worker-profile-section-title">About</h2>
            <p className="worker-profile-bio">{worker.bio}</p>

            <h2 className="worker-profile-section-title">Skills & services</h2>
            <div className="worker-profile-services-row">
              {worker.skills?.map(s => (
                <span key={s} className="worker-profile-service-badge">{s}</span>
              ))}
            </div>

            <h2 className="worker-profile-section-title">
              Reviews ({worker.rating?.count})
            </h2>
            <div className="worker-profile-reviews">
              {(worker.reviews || []).map(r => (
                <div key={r._id} className="review-card">
                  <div className="review-header">
                    <span className="review-name">{r.user?.name}</span>
                    <span className="review-date">{new Date(r.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>
                  </div>
                  <Stars n={r.rating} />
                  <p className="review-comment">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Booking card */}
          <div className="worker-profile-booking-card">
            <h3 className="booking-card-title">Book {worker.user?.name?.split(' ')[0]}</h3>
            <div className="booking-card-price">
              ₹{worker.hourlyRate} <span className="booking-card-price-label">starting / visit</span>
            </div>
            {worker.isAvailable && (
              <div className="booking-availability-badge">
                <span className="booking-pulse-dot" />Available today
              </div>
            )}
            <div className="booking-form">
              {[
                ['Service needed','select',['Wiring','Panel upgrade','AC installation','Emergency repair','Other']],
                ['Date & time','datetime-local',null],
                ['Your address','text',null],
              ].map(([label, type, opts]) => (
                <div key={label}>
                  <label className="input-label">{label}</label>
                  {opts ? (
                    <select className="input-field" value={form.service} onChange={set('service')}>
                      <option value="">Select a service...</option>
                      {opts.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : type === 'datetime-local' ? (
                    <input className="input-field" type="datetime-local" defaultValue={tomorrow()} onChange={set('date')} />
                  ) : (
                    <input className="input-field" type="text" placeholder="Full address" onChange={set('address')} />
                  )}
                </div>
              ))}
              <div>
                <label className="input-label">Details (optional)</label>
                <textarea className="input-field textarea-sm" placeholder="Describe the issue..." onChange={set('note')} />
              </div>
            </div>
            <button onClick={handleBook} className="btn-primary auth-submit-btn">Request booking →</button>
            <p className="booking-secure-text">You won't be charged until the job is done.</p>
            <div className="booking-guarantees">
              {['✅ Verified & background-checked','🔒 Secure UPI / card payment','⭐ Satisfaction guarantee','📞 24/7 support'].map(p => (
                <div key={p} className="booking-guarantee-item">{p}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}