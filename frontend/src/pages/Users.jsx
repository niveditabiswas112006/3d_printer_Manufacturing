import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

const ROLE_COLORS = { ADMIN: '#2563eb', MANAGER: '#06b6d4', OPERATOR: '#22c55e', EXECUTIVE: '#f59e0b', AUDITOR: '#64748b' };
const ROLES_LIST = [
  { id: 1, name: 'ADMIN' },
  { id: 2, name: 'MANAGER' },
  { id: 3, name: 'OPERATOR' },
  { id: 4, name: 'EXECUTIVE' },
  { id: 5, name: 'AUDITOR' }
];

/* ─── SVG Icons ─── */
const IconUser = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IconPlus = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconSearch = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const IconEdit = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const IconTrash = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
const IconCheck = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconX = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

/* ─── Toast ─── */
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: 10,
      background: type === 'success' ? '#14532d' : '#7f1d1d',
      borderLeft: `3px solid ${type === 'success' ? '#22c55e' : '#ef4444'}`,
      color: '#fff', padding: '12px 18px', borderRadius: 10,
      boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
      fontSize: '0.85rem', fontWeight: 500, minWidth: 280,
    }}>
      <span style={{ width: 16, height: 16, display: 'flex', flexShrink: 0 }}>
        {type === 'success' ? <IconCheck /> : <IconX />}
      </span>
      {msg}
      <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: 2 }}>
        <span style={{ width: 14, height: 14, display: 'flex' }}><IconX /></span>
      </button>
    </div>
  );
}

/* ─── User Modal ─── */
function UserModal({ userObj, onClose, onSuccess }) {
  const overlayRef = useRef(null);
  const [form, setForm] = useState({
    full_name: userObj?.full_name || '',
    email: userObj?.email || '',
    password: '',
    role_id: userObj ? ROLES_LIST.find(r => r.name === userObj.role)?.id || 3 : 3,
    status: userObj?.status || 'ACTIVE'
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!userObj && !form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const method = userObj ? 'PUT' : 'POST';
      const url = userObj ? `${apiUrl}/users/${userObj.id}` : `${apiUrl}/users`;

      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        role_id: parseInt(form.role_id),
        status: form.status
      };
      if (!userObj) payload.password = form.password;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to save user');
      }

      onSuccess(userObj ? 'User updated successfully' : 'User created successfully');
    } catch (err) {
      setErrors({ global: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, backdropFilter: 'blur(4px)', padding: 20,
      }}
    >
      <div style={{
        background: '#fff', borderRadius: 16, boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
        width: '100%', maxWidth: 440, maxHeight: '90vh', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>{userObj ? 'Edit User Details' : 'Add New User'}</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>{userObj ? 'Modify existing user credentials and permissions' : 'Create credentials and select role'}</p>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
            <span style={{ width: 15, height: 15, display: 'flex' }}><IconX /></span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
          {errors.global && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem', color: '#b91c1c', marginBottom: 16 }}>
              {errors.global}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Full Name</label>
            <input
              className={`form-input ${errors.full_name ? 'error' : ''}`}
              value={form.full_name}
              onChange={e => { set('full_name', e.target.value); setErrors(p => ({ ...p, full_name: null })); }}
              placeholder="e.g. John Doe"
              autoFocus
            />
            {errors.full_name && <div className="form-error">{errors.full_name}</div>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              value={form.email}
              onChange={e => { set('email', e.target.value); setErrors(p => ({ ...p, email: null })); }}
              placeholder="e.g. john@3dprint.com"
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          {!userObj && (
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                value={form.password}
                onChange={e => { set('password', e.target.value); setErrors(p => ({ ...p, password: null })); }}
                placeholder="••••••••"
              />
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Role</label>
              <select className="form-input" value={form.role_id} onChange={e => set('role_id', e.target.value)} style={{ cursor: 'pointer' }}>
                {ROLES_LIST.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={e => set('status', e.target.value)} style={{ cursor: 'pointer' }}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button type="button" onClick={handleSubmit} disabled={saving} className="btn btn-primary" style={{ minWidth: 100, justifyContent: 'center' }}>
            {saving ? <div className="spinner" style={{ width: 14, height: 14 }}></div> : 'Save User'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalUser, setModalUser] = useState(null);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/users`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setUsers(await res.json());
      else {
        const d = await res.json();
        setToast({ msg: d.error || 'Failed to fetch users', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error fetching users', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setToast({ msg: 'User deleted successfully', type: 'success' });
        fetchUsers();
      } else {
        const d = await res.json();
        setToast({ msg: d.error || 'Delete failed', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error during delete', type: 'error' });
    }
  };

  const handleModalSuccess = (msg) => {
    setShowModal(false);
    setModalUser(null);
    setToast({ msg, type: 'success' });
    fetchUsers();
  };

  const handleEditClick = (u) => {
    setModalUser(u);
    setShowModal(true);
  };

  const handleAddClick = () => {
    setModalUser(null);
    setShowModal(true);
  };

  const filtered = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Toast notifications */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Add/Edit User Modal */}
      {showModal && (
        <UserModal
          userObj={modalUser}
          onClose={() => { setShowModal(false); setModalUser(null); }}
          onSuccess={handleModalSuccess}
        />
      )}

      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">Manage platform access, roles, and permissions</p>
      </div>

      {/* Stats */}
      <div className="stat-row" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Users', value: users.length },
          { label: 'Admins', value: users.filter(u => u.role === 'ADMIN').length },
          { label: 'Managers', value: users.filter(u => u.role === 'MANAGER').length },
          { label: 'Operators', value: users.filter(u => u.role === 'OPERATOR').length },
          { label: 'Active', value: users.filter(u => u.status === 'ACTIVE').length },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="table-wrapper card">
        <div className="table-toolbar">
          <span className="table-title">All Users</span>
          <div className="table-actions">
            <div className="search-wrap">
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: 'var(--muted)' }}><IconSearch /></span>
              <input className="search-input" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {user?.role === 'ADMIN' && (
              <button onClick={handleAddClick} className="btn btn-primary btn-sm">
                <span style={{ width: 13, height: 13, display: 'flex' }}><IconPlus /></span>
                Add User
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="spinner-page"><div className="spinner spinner-dark spinner-lg"></div></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                {user?.role === 'ADMIN' && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6}>
                   <div className="empty-state">
                     <span style={{ width: 48, height: 48, display: 'flex', color: 'var(--border)' }}><IconUser /></span>
                     <h3>No users found</h3>
                     <p>{search ? 'Try a different search term' : 'No users have been added yet'}</p>
                   </div>
                </td></tr>
              ) : filtered.map(u => {
                const initials = u.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
                return (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar">{initials}</div>
                        <div>
                          <div className="td-name">{u.full_name}</div>
                          <div className="td-muted">ID #{u.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                    <td>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '3px 10px', borderRadius: 99,
                        background: `${ROLE_COLORS[u.role] || '#64748b'}18`,
                        color: ROLE_COLORS[u.role] || '#64748b',
                        fontSize: '0.72rem', fontWeight: 700,
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.status === 'ACTIVE' ? 'badge-active' : 'badge-offline'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                    {user?.role === 'ADMIN' && (
                      <td>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button onClick={() => handleEditClick(u)} className="btn btn-ghost btn-sm btn-icon" title="Edit">
                            <span style={{ width: 13, height: 13, display: 'flex' }}><IconEdit /></span>
                          </button>
                          <button onClick={() => handleDelete(u.id)} className="btn btn-danger btn-sm btn-icon" title="Delete">
                            <span style={{ width: 13, height: 13, display: 'flex' }}><IconTrash /></span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}