import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiUsers,
  FiBriefcase,
  FiCalendar,
  FiDollarSign,
  FiTrendingUp,
  FiRefreshCw,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiArrowRight,
  FiEye,
  FiCheck,
  FiX,
  FiShield,
  FiActivity,
  FiUserCheck,
} from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import { workerService } from '../../services/workerService';
import { BOOKING_STATUS } from '../../utils/constants';
import customSwal from '../../utils/swal';
import './AdminPages.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [activeChartTab, setActiveChartTab] = useState('both'); // 'both', 'users', 'bookings'

  const loadStats = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await adminService.getStats();
      if (res.data?.success) {
        setStats(res.data.stats);
        setLastUpdated(new Date());
        if (isManual) toast.success('Dashboard data refreshed');
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      toast.error('Failed to fetch dashboard metrics');
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
    // Auto-refresh every 30 seconds for live updates
    const interval = setInterval(() => loadStats(), 30000);
    return () => clearInterval(interval);
  }, []);

  const handleApproveWorker = async (workerId, workerName) => {
    const result = await customSwal.fire({
      title: 'Approve Provider?',
      text: `Are you sure you want to approve ${workerName || 'this worker'}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, approve',
    });
    if (!result.isConfirmed) return;

    try {
      await workerService.approve(workerId);
      toast.success(`${workerName || 'Worker'} approved successfully!`);
      loadStats();
    } catch (err) {
      toast.error('Failed to approve worker');
    }
  };

  const handleRejectWorker = async (workerId, workerName) => {
    const result = await customSwal.fire({
      title: 'Reject Application?',
      text: `Are you sure you want to reject/suspend ${workerName || 'this worker'}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, reject',
    });
    if (!result.isConfirmed) return;

    try {
      await workerService.suspend(workerId, true);
      toast('Worker application rejected');
      loadStats();
    } catch (err) {
      toast.error('Failed to update worker status');
    }
  };

  if (loading && !stats) {
    return (
      <div className="cc-admin-content pt-8 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin text-4xl mb-4 text-emerald-600">⚡</div>
        <p className="text-muted font-medium">Loading live admin analytics...</p>
      </div>
    );
  }

  const {
    users = { total: 0, customers: 0, workers: 0 },
    workers = { total: 0, approved: 0, pending: 0 },
    bookings = { total: 0, completed: 0, pending: 0, inProgress: 0, cancelled: 0 },
    financial = { totalVolume: 0, totalRevenue: 0, totalWorkerPay: 0 },
    bookingsByService = [],
    timeline = [],
    recentBookings = [],
    recentUsers = [],
    pendingWorkers = [],
  } = stats || {};

  // Compute highest timeline values for SVG scaling
  const maxTimelineVal = Math.max(
    ...timeline.map((t) => Math.max(t.users, t.bookings)),
    5
  );

  return (
    <section className="cc-admin-content">
      {/* HEADER WITH CONTROLS */}
      <div className="admin-header flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="section-tag flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Management Portal
          </div>
          <h1 className="admin-page-title">Executive Dashboard</h1>
          <p className="admin-page-subtitle">
            Real-time platform metrics, transactions, and service fulfillment status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-black/5 shadow-xs">
            <FiClock size={12} />
            Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <button
            onClick={() => loadStats(true)}
            disabled={refreshing}
            className="btn-outline-primary flex items-center gap-2 text-sm px-4 py-2"
          >
            <FiRefreshCw className={refreshing ? 'animate-spin' : ''} size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* DYNAMIC TOP STATS ROW */}
      <div className="cc-admin-stats-row mb-8">
        {/* Total Users */}
        <div className="cc-admin-stat-card dynamic-card cursor-pointer" onClick={() => navigate('/admin/users')}>
          <div className="cc-stat-info">
            <div className="flex items-center justify-between">
              <span className="cc-stat-label">Total Users</span>
              <span className="stat-pill bg-blue-50 text-blue-700">
                {users.customers} customers
              </span>
            </div>
            <span className="cc-stat-value font-display">{(users.total ?? 0).toLocaleString()}</span>
            <span className="text-xs text-muted flex items-center gap-1">
              <FiTrendingUp className="text-emerald-500" /> Active Platform Accounts
            </span>
          </div>
          <div className="cc-stat-icon bg-blue-50 text-blue-600">
            <FiUsers />
          </div>
        </div>

        {/* Verified Workers */}
        <div className="cc-admin-stat-card dynamic-card cursor-pointer" onClick={() => navigate('/admin/workers')}>
          <div className="cc-stat-info">
            <div className="flex items-center justify-between">
              <span className="cc-stat-label">Service Providers</span>
              {workers.pending > 0 ? (
                <span className="stat-pill bg-amber-50 text-amber-700 animate-pulse font-semibold">
                  {workers.pending} Pending
                </span>
              ) : (
                <span className="stat-pill bg-emerald-50 text-emerald-700">
                  {workers.approved} Verified
                </span>
              )}
            </div>
            <span className="cc-stat-value font-display">{(workers.total ?? 0).toLocaleString()}</span>
            <span className="text-xs text-muted flex items-center gap-1">
              <FiShield className="text-emerald-600" /> {workers.approved} active on marketplace
            </span>
          </div>
          <div className="cc-stat-icon bg-emerald-50 text-emerald-600">
            <FiBriefcase />
          </div>
        </div>

        {/* Total Bookings */}
        <div className="cc-admin-stat-card dynamic-card cursor-pointer" onClick={() => navigate('/admin/bookings')}>
          <div className="cc-stat-info">
            <div className="flex items-center justify-between">
              <span className="cc-stat-label">Total Bookings</span>
              <span className="stat-pill bg-purple-50 text-purple-700">
                {bookings.completed} Done
              </span>
            </div>
            <span className="cc-stat-value font-display">{(bookings.total ?? 0).toLocaleString()}</span>
            <span className="text-xs text-muted flex items-center gap-1">
              <FiClock className="text-amber-500" /> {bookings.pending + bookings.inProgress} active / in-flight
            </span>
          </div>
          <div className="cc-stat-icon bg-purple-50 text-purple-600">
            <FiCalendar />
          </div>
        </div>

        {/* Platform Revenue */}
        <div className="cc-admin-stat-card dynamic-card">
          <div className="cc-stat-info">
            <div className="flex items-center justify-between">
              <span className="cc-stat-label">Platform Revenue (15%)</span>
              <span className="stat-pill bg-emerald-50 text-emerald-700 font-semibold">
                Net Earned
              </span>
            </div>
            <span className="cc-stat-value font-display text-emerald-600">
              ₹{(financial.totalRevenue ?? 0).toLocaleString()}
            </span>
            <span className="text-xs text-muted">
              ₹{(financial.totalVolume ?? 0).toLocaleString()} total gross volume
            </span>
          </div>
          <div className="cc-stat-icon bg-emerald-50 text-emerald-600">
            <FiDollarSign />
          </div>
        </div>
      </div>

      {/* CHARTS & ANALYTICS GRID */}
      <div className="cc-charts-grid mb-8">
        {/* 7-DAY ACTIVITY TIMELINE CHART */}
        <div className="cc-chart-card">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
            <div>
              <h3 className="cc-chart-header mb-1">Platform Activity Trend</h3>
              <p className="text-xs text-muted">Daily registrations & bookings over the past 7 days</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveChartTab('both')}
                className={`text-xs px-2.5 py-1 rounded-full font-medium transition ${
                  activeChartTab === 'both' ? 'bg-ink text-white' : 'bg-gray-100 text-muted hover:text-ink'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveChartTab('users')}
                className={`text-xs px-2.5 py-1 rounded-full font-medium transition flex items-center gap-1 ${
                  activeChartTab === 'users' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-blue-400"></span> Users
              </button>
              <button
                onClick={() => setActiveChartTab('bookings')}
                className={`text-xs px-2.5 py-1 rounded-full font-medium transition flex items-center gap-1 ${
                  activeChartTab === 'bookings' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Bookings
              </button>
            </div>
          </div>

          {/* Dynamic SVG / Bar Graph */}
          <div className="dynamic-timeline-chart">
            <div className="timeline-bars-container">
              {timeline.map((item, idx) => {
                const userHeight = Math.max((item.users / maxTimelineVal) * 100, item.users > 0 ? 12 : 2);
                const bookingHeight = Math.max((item.bookings / maxTimelineVal) * 100, item.bookings > 0 ? 12 : 2);

                return (
                  <div key={idx} className="timeline-column group">
                    {/* Tooltip */}
                    <div className="timeline-tooltip">
                      <span className="font-semibold text-xs block mb-1">{item.date}</span>
                      <span className="text-[11px] text-blue-400 block">👥 New Users: {item.users}</span>
                      <span className="text-[11px] text-emerald-400 block">📅 Bookings: {item.bookings}</span>
                    </div>

                    <div className="bars-pair">
                      {(activeChartTab === 'both' || activeChartTab === 'users') && (
                        <div
                          className="chart-bar bar-users"
                          style={{ height: `${userHeight}%` }}
                          title={`Users: ${item.users}`}
                        >
                          {item.users > 0 && <span className="bar-val">{item.users}</span>}
                        </div>
                      )}
                      {(activeChartTab === 'both' || activeChartTab === 'bookings') && (
                        <div
                          className="chart-bar bar-bookings"
                          style={{ height: `${bookingHeight}%` }}
                          title={`Bookings: ${item.bookings}`}
                        >
                          {item.bookings > 0 && <span className="bar-val">{item.bookings}</span>}
                        </div>
                      )}
                    </div>
                    <span className="timeline-day-label">{item.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted pt-4 border-t border-black/5 mt-4">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-blue-500 inline-block"></span> New Registrations
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span> Service Bookings
              </span>
            </div>
            <span>Auto-synced with live MongoDB</span>
          </div>
        </div>

        {/* SERVICE CATEGORY DISTRIBUTION */}
        <div className="cc-chart-card flex flex-col justify-between">
          <div>
            <h3 className="cc-chart-header mb-1">Service Breakdown</h3>
            <p className="text-xs text-muted mb-4">Bookings categorized by profession</p>

            {bookingsByService.length === 0 ? (
              <div className="text-center py-10 text-muted">
                <div className="text-3xl mb-2">📊</div>
                <p className="text-sm font-medium">No booking categories recorded yet</p>
                <p className="text-xs text-muted mt-1">Categories appear as users create bookings</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {bookingsByService.map((cat, idx) => {
                  const pct = bookings.total > 0 ? Math.round((cat.count / bookings.total) * 100) : 0;
                  return (
                    <div key={idx} className="category-metric-row">
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-ink">{cat._id || 'General'}</span>
                        <span className="text-muted">
                          {cat.count} bookings ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-black/5">
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="bg-emerald-50 p-2.5 rounded-lg">
                <div className="font-bold text-emerald-700 text-sm">{bookings.completed}</div>
                <div className="text-emerald-600 text-[11px]">Completed</div>
              </div>
              <div className="bg-amber-50 p-2.5 rounded-lg">
                <div className="font-bold text-amber-700 text-sm">{bookings.pending}</div>
                <div className="text-amber-600 text-[11px]">Pending</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PENDING APPROVALS SECTION (ACTIONABLE) */}
      {pendingWorkers.length > 0 && (
        <div className="mb-8 bg-amber-50/50 border border-amber-200/80 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-amber-100 text-amber-800 rounded-lg">
                <FiAlertCircle size={18} />
              </span>
              <div>
                <h3 className="font-bold text-ink text-base">Pending Worker Approvals ({pendingWorkers.length})</h3>
                <p className="text-xs text-muted">Review credentials and approve new service providers</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/admin/workers')}
              className="text-xs font-semibold text-amber-800 hover:underline flex items-center gap-1"
            >
              View all in Workers tab <FiArrowRight />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingWorkers.map((pw) => (
              <div key={pw._id} className="bg-white p-4 rounded-xl border border-amber-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-ink text-sm">{pw.user?.name || 'New Worker'}</span>
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      ₹{pw.hourlyRate || 0}/hr
                    </span>
                  </div>
                  <p className="text-xs text-muted mb-1">
                    📞 {pw.user?.phone || 'No phone'} | 📧 {pw.user?.email || 'No email'}
                  </p>
                  <p className="text-xs font-medium text-ink/80 mb-3">
                    🛠️ {pw.skills?.join(', ') || 'No skills listed'} ({pw.experience || 0} yrs exp)
                  </p>
                </div>

                <div className="flex gap-2 pt-2 border-t border-black/5">
                  <button
                    onClick={() => handleApproveWorker(pw._id, pw.user?.name)}
                    className="flex-1 btn-primary btn-sm flex items-center justify-center gap-1 py-1.5 text-xs"
                  >
                    <FiCheck size={14} /> Approve
                  </button>
                  <button
                    onClick={() => handleRejectWorker(pw._id, pw.user?.name)}
                    className="btn-ghost btn-sm text-red-600 hover:bg-red-50 py-1.5 text-xs"
                  >
                    <FiX size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RECENT LIVE FEEDS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RECENT BOOKINGS (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-black/5 shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-ink text-base">Recent Service Bookings</h3>
              <p className="text-xs text-muted">Latest live bookings across all categories</p>
            </div>
            <button
              onClick={() => navigate('/admin/bookings')}
              className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
            >
              All Bookings <FiArrowRight />
            </button>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {['Customer', 'Provider', 'Service', 'Amount', 'Status', 'View'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-muted text-sm">
                      No bookings recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => {
                    const st = BOOKING_STATUS[b.status] || {};
                    return (
                      <tr key={b._id}>
                        <td className="font-medium text-sm">{b.user?.name || 'Customer'}</td>
                        <td className="text-muted text-xs">{b.worker?.name || 'Unassigned'}</td>
                        <td className="text-xs font-semibold">{b.service}</td>
                        <td className="font-display font-bold text-xs">₹{b.amount}</td>
                        <td>
                          <span className={`status-badge text-[11px] ${st.color || 'bg-gray-100'}`}>
                            {st.label || b.status}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="btn-ghost btn-sm p-1.5"
                            title="View Booking Detail"
                          >
                            <FiEye size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RECENT USER REGISTRATIONS (1 Col) */}
        <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-bold text-ink text-base">New Users</h3>
                <p className="text-xs text-muted">Latest members who joined</p>
              </div>
              <button
                onClick={() => navigate('/admin/users')}
                className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
              >
                All Users <FiArrowRight />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {recentUsers.length === 0 ? (
                <div className="text-center py-8 text-muted text-xs">No registered users found.</div>
              ) : (
                recentUsers.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50/70 hover:bg-gray-100/80 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center font-bold text-xs">
                        {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <span className="font-semibold text-xs text-ink block leading-tight">{u.name || 'User'}</span>
                        <span className="text-[11px] text-muted">{u.phone || u.email || '—'}</span>
                      </div>
                    </div>
                    <span
                      className={`status-badge text-[10px] ${
                        u.role === 'worker' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1">
              <FiUserCheck className="text-emerald-600" /> Platform Verified
            </span>
            <span className="font-semibold text-ink">{users.total} accounts total</span>
          </div>
        </div>
      </div>

      {/* BOOKING DETAIL MODAL */}
      {selectedBooking && (
        <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="modal-title m-0">Booking Information</h2>
              <button onClick={() => setSelectedBooking(null)} className="text-muted hover:text-ink">
                <FiX size={20} />
              </button>
            </div>

            {[
              ['Booking ID', selectedBooking._id],
              ['Customer', selectedBooking.user?.name || '—'],
              ['Provider', selectedBooking.worker?.name || '—'],
              ['Service', selectedBooking.service],
              ['Status', selectedBooking.status],
              ['Amount', `₹${selectedBooking.amount}`],
              ['Commission (15%)', `₹${Math.round(selectedBooking.amount * 0.15)}`],
              ['Provider Payout', `₹${selectedBooking.amount - Math.round(selectedBooking.amount * 0.15)}`],
              ['Payment Status', selectedBooking.isPaid ? 'Paid ✅' : 'Pending / Cash ⏳'],
            ].map(([k, v]) => (
              <div key={k} className="modal-row">
                <span className="modal-row-key">{k}</span>
                <span className="modal-row-val">{v}</span>
              </div>
            ))}

            <button
              onClick={() => setSelectedBooking(null)}
              className="btn-primary w-full mt-6 py-2.5"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </section>
  );
}