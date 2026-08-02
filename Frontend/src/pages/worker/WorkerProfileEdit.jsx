import { useState } from 'react';
import Navbar from '../../components/Navbar';
import { workerService } from '../../services/workerService';
import { useAuth } from '../../context/AuthContext';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import toast from 'react-hot-toast';
import './WorkerPages.css';

export default function WorkerProfileEdit() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    bio: '', experience: '', hourlyRate: '', skills: [], isAvailable: true,
  });
  const [loading, setLoading] = useState(false);
  const set = k => e => setForm(f => ({...f, [k]: e.target.value}));

  const toggleSkill = (label) => {
    setForm(f => ({
      ...f,
      skills: f.skills.includes(label)
        ? f.skills.filter(s => s !== label)
        : [...f.skills, label],
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await workerService.register(form);
      toast.success('Profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper-cream">
      <Navbar />
      <div className="worker-edit-container">
        <h1 className="worker-edit-title">Edit worker profile</h1>
        <p className="worker-edit-subtitle">Keep your profile updated to get more bookings.</p>

        <div className="worker-edit-card">
          {/* Bio */}
          <div>
            <label className="input-label">Bio</label>
            <textarea className="input-field resize-none h-28" placeholder="Tell customers about yourself and your experience..."
                      value={form.bio} onChange={set('bio')} />
          </div>

          {/* Skills */}
          <div>
            <label className="input-label" style={{marginBottom:'12px'}}>Skills / Services offered</label>
            <div className="flex flex-wrap gap-2">
              {SERVICE_CATEGORIES.map(s => (
                <button key={s.id} type="button" onClick={() => toggleSkill(s.label)}
                        className={`search-chip ${form.skills.includes(s.label) ? 'active' : ''}`}>
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Experience & rate */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Experience (years)</label>
              <input className="input-field" type="number" min="0" placeholder="e.g. 5" value={form.experience} onChange={set('experience')} />
            </div>
            <div>
              <label className="input-label">Hourly rate (₹)</label>
              <input className="input-field" type="number" min="0" placeholder="e.g. 350" value={form.hourlyRate} onChange={set('hourlyRate')} />
            </div>
          </div>

          {/* Availability toggle */}
          <div className="flex items-center justify-between py-3 border-t border-ink/8">
            <div>
              <div className="font-medium text-sm">Available for bookings</div>
              <div className="text-xs text-muted">Toggle off when you're not taking new jobs</div>
            </div>
            <button
              onClick={() => setForm(f => ({...f, isAvailable: !f.isAvailable}))}
              className={`toggle-switch ${form.isAvailable ? 'on' : 'off-dark'}`}
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <button onClick={handleSave} disabled={loading} className="btn-primary py-3.5 disabled:opacity-60">
            {loading ? 'Saving...' : 'Save profile →'}
          </button>
        </div>
      </div>
    </div>
  );
}