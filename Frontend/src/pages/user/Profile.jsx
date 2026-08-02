import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './UserAccount.css';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '' });
  const set = k => e => setForm(f => ({...f, [k]:e.target.value}));

  const handleSave = () => toast.success('Profile updated!');
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="pt-16">
        <div className="profile-header">
          <div className="profile-avatar">
            {user?.name?.[0] || '👤'}
          </div>
          <div>
            <h1 className="profile-name">{user?.name}</h1>
            <p className="profile-meta">{user?.phone} · Member since 2024</p>
          </div>
        </div>

        <div className="profile-content-grid">
          {/* Edit form */}
          <div className="profile-card">
            <h2 className="profile-card-title">Edit profile</h2>
            <div className="profile-form">
              {[['Full name','text','name','Your full name'],['Phone number','tel','phone','+91 98765 43210'],['Email','email','email','you@example.com']].map(([label,type,key,ph]) => (
                <div key={key}>
                  <label className="input-label">{label}</label>
                  <input className="input-field" type={type} placeholder={ph} value={form[key]} onChange={set(key)} />
                </div>
              ))}
              <button onClick={handleSave} className="btn-primary auth-submit-btn">Save changes →</button>
            </div>
          </div>

          {/* Side actions */}
          <div className="flex flex-col gap-4">
            <div className="profile-side-card">
              <h3 className="profile-side-title">Quick links</h3>
              <div className="flex flex-col gap-2">
                {[
                  ['📋', 'My bookings',    '/my-bookings'],
                  ['🔍', 'Find services',  '/search'],
                  ['💼', 'Become a worker','/signup'],
                ].map(([icon, label, to]) => (
                  <button key={label} onClick={() => navigate(to)}
                          className="profile-link">
                    <span>{icon}</span>{label}
                  </button>
                ))}
              </div>
            </div>
            <div className="profile-side-card">
              <h3 className="profile-side-title text-accent">Danger zone</h3>
              <button onClick={handleLogout}
                      className="btn-outline-danger">
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}