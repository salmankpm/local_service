import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { workerService } from '../../services/workerService';
import { FiPlus, FiX, FiSearch, FiCheck, FiShield, FiBriefcase, FiAlertCircle } from 'react-icons/fi';
import customSwal from '../../utils/swal';
import './AdminPages.css';

export default function Workers() {
  const [searchParams] = useSearchParams();
  const [workers, setWorkers] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', password: '', skills: '', hourlyRate: '', experience: '', bio: '' });

  const fetchWorkers = () => {
    setLoading(true);
    workerService.getAllAdmin()
      .then(r => setWorkers(r.data.workers || []))
      .catch(() => toast.error('Failed to load workers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWorkers(); }, []);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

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
      setWorkers(ws => ws.map(w => w._id === id ? { ...w, isApproved: true, isSuspended: false } : w));
      toast.success('Worker approved!');
    } catch {
      toast.error('Failed to approve worker');
    }
  };

  const toggleSuspend = async (id, shouldSuspend) => {
    const label = shouldSuspend ? 'Suspend / Reject' : 'Reactivate';
    const result = await customSwal.fire({
      title: `${label} Worker?`,
      text: shouldSuspend
        ? 'This worker will not appear in search results until reactivated.'
        : 'This worker will be reinstated on the marketplace.',
      icon: shouldSuspend ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonText: `Yes, ${label.toLowerCase()}`
    });
    if (!result.isConfirmed) return;
    try {
      const res = await workerService.suspend(id, shouldSuspend);
      const nextSuspended = res.data?.isSuspended ?? shouldSuspend;
      setWorkers(ws => ws.map(w => w._id === id ? { ...w, isSuspended: nextSuspended } : w));
      toast.success(nextSuspended ? 'Worker suspended' : 'Worker reactivated');
    } catch {
      toast.error('Failed to update worker status');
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

  const pendingCount = workers.filter(w => !w.isApproved && !w.isSuspended).length;
  const approvedCount = workers.filter(w => w.isApproved && !w.isSuspended).length;
  const suspendedCount = workers.filter(w => w.isSuspended).length;

  let filtered = tab === 'pending'
    ? workers.filter(w => !w.isApproved && !w.isSuspended)
    : tab === 'approved'
    ? workers.filter(w => w.isApproved && !w.isSuspended)
    : tab === 'suspended'
    ? workers.filter(w => w.isSuspended)
    : workers;

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(w =>
      w.user?.name?.toLowerCase().includes(q) ||
      w.skills?.some(s => s.toLowerCase().includes(q)) ||
      w.user?.phone?.includes(search)
    );
  }

  return (
    <div className="cc-admin-content">
      {/* HEADER */}
      <div className="admin-header flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="section-tag">Verification & Management</div>
          <h1 className="admin-title">Service Providers</h1>
          <p className="admin-subtitle">Review worker qualifications, verify applications, and manage service rosters.</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
        >
          <FiPlus size={16} /> Add Worker
        </button>
      </div>

      {/* STATS OVERVIEW */}
      <div className="admin-stats-row mb-6">
        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Total Enrolled</span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <FiBriefcase size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-ink">{workers.length}</div>
          <div className="text-xs text-muted">Total service profiles</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Verified & Active</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FiShield size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-emerald-600">{approvedCount}</div>
          <div className="text-xs text-muted">Approved for marketplace</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Pending Review</span>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
              <FiAlertCircle size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-amber-700">{pendingCount}</div>
          <div className="text-xs text-muted">Requires verification</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Average Base Rate</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <span className="font-bold text-xs">₹</span>
            </div>
          </div>
          <div className="admin-stat-box-val text-ink">
            ₹{workers.length > 0 ? Math.round(workers.reduce((acc, w) => acc + (w.hourlyRate || 0), 0) / workers.length) : 0}
          </div>
          <div className="text-xs text-muted">Per hour across trades</div>
        </div>
      </div>

      {/* FILTERS & TABS */}
      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <FiSearch size={15} className="text-muted" />
          <input 
            className="admin-search-input" 
            placeholder="Search by worker name, trade, skills..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-muted hover:text-ink text-xs">
              <FiX size={14} />
            </button>
          )}
        </div>

        <div className="admin-filter-pills">
          <button
            onClick={() => setTab('all')}
            className={`admin-filter-pill ${tab === 'all' ? 'active' : ''}`}
          >
            All Providers ({workers.length})
          </button>
          <button
            onClick={() => setTab('approved')}
            className={`admin-filter-pill ${tab === 'approved' ? 'active' : ''}`}
          >
            Verified ({approvedCount})
          </button>
          <button
            onClick={() => setTab('pending')}
            className={`admin-filter-pill ${tab === 'pending' ? 'active' : ''}`}
          >
            Pending Review {pendingCount > 0 && `(${pendingCount})`}
          </button>
          <button
            onClick={() => setTab('suspended')}
            className={`admin-filter-pill ${tab === 'suspended' ? 'active' : ''}`}
          >
            Suspended ({suspendedCount})
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {['Provider', 'Primary Skills', 'Experience', 'Rating', 'Jobs Done', 'Rate/Hr', 'Verification', 'Action'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="text-center py-12 text-muted">
                  <div className="animate-spin text-2xl mb-2 text-emerald-600">⚡</div>
                  Loading provider roster...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-12 text-muted">
                  No service providers found.
                </td>
              </tr>
            ) : (
              filtered.map((w, i) => (
                <tr key={w._id} className={i % 2 !== 0 ? 'striped' : ''}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {w.user?.name ? w.user.name.charAt(0).toUpperCase() : 'W'}
                      </div>
                      <div>
                        <span className="font-semibold text-ink block">{w.user?.name || 'Unknown'}</span>
                        <span className="text-[11px] text-muted">📞 {w.user?.phone || 'No phone'}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {w.skills && w.skills.length > 0 ? (
                        w.skills.map((s, si) => (
                          <span key={si} className="text-[11px] font-semibold bg-gray-100 text-ink px-2 py-0.5 rounded-full">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted text-xs">None listed</span>
                      )}
                    </div>
                  </td>
                  <td className="text-sm font-medium">{w.experience || 0} yrs</td>
                  <td>
                    <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                      ★ {w.rating?.average > 0 ? w.rating.average.toFixed(1) : 'New'}
                    </span>
                  </td>
                  <td className="text-sm text-muted">{w.rating?.count || 0}</td>
                  <td className="font-display font-bold text-sm text-ink">₹{w.hourlyRate || 0}</td>
                  <td>
                    <span className={`status-badge ${
                      w.isSuspended
                        ? 'bg-red-100 text-red-700'
                        : w.isApproved
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {w.isSuspended ? 'Suspended' : w.isApproved ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {w.isSuspended ? (
                        <button
                          onClick={() => w.isApproved ? toggleSuspend(w._id, false) : approve(w._id)}
                          className="btn-primary btn-sm flex items-center gap-1"
                        >
                          <FiCheck size={13} /> Reactivate
                        </button>
                      ) : !w.isApproved ? (
                        <>
                          <button onClick={() => approve(w._id)} className="btn-primary btn-sm flex items-center gap-1">
                            <FiCheck size={13} /> Approve
                          </button>
                          <button onClick={() => toggleSuspend(w._id, true)} className="btn-outline-danger btn-sm">
                            Reject
                          </button>
                        </>
                      ) : (
                        <button onClick={() => toggleSuspend(w._id, true)} className="btn-outline-danger btn-sm">
                          Suspend
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ADD WORKER MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="modal-title m-0">Add Service Provider</h2>
              <button onClick={() => setShowModal(false)} className="text-muted hover:text-ink"><FiX size={20} /></button>
            </div>
            
            <form onSubmit={handleAddWorker} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Full Name</label>
                <div className="admin-search-box">
                  <input required className="admin-search-input" placeholder="e.g. Rajesh Kumar" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Phone Number (Login ID)</label>
                <div className="admin-search-box">
                  <input required className="admin-search-input" placeholder="10-digit mobile number" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Temporary Password</label>
                <div className="admin-search-box">
                  <input required type="password" minLength={6} className="admin-search-input" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Skills (Comma-Separated)</label>
                <div className="admin-search-box">
                  <input required className="admin-search-input" placeholder="e.g. Electrical, AC Repair, Plumbing" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Hourly Rate (₹)</label>
                  <div className="admin-search-box">
                    <input required type="number" min="0" className="admin-search-input" placeholder="350" value={form.hourlyRate} onChange={e => setForm({...form, hourlyRate: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Experience (Years)</label>
                  <div className="admin-search-box">
                    <input required type="number" min="0" className="admin-search-input" placeholder="5" value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-wider mb-1 block">Bio & Specialization</label>
                <textarea 
                  className="w-full p-3 rounded-lg border border-black/10 text-sm outline-none focus:border-emerald-500" 
                  rows="3" 
                  placeholder="Professional background, certifications, or trade notes..." 
                  value={form.bio} 
                  onChange={e => setForm({...form, bio: e.target.value})}
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button type="submit" className="flex-1 btn-primary py-3">
                  Create Provider Account
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost px-6 py-3">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
