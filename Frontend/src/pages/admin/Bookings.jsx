import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { BOOKING_STATUS } from '../../utils/constants';
import { FiSearch, FiDownload, FiEye, FiX, FiCalendar, FiCheckCircle, FiDollarSign, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './AdminPages.css';

const STATUS_FILTERS = ['all', 'pending', 'accepted', 'in-progress', 'completed', 'cancelled'];

export default function AdminBookings() {
  const [searchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    bookingService.getAllAdmin({ limit: 100 })
      .then(r => {
        const b = r.data?.bookings || [];
        setBookings(b);
        setFiltered(b);
      })
      .catch(() => {
        toast.error('Failed to load bookings');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    let list = bookings;
    if (statusFilter !== 'all') list = list.filter(b => b.status === statusFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(b =>
        b.user?.name?.toLowerCase().includes(q) ||
        b.worker?.name?.toLowerCase().includes(q) ||
        b.service?.toLowerCase().includes(q)
      );
    }
    setFiltered(list);
  }, [search, statusFilter, bookings]);

  const totalRevenue = bookings.filter(b => b.isPaid).reduce((s, b) => s + ((b.amount || 0) * 0.15), 0);
  const completedCount = bookings.filter(b => b.status === 'completed').length;
  const pendingCount = bookings.filter(b => b.status === 'pending').length;

  const escapeCsvCell = (val) => {
    const str = String(val ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      toast.error('No bookings to export');
      return;
    }
    const headers = ['Booking ID', 'User', 'Worker', 'Service', 'Date', 'Status', 'Amount', 'Paid'];
    const rows = filtered.map(b => [
      b._id,
      b.user?.name || '',
      b.worker?.name || '',
      b.service || '',
      b.scheduledAt || '',
      b.status || '',
      b.amount || 0,
      b.isPaid ? 'Yes' : 'No'
    ].map(escapeCsvCell).join(','));

    const csvString = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sewa_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Bookings exported to CSV');
  };

  return (
    <div className="cc-admin-content">
      {/* HEADER */}
      <div className="admin-header flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="section-tag">Operations Console</div>
          <h1 className="admin-page-title">Service Bookings</h1>
          <p className="admin-page-subtitle">Monitor service requests, booking progression, payouts, and completion statuses.</p>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="admin-stats-row mb-6">
        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Total Bookings</span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <FiCalendar size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-ink">{bookings.length}</div>
          <div className="text-xs text-muted">All-time booking orders</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Completed Jobs</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FiCheckCircle size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-emerald-600">{completedCount}</div>
          <div className="text-xs text-muted">Successfully fulfilled</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Platform Revenue</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FiDollarSign size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-emerald-600">₹{Math.round(totalRevenue).toLocaleString()}</div>
          <div className="text-xs text-muted">15% platform commission</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Pending Action</span>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
              <FiClock size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-amber-700">{pendingCount}</div>
          <div className="text-xs text-muted">Awaiting worker dispatch</div>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <FiSearch size={15} className="text-muted" />
          <input
            className="admin-search-input"
            placeholder="Search customer, provider, service..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-muted hover:text-ink text-xs">
              <FiX size={14} />
            </button>
          )}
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

        <button onClick={handleExportCSV} className="admin-export-btn">
          <FiDownload size={14} /> Export CSV
        </button>
      </div>

      {/* TABLE */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {['Customer', 'Provider', 'Service', 'Scheduled Date', 'Status', 'Order Amount', 'Payment', 'Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center text-muted py-12">
                  <div className="animate-spin text-2xl mb-2 text-emerald-600">⚡</div>
                  Loading booking records...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center text-muted py-12">
                  No bookings matching filter criteria.
                </td>
              </tr>
            ) : (
              filtered.map((b, i) => {
                const st = BOOKING_STATUS[b.status] || {};
                return (
                  <tr key={b._id} className={i % 2 !== 0 ? 'striped' : ''}>
                    <td className="font-semibold text-ink text-sm">{b.user?.name || 'Customer'}</td>
                    <td className="text-muted text-sm">{b.worker?.name || 'Unassigned'}</td>
                    <td className="text-sm font-medium">{b.service}</td>
                    <td className="text-muted text-xs">
                      {b.scheduledAt ? new Date(b.scheduledAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${st.color || 'bg-gray-100 text-gray-700'}`}>
                        {st.label || b.status}
                      </span>
                    </td>
                    <td className="font-display font-bold text-sm text-ink">₹{b.amount || 0}</td>
                    <td>
                      <span className={`status-badge ${b.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {b.isPaid ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setSelected(b)}
                        className="btn-ghost btn-sm p-1.5"
                        title="Inspect Booking Details"
                      >
                        <FiEye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* DETAIL MODAL */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="modal-title m-0">Booking Information</h2>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-ink">
                <FiX size={20} />
              </button>
            </div>

            {[
              ['Booking ID', selected._id],
              ['Customer', selected.user?.name || '—'],
              ['Provider', selected.worker?.name || 'Unassigned'],
              ['Service', selected.service],
              ['Scheduled For', selected.scheduledAt ? new Date(selected.scheduledAt).toLocaleString('en-IN') : 'Immediate'],
              ['Status', selected.status],
              ['Gross Amount', `₹${selected.amount || 0}`],
              ['Platform Cut (15%)', `₹${Math.round((selected.amount || 0) * 0.15)}`],
              ['Provider Payout', `₹${(selected.amount || 0) - Math.round((selected.amount || 0) * 0.15)}`],
              ['Payment Status', selected.isPaid ? 'Paid Online ✅' : 'Pending / Cash on Delivery ⏳'],
            ].map(([k, v]) => (
              <div key={k} className="modal-row">
                <span className="modal-row-key">{k}</span>
                <span className="modal-row-val">{v}</span>
              </div>
            ))}

            <button
              onClick={() => setSelected(null)}
              className="btn-primary w-full mt-6 py-2.5"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
