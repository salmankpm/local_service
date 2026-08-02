import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { workerService } from '../../services/workerService';
import { FiPlus, FiX } from 'react-icons/fi';
import customSwal from '../../utils/swal';
import './AdminPages.css';

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', password: '', skills: '', hourlyRate: '', experience: '', bio: '' });

  const fetchWorkers = () => {
    setLoading(true);
    // Passing no params fetches all workers (workerController handles pagination, but for admin we can just get them)
    workerService.search({})
      .then(r => setWorkers(r.data.workers || []))
      .catch(() => toast.error('Failed to load workers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWorkers(); }, []);

  const approve = async (id) => {
    const result = await customSwal.fire({
      title: 'Approve Worker?',
      text: 'Are you sure you want to approve this worker?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, approve'
    });
    if (!result.isConfirmed) return;
    try {
      await workerService.approve(id);
      setWorkers(ws => ws.map(w => w._id === id ? { ...w, isApproved: true } : w));
      toast.success('Worker approved!');
    } catch {
      toast.error('Failed to approve worker');
    }
  };

  const suspend = async (id) => {
    const result = await customSwal.fire({
      title: 'Suspend Worker?',
      text: 'Are you sure you want to suspend this worker?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, suspend'
    });
    if (!result.isConfirmed) return;
    try {
      await workerService.suspend(id);
      setWorkers(ws => ws.map(w => w._id === id ? { ...w, isApproved: false } : w));
      toast('Worker suspended');
    } catch {
      toast.error('Failed to suspend worker');
    }
  };

  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      await workerService.adminCreate(form);
      toast.success('Worker created successfully!');
      setShowModal(false);
      setForm({ name: '', phone: '', password: '', skills: '', hourlyRate: '', experience: '', bio: '' });
      fetchWorkers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create worker');
    }
  };

  const filtered = tab === 'pending'
    ? workers.filter(w => !w.isApproved)
    : tab === 'approved'
    ? workers.filter(w => w.isApproved)
    : workers;

  return (
    <div className="cc-admin-content pt-8">
      <div className="admin-header flex justify-between items-end" style={{ marginTop: '32px' }}>
        <div>
          <h1 className="admin-title">Workers</h1>
          <p className="admin-subtitle">Approve and manage service providers</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiPlus /> Add Worker
        </button>
      </div>

      <div className="admin-tabs">
        {['all','approved','pending'].map(t => (
          <button key={t} onClick={() => setTab(t)}
                  className={`admin-tab-btn ${tab===t ? 'active' : ''}`}>
            {t} {t==='pending' && workers.filter(w=>!w.isApproved).length > 0 &&
              <span className="ml-1 bg-accent text-white text-[10px] rounded-full px-1.5 py-0.5">
                {workers.filter(w=>!w.isApproved).length}
              </span>}
          </button>
        ))}
      </div>

      <div className="admin-content" style={{paddingTop: '20px'}}>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                {['Worker','Skills','Exp','Rating','Jobs','Rate','Status','Action'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="text-center py-8">Loading workers...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-8">No workers found.</td></tr>
              ) : (
                filtered.map(w => (
                  <tr key={w._id}>
                    <td className="font-medium">{w.user?.name || 'Unknown'}</td>
                    <td className="text-muted">{w.skills?.join(', ') || 'None'}</td>
                    <td>{w.experience || 0}yr</td>
                    <td>{w.rating?.average > 0 ? `${w.rating.average}★` : '—'}</td>
                    <td>{w.rating?.count || 0}</td>
                    <td>₹{w.hourlyRate || 0}</td>
                    <td>
                      <span className={`status-badge ${
                        w.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>{w.isApproved ? 'Approved' : 'Pending'}</span>
                    </td>
                    <td className="flex gap-2">
                      {!w.isApproved
                        ? <button onClick={() => approve(w._id)} className="btn-primary btn-sm">Approve</button>
                        : <button onClick={() => suspend(w._id)} className="btn-danger btn-sm">Suspend</button>
                      }
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="modal-title m-0">Add New Worker</h2>
              <button onClick={() => setShowModal(false)} className="text-muted hover:text-ink"><FiX size={24} /></button>
            </div>
            
            <form onSubmit={handleAddWorker} className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Full Name</label>
                <input required className="admin-search-input w-full" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Phone Number (Login ID)</label>
                <input required className="admin-search-input w-full" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Temporary Password</label>
                <input required type="password" className="admin-search-input w-full" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Skills (comma separated)</label>
                <input required className="admin-search-input w-full" placeholder="e.g. Electrical, Plumbing" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-1 block">Hourly Rate (₹)</label>
                  <input required type="number" className="admin-search-input w-full" value={form.hourlyRate} onChange={e => setForm({...form, hourlyRate: e.target.value})} />
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium mb-1 block">Experience (Years)</label>
                  <input required type="number" className="admin-search-input w-full" value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Bio / Description</label>
                <textarea className="admin-search-input w-full" rows="3" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})}></textarea>
              </div>
              <button type="submit" className="btn-primary w-full mt-2" style={{ padding: '12px' }}>
                Create Worker
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}