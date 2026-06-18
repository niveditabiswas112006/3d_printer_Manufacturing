import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";
import Login from "./pages/Login";
import Users from "./pages/Users";
import Analytics from "./pages/Analytics";
import ExecutiveDashboard from "./pages/ExecutiveDashboard";
import PrintJobs from "./pages/PrintJobs";
import Printers from "./pages/Printers";

/* ─── SVG ICONS ─── */
const icons = {
  printer: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>,
  clipboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>,
  users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  chart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  bell: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  logo: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  star: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  sun: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  moon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  eye: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  eyeOff: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
  user: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  lock: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  x: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
};

const NAV_ITEMS = [
  { label: 'Operations', section: true },
  { label: 'Print Jobs', icon: 'clipboard', href: '/jobs', roles: ['ADMIN','MANAGER','OPERATOR'] },
  { label: 'Printers', icon: 'printer', href: '/printers', roles: ['ADMIN','MANAGER','OPERATOR'] },
  { label: 'Management', section: true },
  { label: 'Users', icon: 'users', href: '/users', roles: ['ADMIN'] },
  { label: 'Analytics', section: true },
  { label: 'Analytics', icon: 'chart', href: '/analytics', roles: ['ADMIN','EXECUTIVE','MANAGER'] },
  { label: 'Executive Dashboard', icon: 'star', href: '/executive', roles: ['ADMIN','EXECUTIVE'] },
];

/* ─── PROFILE EDIT MODAL ─── */
function ProfileModal({ user, onClose, onSaved }) {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const initials = form.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  const roleClass = { ADMIN: 'admin', MANAGER: 'manager', OPERATOR: 'operator', EXECUTIVE: 'executive' }[user?.role] || 'admin';

  const handleSave = async () => {
    setError(''); setSuccess('');
    if (!form.full_name.trim() || !form.email.trim()) { setError('Name and email are required.'); return; }
    if (form.new_password && form.new_password !== form.confirm_password) { setError('New passwords do not match.'); return; }
    if (form.new_password && form.new_password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const body = { full_name: form.full_name, email: form.email };
      if (form.new_password) { body.current_password = form.current_password; body.new_password = form.new_password; }
      const res = await fetch(`${apiUrl}/users/profile/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Update failed.'); return; }
      setSuccess('Profile updated successfully!');
      onSaved({ ...user, full_name: form.full_name, email: form.email });
      setTimeout(() => onClose(), 1500);
    } catch { setError('Network error. Please try again.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <span className="modal-title">Edit Profile</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex' }}>
            <span style={{ width: 18, height: 18 }}>{icons.x}</span>
          </button>
        </div>
        <div className="modal-body">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div className="profile-avatar-lg">{initials}</div>
            <span className={`role-badge ${roleClass}`}>{user?.role}</span>
          </div>
          {error && (
            <div className="error-alert" style={{ marginBottom: 14 }}>
              <span style={{ width: 15, height: 15, display: 'flex', flexShrink: 0 }}>{icons.x}</span>
              {error}
            </div>
          )}
          {success && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: '0.82rem', color: '#16a34a' }}>
              <span style={{ width: 15, height: 15, display: 'flex', flexShrink: 0 }}>{icons.check}</span>
              {success}
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--muted)' }}>{icons.user}</span>
              <input className="form-input" style={{ paddingLeft: 36 }} value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} placeholder="Your full name" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com" />
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 4 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)', marginBottom: 12 }}>Change Password (optional)</div>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--muted)' }}>{icons.lock}</span>
                <input className="form-input" style={{ paddingLeft: 36, paddingRight: 36 }} type={showPwd ? 'text' : 'password'} value={form.current_password} onChange={e => setForm(f => ({ ...f, current_password: e.target.value }))} placeholder="Enter current password" />
                <button type="button" onClick={() => setShowPwd(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', width: 16, height: 16, display: 'flex' }}>
                  {showPwd ? icons.eyeOff : icons.eye}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-input" type={showPwd ? 'text' : 'password'} value={form.new_password} onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))} placeholder="Min. 6 characters" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Confirm New Password</label>
              <input className="form-input" type={showPwd ? 'text' : 'password'} value={form.confirm_password} onChange={e => setForm(f => ({ ...f, confirm_password: e.target.value }))} placeholder="Repeat new password" />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <span style={{ width: 13, height: 13, display: 'flex' }}>{icons.check}</span>}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── SIDEBAR ─── */
function Sidebar({ user, onLogout }) {
  const loc = useLocation();
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">{icons.logo}</div>
        <div>
          <div className="sidebar-logo-text">3DPrint Cloud</div>
          <div className="sidebar-logo-sub">Additive Mfg</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item, i) => {
          if (item.section) return <div key={i} className="sidebar-section-label">{item.label}</div>;
          if (item.roles && !item.roles.includes(user?.role)) return null;
          const isActive = loc.pathname === item.href;
          return (
            <Link key={i} to={item.href} className={`sidebar-item ${isActive ? 'active' : ''}`}>
              <span style={{ width: 16, height: 16, display: 'flex', alignItems: 'center', flexShrink: 0 }}>{icons[item.icon]}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.full_name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button onClick={onLogout} title="Logout" style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
            <span style={{ width: 15, height: 15, display: 'flex' }}>{icons.logout}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ─── TOPBAR ─── */
function Topbar({ user, onOpenProfile }) {
  const { dark, toggleTheme } = useTheme();   // ← reads from global ThemeContext
  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  const roleClass = { ADMIN: 'admin', MANAGER: 'manager', OPERATOR: 'operator', EXECUTIVE: 'executive' }[user?.role] || 'admin';

  return (
    <header className="topbar">
      <div className="topbar-search">
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--muted)' }}>{icons.search}</span>
        <input
          type="text"
          placeholder="Search jobs, printers, users..."
          style={{ width: '100%', height: 36, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '0 12px 0 36px', fontSize: '0.82rem', color: 'var(--text)', outline: 'none' }}
        />
      </div>

      <div className="topbar-actions">
        {/* ☀️ / 🌙 Theme Toggle */}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle dark mode"
        >
          <span style={{ width: 17, height: 17, display: 'flex', color: dark ? '#f59e0b' : '#6366f1' }}>
            {dark ? icons.sun : icons.moon}
          </span>
        </button>

        <button className="topbar-icon-btn" title="Notifications">
          <span style={{ width: 16, height: 16, display: 'flex' }}>{icons.bell}</span>
          <span className="notif-badge"></span>
        </button>

        {/* Profile — click to edit */}
        <button className="topbar-user-btn" onClick={onOpenProfile} title="Edit Profile">
          <div className="user-avatar" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>{initials}</div>
          <span className="topbar-user-name">{user?.full_name}</span>
          <span className={`role-badge ${roleClass}`}>{user?.role}</span>
        </button>
      </div>
    </header>
  );
}

/* ─── PROTECTED ROUTE ─── */
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, login } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => { setCurrentUser(user); }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const handleProfileSaved = useCallback((updatedUser) => {
    setCurrentUser(updatedUser);
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        login(token, { id: payload.id, role: payload.role, email: updatedUser.email, full_name: updatedUser.full_name });
      } catch {}
    }
  }, [login]);

  if (loading) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="spinner spinner-dark spinner-lg"></div>
    </div>
  );

  if (!user) return <Navigate to="/login" />;

  if (roles && !roles.includes(user.role)) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="card" style={{ padding: 40, textAlign: 'center', maxWidth: 360 }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Access Denied</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>You don&apos;t have permission to view this page.</p>
        <a href="/" className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 20 }}>Go Back</a>
      </div>
    </div>
  );

  const displayUser = currentUser || user;

  return (
    <div className="app-layout">
      <Sidebar user={displayUser} onLogout={handleLogout} />
      <div className="main-area">
        <Topbar user={displayUser} onOpenProfile={() => setProfileOpen(true)} />
        <main className="page-content">
          <div className="page-enter">{children}</div>
        </main>
      </div>
      {profileOpen && (
        <ProfileModal
          user={displayUser}
          onClose={() => setProfileOpen(false)}
          onSaved={handleProfileSaved}
        />
      )}
    </div>
  );
};

/* ─── APP ROOT ─── */
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/jobs" />} />
        <Route path="/jobs"      element={<ProtectedRoute roles={['ADMIN','MANAGER','OPERATOR']}><PrintJobs /></ProtectedRoute>} />
        <Route path="/printers"  element={<ProtectedRoute roles={['ADMIN','MANAGER','OPERATOR']}><Printers /></ProtectedRoute>} />
        <Route path="/users"     element={<ProtectedRoute roles={['ADMIN']}><Users /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute roles={['ADMIN','EXECUTIVE','MANAGER']}><Analytics /></ProtectedRoute>} />
        <Route path="/executive" element={<ProtectedRoute roles={['ADMIN','EXECUTIVE']}><ExecutiveDashboard /></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  );
}