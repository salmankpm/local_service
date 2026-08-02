import { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { BOOKING_STATUS } from '../../utils/constants';
import { FiSearch, FiDownload, FiEye } from 'react-icons/fi';
import './AdminPages.css';

const DEMO = [
  { _id:'b1', user:{name:'Priya Nair'}, worker:{name:'Rajan K.'}, service:'Electrical repair', scheduledAt:'2024-01-20T10:00', status:'completed', amount:350, isPaid:true  },
  { _id:'b2', user:{name:'Anil Kumar'}, worker:{name:'Suresh P.'}, service:'Plumbing fix',    scheduledAt:'2024-01-21T14:00', status:'in-progress',amount:280, isPaid:true  },
  { _id:'b3', user:{name:'Sana Fathima'}, worker:{name:'Anitha M.'}, service:'Maths tuition', scheduledAt:'2024-01-22T09:00', status:'accepted',   amount:500, isPaid:false },
  { _id:'b4', user:{name:'Rahul M.'},  worker:{name:'Meera S.'}, service:'Beauty service',    scheduledAt:'2024-01-23T11:00', status:'pending',    amount:600, isPaid:false },
  { _id:'b5', user:{name:'Divya R.'},  worker:{name:'Arun C.'}, service:'Carpentry work',     scheduledAt:'2024-01-19T13:00', status:'cancelled',  amount:400, isPaid:false },
  { _id:'b6', user:{name:'Manu T.'},   worker:{name:'Rajan K.'}, service:'AC installation',   scheduledAt:'2024-01-18T10:00', status:'completed',  amount:700, isPaid:true  },
];

const STATUS_FILTERS = ['all', 'pending', 'accepted', 'in-progress', 'completed', 'cancelled'];

export default function AdminBookings() {
  const [bookings,    setBookings]    = useState(DEMO);
  const [filtered,    setFiltered]    = useState(DEMO);
  const [search,      setSearch]      = useState('');
  const [statusFilter,setStatusFilter]= useState('all');
  const [selected,    setSelected]    = useState(null);

  useEffect(() => {
    bookingService.getAll().then(r => { 
      const b = r.data?.bookings || [];
      setBookings(b); 
      setFiltered(b); 
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let list = bookings;
    if (statusFilter !== 'all') list = list.filter(b => b.status === statusFilter);
    if (search) list = list.filter(b =>
      b.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.worker?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.service?.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(list);
  }, [search, statusFilter, bookings]);

  const totalRevenue  = bookings.filter(b => b.isPaid).reduce((s, b) => s + (b.amount * 0.15), 0);
  const completedCount= bookings.filter(b => b.status === 'completed').length;

  return (
    <div className="cc-admin-content pt-8">
      <div className="admin-container-wide">
        {/* Header */}
        <div className="mb-8" style={{ marginTop: '32px' }}>
          <div className="section-tag">Admin panel</div>
          <h1 className="admin-page-title">All Bookings</h1>
          <p className="admin-page-subtitle">Monitor, filter, and manage every booking on the platform.</p>
        </div>

        {/* Stats row */}
        <div className="admin-stats-row">
          {[
            { label:'Total bookings', value: bookings.length,                      color:'bg-ink text-cream'    },
            { label:'Completed',      value: completedCount,                         color:'bg-forest text-cream' },
            { label:'Platform revenue',value:`₹${totalRevenue.toLocaleString()}`,   color:'bg-accent text-cream' },
            { label:'Pending action', value: bookings.filter(b=>b.status==='pending').length, color:'bg-gold text-ink' },
          ].map(({ label, value, color }) => (
            <div key={label} className={`admin-stat-box ${color}`}>
              <div className="admin-stat-box-val">{value}</div>
              <div className="admin-stat-box-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="admin-filters-bar">
          <div className="admin-search-box">
            <FiSearch size={14} className="text-muted" />
            <input
              className="admin-search-input"
              placeholder="Search user, worker, service..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="admin-filter-pills">
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`admin-filter-pill ${statusFilter === s ? 'active' : ''}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button className="admin-export-btn">
            <FiDownload size={14} /> Export CSV
          </button>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                {['User','Worker','Service','Date','Status','Amount','Paid','Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => {
                const st = BOOKING_STATUS[b.status] || {};
                return (
                  <tr key={b._id} className={i % 2 !== 0 ? 'striped' : ''}>
                    <td className="font-medium">{b.user?.name || '—'}</td>
                    <td className="text-muted">{b.worker?.name || '—'}</td>
                    <td>{b.service}</td>
                    <td className="text-muted text-xs">
                      {b.scheduledAt ? new Date(b.scheduledAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${st.color || 'bg-gray-100'}`}>
                        {st.label || b.status}
                      </span>
                    </td>
                    <td className="font-display font-bold">₹{b.amount}</td>
                    <td>
                      <span className={`status-badge ${b.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {b.isPaid ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => setSelected(b)} className="btn-ghost btn-sm">
                        <FiEye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center text-muted py-12">No bookings found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Detail modal */}
        {selected && (
          <div className="modal-overlay" onClick={() => setSelected(null)}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <h2 className="modal-title">Booking Detail</h2>
              {[
                ['Booking ID', selected._id],
                ['User',       selected.user?.name],
                ['Worker',     selected.worker?.name],
                ['Service',    selected.service],
                ['Status',     selected.status],
                ['Amount',     `₹${selected.amount}`],
                ['Commission', `₹${Math.round(selected.amount * 0.15)} (15%)`],
                ['Paid',       selected.isPaid ? 'Yes ✅' : 'No ❌'],
              ].map(([k, v]) => (
                <div key={k} className="modal-row">
                  <span className="modal-row-key">{k}</span>
                  <span className="modal-row-val">{v}</span>
                </div>
              ))}
              <button onClick={() => setSelected(null)} className="btn-primary w-full" style={{marginTop:'24px'}}>Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}