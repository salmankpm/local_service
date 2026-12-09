import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { FiSearch, FiUsers, FiUserCheck, FiBriefcase, FiX, FiEye } from 'react-icons/fi';
import customSwal from '../../utils/swal';
import './AdminPages.css';

export default function Users() {
  const { user: currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all', 'user', 'worker'
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = (query = search) => {
    setLoading(true);
    userService.getAll({ search: query, limit: 100 })
      .then(r => setUsers(r.data.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const toggleActive = async (id, isActive) => {
    const action = isActive !== false ? 'suspend' : 'activate';
    
    const result = await customSwal.fire({
      title: 'Confirm Action',
      text: `Are you sure you want to ${action} this user?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, proceed'
    });
    
    if (!result.isConfirmed) return;
    
    try {
      await userService.toggleActive(id);
      setUsers(us => us.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
      toast.success('User status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const filteredUsers = users.filter(u => {
    if (roleFilter === 'all') return true;
    return u.role === roleFilter;
  });

  const totalCount = users.length;
  const workerCount = users.filter(u => u.role === 'worker').length;
  const customerCount = users.filter(u => u.role === 'user').length;
  const activeCount = users.filter(u => u.isActive !== false).length;

  return (
    <div className="cc-admin-content">
      {/* HEADER */}
      <div className="admin-header flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="section-tag">Platform Directory</div>
          <h1 className="admin-title">Users & Accounts</h1>
          <p className="admin-subtitle">View, filter, inspect, and manage registered platform accounts.</p>
        </div>
      </div>

      {/* MINI STATS ROW */}
      <div className="admin-stats-row mb-6">
        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Total Accounts</span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <FiUsers size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-ink">{totalCount}</div>
          <div className="text-xs text-muted">All registered profiles</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Customers</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FiUserCheck size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-ink">{customerCount}</div>
          <div className="text-xs text-muted">Booking clients</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Service Providers</span>
            <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
              <FiBriefcase size={16} />
            </div>
          </div>
          <div className="admin-stat-box-val text-ink">{workerCount}</div>
          <div className="text-xs text-muted">Worker profiles</div>
        </div>

        <div className="admin-stat-box bg-white border border-black/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted">Active Status</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            </div>
          </div>
          <div className="admin-stat-box-val text-emerald-600">{activeCount}</div>
          <div className="text-xs text-muted">In good standing</div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <FiSearch size={15} className="text-muted" />
          <input 
            className="admin-search-input" 
            placeholder="Search users by name, phone, email..." 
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
            onClick={() => setRoleFilter('all')}
            className={`admin-filter-pill ${roleFilter === 'all' ? 'active' : ''}`}
          >
            All Roles ({users.length})
          </button>
          <button
            onClick={() => setRoleFilter('user')}
            className={`admin-filter-pill ${roleFilter === 'user' ? 'active' : ''}`}
          >
            Customers ({customerCount})
          </button>
          <button
            onClick={() => setRoleFilter('worker')}
            className={`admin-filter-pill ${roleFilter === 'worker' ? 'active' : ''}`}
          >
            Workers ({workerCount})
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {['User Profile', 'Contact Phone', 'Email Address', 'Account Role', 'Registered', 'Account Status', 'Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center py-12 text-muted">
                  <div className="animate-spin text-2xl mb-2 text-emerald-600">⚡</div>
                  Loading user records...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-12 text-muted">
                  No users matching criteria.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u, i) => {
                const isSelf = u._id === currentUser?._id || u.role === 'admin';
                return (
                  <tr key={u._id} className={i % 2 !== 0 ? 'striped' : ''}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-ink text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <span className="font-semibold text-ink block">{u.name || 'Unnamed User'}</span>
                          <span className="text-[11px] text-muted">ID: {u._id.slice(-6)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="text-muted text-sm">{u.phone || 'N/A'}</td>
                    <td className="text-muted text-sm">{u.email || 'N/A'}</td>
                    <td>
                      <span className={`status-badge ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : u.role === 'worker'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="text-muted text-xs">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${u.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.isActive !== false ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setSelectedUser(u)} 
                          className="btn-ghost btn-sm p-1.5"
                          title="View Full Profile"
                        >
                          <FiEye size={14} />
                        </button>
                        {!isSelf && (
                          <button 
                            className={`btn-sm ${u.isActive !== false ? 'btn-outline-danger' : 'btn-primary'}`}
                            onClick={() => toggleActive(u._id, u.isActive)}
                          >
                            {u.isActive !== false ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* USER DETAIL MODAL */}
      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="modal-title m-0">User Profile Details</h2>
              <button onClick={() => setSelectedUser(null)} className="text-muted hover:text-ink">
                <FiX size={20} />
              </button>
            </div>

            {[
              ['User ID', selectedUser._id],
              ['Full Name', selectedUser.name || '—'],
              ['Phone Number', selectedUser.phone || '—'],
              ['Email Address', selectedUser.email || '—'],
              ['Role', selectedUser.role],
              ['Account Status', selectedUser.isActive !== false ? 'Active ✅' : 'Suspended 🚫'],
              ['Phone Verified', selectedUser.isVerified ? 'Yes ✅' : 'No ❌'],
              ['Member Since', selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString('en-IN') : '—'],
            ].map(([k, v]) => (
              <div key={k} className="modal-row">
                <span className="modal-row-key">{k}</span>
                <span className="modal-row-val">{v}</span>
              </div>
            ))}

            <div className="flex gap-3 mt-6">
              {selectedUser._id !== currentUser?._id && selectedUser.role !== 'admin' && (
                <button
                  onClick={() => {
                    toggleActive(selectedUser._id, selectedUser.isActive);
                    setSelectedUser(null);
                  }}
                  className={`flex-1 py-2.5 ${selectedUser.isActive !== false ? 'btn-outline-danger' : 'btn-primary'}`}
                >
                  {selectedUser.isActive !== false ? 'Suspend User' : 'Activate User'}
                </button>
              )}
              <button
                onClick={() => setSelectedUser(null)}
                className="btn-ghost px-6 py-2.5 flex-1"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
