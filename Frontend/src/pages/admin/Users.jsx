import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { userService } from '../../services/userService';
import customSwal from '../../utils/swal';
import './AdminPages.css';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = () => {
    setLoading(true);
    userService.getAll({ search })
      .then(r => setUsers(r.data.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Adding debounce for search would be ideal, but for now fetch directly or when search changes if implemented
    fetchUsers();
  }, [search]); // Re-fetch on search change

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
    } catch {
      toast.error('Failed to update user status');
    }
  };

  return (
    <div className="cc-admin-content pt-8">
      <div className="admin-header" style={{ marginTop: '32px' }}>
        <div>
          <h1 className="admin-title">Users</h1>
          <p className="admin-subtitle">Manage all registered users on the platform</p>
        </div>
      </div>
      <div className="admin-content" style={{paddingTop: '20px'}}>
        <div className="table-container">
          <div className="list-header">
            <h2 className="list-header-title">All users ({users.length})</h2>
            <input 
              className="list-search" 
              placeholder="Search users..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <table className="data-table">
            <thead>
              <tr>
                {['Name','Phone','Email','Role','Joined','Status','Action'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="text-center py-8">Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-8">No users found.</td></tr>
              ) : (
                users.map(u => (
                  <tr key={u._id}>
                    <td className="font-medium">{u.name || 'Unknown'}</td>
                    <td className="text-muted">{u.phone || 'N/A'}</td>
                    <td className="text-muted">{u.email || 'N/A'}</td>
                    <td>
                      <span className={`status-badge ${u.role==='worker' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`status-badge ${u.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.isActive !== false ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="flex gap-2">
                      <button className="btn-ghost btn-sm">View</button>
                      <button 
                        className={`btn-sm ${u.isActive !== false ? 'btn-outline-danger' : 'btn-primary'}`}
                        onClick={() => toggleActive(u._id, u.isActive)}
                      >
                        {u.isActive !== false ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}