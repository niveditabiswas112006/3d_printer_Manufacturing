import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

/* ─── Icons ─── */
const IconClip = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>;
const IconPlus = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconCheck = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconX = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

const STATUS_CFG = {
  PENDING:   { label: 'Pending',       class: 'badge-pending',   nextStatus: null,        btnLabel: null, btnClass: '' },
  APPROVED:  { label: 'Approved',      class: 'badge-approved',  nextStatus: 'RUNNING',   btnLabel: 'Start Job', btnClass: 'btn-primary' },
  RUNNING:   { label: 'Running',       class: 'badge-running',   nextStatus: 'QC',        btnLabel: 'Send to QC', btnClass: 'btn-secondary' },
  QC:        { label: 'Quality Check', class: 'badge-qc',        nextStatus: 'COMPLETED', btnLabel: 'Complete', btnClass: 'btn-primary' },
  COMPLETED: { label: 'Completed',     class: 'badge-completed', nextStatus: null,        btnLabel: null, btnClass: '' },
  REJECTED:  { label: 'Rejected',      class: 'badge-rejected',  nextStatus: null,        btnLabel: null, btnClass: '' },
};

const COLUMNS = [
  { key: 'PENDING',   color: '#f59e0b', label: 'Pending' },
  { key: 'APPROVED',  color: '#2563eb', label: 'Approved' },
  { key: 'RUNNING',   color: '#06b6d4', label: 'Running' },
  { key: 'QC',        color: '#8b5cf6', label: 'Quality Check' },
  { key: 'COMPLETED', color: '#22c55e', label: 'Completed' },
];

const MATERIALS = ['PLA', 'ABS', 'PETG', 'TPU', 'Nylon', 'Resin', 'Carbon Fiber', 'Titanium', 'Stainless Steel', 'Aluminum', 'Other'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']; // DB ENUM: only these 3 supported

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
      animation: 'slideInRight 0.3s ease',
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

/* ─── New Job Modal ─── */
function NewJobModal({ onClose, onSuccess, printers }) {
  const overlayRef = useRef(null);
  const [form, setForm] = useState({
    job_code: `JOB-${Date.now().toString().slice(-5)}`,
    job_name: '',
    customer_name: '',
    material: 'PLA',
    quantity: 1,
    priority: 'MEDIUM',
    estimated_hours: '',
    printer_id: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.job_name.trim()) e.job_name = 'Job name is required';
    if (!form.quantity || form.quantity < 1) e.quantity = 'At least 1 unit';
    if (form.estimated_hours && form.estimated_hours < 0) e.estimated_hours = 'Must be positive';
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
      const payload = {
        job_code: form.job_code,
        job_name: form.job_name.trim(),
        customer_name: form.customer_name.trim() || null,
        material: form.material,
        quantity: parseInt(form.quantity),
        priority: form.priority,
        estimated_hours: form.estimated_hours ? parseFloat(form.estimated_hours) : null,
      };
      if (form.printer_id) payload.printer_id = parseInt(form.printer_id);

      const res = await fetch(`${apiUrl}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to create job');
      }
      onSuccess();
    } catch (err) {
      setErrors({ global: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Click outside to close
  const handleOverlay = (e) => { if (e.target === overlayRef.current) onClose(); };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlay}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, backdropFilter: 'blur(4px)', padding: 20,
        animation: 'fadeIn 0.15s ease',
      }}
    >
      <div style={{
        background: '#fff', borderRadius: 16, boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
        width: '100%', maxWidth: 560, maxHeight: '90vh', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        animation: 'slideUp 0.2s cubic-bezier(0.4,0,0.2,1)',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>Create New Print Job</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>Fill in the job details to queue for production</p>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
            <span style={{ width: 15, height: 15, display: 'flex' }}><IconX /></span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {errors.global && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem', color: '#b91c1c', marginBottom: 16 }}>
              {errors.global}
            </div>
          )}

          {/* Row 1: Job Code + Job Name */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Job Code</label>
              <input
                className="form-input"
                value={form.job_code}
                onChange={e => set('job_code', e.target.value)}
                placeholder="JOB-001"
                style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}
              />
            </div>
            <div>
              <label className="form-label">Job Name <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                className={`form-input ${errors.job_name ? 'error' : ''}`}
                value={form.job_name}
                onChange={e => { set('job_name', e.target.value); setErrors(p => ({ ...p, job_name: null })); }}
                placeholder="e.g. Aerospace Bracket — Batch 04"
                autoFocus
              />
              {errors.job_name && <div className="form-error">{errors.job_name}</div>}
            </div>
          </div>

          {/* Customer */}
          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Customer / Client Name</label>
            <input
              className="form-input"
              value={form.customer_name}
              onChange={e => set('customer_name', e.target.value)}
              placeholder="e.g. Boeing, Tesla, Internal R&D"
            />
          </div>

          {/* Row 2: Material + Quantity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Material</label>
              <select
                className="form-input"
                value={form.material}
                onChange={e => set('material', e.target.value)}
                style={{ cursor: 'pointer' }}
              >
                {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Quantity (units) <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                type="number"
                min="1"
                className={`form-input ${errors.quantity ? 'error' : ''}`}
                value={form.quantity}
                onChange={e => { set('quantity', e.target.value); setErrors(p => ({ ...p, quantity: null })); }}
                placeholder="1"
              />
              {errors.quantity && <div className="form-error">{errors.quantity}</div>}
            </div>
          </div>

          {/* Row 3: Priority + Estimated Hours */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Priority</label>
              <select
                className="form-input"
                value={form.priority}
                onChange={e => set('priority', e.target.value)}
                style={{ cursor: 'pointer' }}
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Estimated Hours</label>
              <input
                type="number"
                min="0"
                step="0.5"
                className={`form-input ${errors.estimated_hours ? 'error' : ''}`}
                value={form.estimated_hours}
                onChange={e => { set('estimated_hours', e.target.value); setErrors(p => ({ ...p, estimated_hours: null })); }}
                placeholder="e.g. 12.5"
              />
              {errors.estimated_hours && <div className="form-error">{errors.estimated_hours}</div>}
            </div>
          </div>

          {/* Printer Assignment (optional) */}
          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Assign Printer <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(optional)</span></label>
            <select
              className="form-input"
              value={form.printer_id}
              onChange={e => set('printer_id', e.target.value)}
              style={{ cursor: 'pointer' }}
            >
              <option value="">— Auto-assign later —</option>
              {printers.filter(p => p.status === 'IDLE' || p.status === 'ACTIVE').map(p => (
                <option key={p.id} value={p.id}>
                  {p.printer_name} ({p.printer_type}) — {p.status}
                </option>
              ))}
            </select>
            <div className="form-hint">Only idle/active printers are shown</div>
          </div>

          {/* Priority badge preview */}
          <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 500 }}>Job Preview</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{
                padding: '3px 10px', borderRadius: 99, fontSize: '0.7rem', fontWeight: 700,
                background: { LOW: 'rgba(34,197,94,0.1)', MEDIUM: 'rgba(37,99,235,0.1)', HIGH: 'rgba(245,158,11,0.12)' }[form.priority] || 'rgba(37,99,235,0.1)',
                color: { LOW: '#16a34a', MEDIUM: '#2563eb', HIGH: '#d97706' }[form.priority] || '#2563eb',
              }}>{form.priority}</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text)', fontWeight: 600 }}>{form.job_name || 'Untitled Job'}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{form.material} · {form.quantity} unit{form.quantity > 1 ? 's' : ''}</span>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end', flexShrink: 0 }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="btn btn-primary"
            style={{ minWidth: 130, justifyContent: 'center' }}
          >
            {saving
              ? <><div className="spinner" style={{ width: 14, height: 14, marginRight: 6 }}></div>Creating…</>
              : <><span style={{ width: 14, height: 14, display: 'flex' }}><IconPlus /></span>Create Job</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Job Card (Kanban) ─── */
function JobCard({ job, onAction, userRole }) {
  const cfg = STATUS_CFG[job.status] || {};
  const canApprove = (userRole === 'ADMIN' || userRole === 'MANAGER') && job.status === 'PENDING';
  const canAdvance = cfg.nextStatus && job.status !== 'PENDING' && job.status !== 'COMPLETED' && job.status !== 'REJECTED';

  const priorityStyle = {
    LOW:    { color: '#16a34a', bg: 'rgba(34,197,94,0.1)' },
    MEDIUM: { color: '#2563eb', bg: 'rgba(37,99,235,0.1)' },
    HIGH:   { color: '#d97706', bg: 'rgba(245,158,11,0.12)' },
    URGENT: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  }[job.priority] || { color: 'var(--muted)', bg: 'var(--bg)' };

  return (
    <div style={{
      background: '#fff', border: '1px solid var(--border)', borderRadius: 10,
      padding: '14px', marginBottom: 10, boxShadow: 'var(--shadow-sm)',
      transition: 'all 0.15s ease', cursor: 'default',
    }}
    onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <span style={{ fontFamily: 'monospace', fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 700, background: 'var(--bg)', padding: '2px 6px', borderRadius: 4 }}>{job.job_code}</span>
        {job.priority && (
          <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: priorityStyle.bg, color: priorityStyle.color }}>{job.priority}</span>
        )}
      </div>

      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)', marginBottom: 4, lineHeight: 1.3 }}>{job.job_name}</div>

      {job.customer_name && (
        <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 6 }}>👤 {job.customer_name}</div>
      )}

      {(job.material || job.quantity) && (
        <div style={{ fontSize: '0.73rem', color: 'var(--muted)', marginBottom: 6 }}>
          {job.material && <span>📦 {job.material}</span>}
          {job.quantity && <span style={{ marginLeft: 8 }}>× {job.quantity} units</span>}
        </div>
      )}

      {job.printer_name && (
        <div style={{ fontSize: '0.72rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px', marginBottom: 8, color: 'var(--muted)' }}>
          🖨 {job.printer_name}
        </div>
      )}

      {job.estimated_hours && (
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>⏱ {job.estimated_hours}h estimated</div>
      )}

      {(canApprove || canAdvance) && (
        <div style={{ display: 'flex', gap: 6, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
          {canApprove && <>
            <button
              onClick={() => onAction(job.id, 'APPROVED')}
              className="btn btn-sm btn-primary"
              style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem' }}
            >
              <span style={{ width: 12, height: 12, display: 'flex' }}><IconCheck /></span>
              Approve
            </button>
            <button
              onClick={() => onAction(job.id, 'REJECTED')}
              className="btn btn-sm btn-danger"
              style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem' }}
            >
              <span style={{ width: 12, height: 12, display: 'flex' }}><IconX /></span>
              Reject
            </button>
          </>}
          {canAdvance && (
            <button
              onClick={() => onAction(job.id, cfg.nextStatus)}
              className={`btn btn-sm ${cfg.btnClass}`}
              style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem' }}
            >
              {cfg.btnLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ─── */
export default function PrintJobs() {
  const [jobs, setJobs] = useState([]);
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();

  const canCreate = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => { fetchJobs(); fetchPrinters(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/jobs`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setJobs(await res.json());
      else {
        const d = await res.json();
        setToast({ msg: d.error || 'Failed to fetch jobs', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error fetching jobs', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchPrinters = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/printers`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setPrinters(await res.json());
    } catch {
      setToast({ msg: 'Network error fetching printers', type: 'error' });
    }
  };

  const handleAction = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/jobs/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, remarks: `Status changed to ${status}` }),
      });
      if (res.ok) {
        setToast({ msg: `Job moved to ${status}`, type: 'success' });
        fetchJobs();
      } else {
        const d = await res.json();
        setToast({ msg: d.error || 'Action failed', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error', type: 'error' });
    }
  };

  const handleJobCreated = () => {
    setShowModal(false);
    setToast({ msg: 'Job created successfully!', type: 'success' });
    fetchJobs();
  };

  const getColJobs = (status) => jobs.filter(j => j.status === status);

  return (
    <div>
      {/* Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* New Job Modal */}
      {showModal && (
        <NewJobModal
          onClose={() => setShowModal(false)}
          onSuccess={handleJobCreated}
          printers={printers}
        />
      )}

      {/* Page Header */}
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Print Jobs</h1>
          <p className="page-subtitle">Track and manage your production workflow</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{jobs.length} total jobs</span>
          {canCreate && (
            <button
              className="btn btn-primary"
              onClick={() => setShowModal(true)}
            >
              <span style={{ width: 14, height: 14, display: 'flex' }}><IconPlus /></span>
              New Job
            </button>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stat-row" style={{ marginBottom: 20 }}>
        {COLUMNS.map(col => (
          <div key={col.key} className="stat-card" style={{ borderTop: `3px solid ${col.color}`, cursor: 'default' }}>
            <div className="stat-value" style={{ color: col.color }}>{getColJobs(col.key).length}</div>
            <div className="stat-label">{col.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="spinner-page"><div className="spinner spinner-dark spinner-lg"></div></div>
      ) : (
        /* Kanban Board */
        <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 16, alignItems: 'flex-start' }}>
          {COLUMNS.map(col => {
            const colJobs = getColJobs(col.key);
            return (
              <div key={col.key} style={{
                flex: '0 0 230px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: 'calc(100vh - 320px)',
              }}>
                {/* Column Header */}
                <div style={{
                  padding: '11px 14px', borderBottom: '1px solid var(--border)',
                  background: '#fff', borderTop: `3px solid ${col.color}`,
                  flexShrink: 0,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text)' }}>{col.label}</span>
                    <span style={{
                      background: `${col.color}18`, color: col.color,
                      borderRadius: 99, padding: '2px 8px',
                      fontSize: '0.72rem', fontWeight: 700,
                    }}>{colJobs.length}</span>
                  </div>
                </div>

                {/* Cards */}
                <div style={{ padding: 10, flex: 1, overflowY: 'auto' }}>
                  {colJobs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '28px 8px' }}>
                      <div style={{ fontSize: '1.4rem', marginBottom: 6, opacity: 0.3 }}>○</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>No jobs here</div>
                    </div>
                  ) : colJobs.map(job => (
                    <JobCard key={job.id} job={job} onAction={handleAction} userRole={user?.role} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
