import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

/* ─── SVG Icons ─── */
const IconPrinter = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>;
const IconPlus = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconSearch = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const IconEdit = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const IconTrash = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
const IconDots = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>;
const IconX = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconCheck = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;

const STATUS_CONFIG = {
  ACTIVE:      { class: 'badge-active',      label: 'Active',      color: '#22c55e' },
  IDLE:        { class: 'badge-idle',         label: 'Idle',        color: '#2563eb' },
  MAINTENANCE: { class: 'badge-maintenance',  label: 'Maintenance', color: '#f59e0b' },
  OFFLINE:     { class: 'badge-offline',      label: 'Offline',     color: '#ef4444' },
};

const TYPES_LIST = ['FDM', 'SLA', 'SLS', 'DMLS'];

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

/* ─── Printer Modal ─── */
function PrinterModal({ printerObj, facilities, onClose, onSuccess }) {
  const overlayRef = useRef(null);
  const [form, setForm] = useState({
    printer_code: printerObj?.printer_code || `PR-${Date.now().toString().slice(-4)}`,
    printer_name: printerObj?.printer_name || '',
    printer_type: printerObj?.printer_type || 'FDM',
    manufacturer: printerObj?.manufacturer || '',
    model_name: printerObj?.model_name || '',
    facility_id: printerObj?.facility_id || (facilities[0]?.id || ''),
    status: printerObj?.status || 'IDLE'
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.printer_code.trim()) e.printer_code = 'Printer code is required';
    if (!form.printer_name.trim()) e.printer_name = 'Printer name is required';
    if (!form.manufacturer.trim()) e.manufacturer = 'Manufacturer is required';
    if (!form.model_name.trim()) e.model_name = 'Model name is required';
    if (!form.facility_id) e.facility_id = 'Facility is required';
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
      const method = printerObj ? 'PUT' : 'POST';
      const url = printerObj ? `${apiUrl}/printers/${printerObj.id}` : `${apiUrl}/printers`;

      const payload = {
        printer_code: form.printer_code.trim(),
        printer_name: form.printer_name.trim(),
        printer_type: form.printer_type,
        manufacturer: form.manufacturer.trim(),
        model_name: form.model_name.trim(),
        facility_id: parseInt(form.facility_id),
        status: form.status
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to save printer');
      }

      onSuccess(printerObj ? 'Printer updated successfully' : 'Printer registered successfully');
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
        width: '100%', maxWidth: 480, maxHeight: '90vh', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>{printerObj ? 'Modify Printer Fleet' : 'Register New Printer'}</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>Specify printer specifications and deploy to a facility</p>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Printer Code</label>
              <input
                className={`form-input ${errors.printer_code ? 'error' : ''}`}
                value={form.printer_code}
                onChange={e => { set('printer_code', e.target.value); setErrors(p => ({ ...p, printer_code: null })); }}
                placeholder="PR-MUM-01"
              />
              {errors.printer_code && <div className="form-error">{errors.printer_code}</div>}
            </div>
            <div>
              <label className="form-label">Printer Name</label>
              <input
                className={`form-input ${errors.printer_name ? 'error' : ''}`}
                value={form.printer_name}
                onChange={e => { set('printer_name', e.target.value); setErrors(p => ({ ...p, printer_name: null })); }}
                placeholder="Alpha FDM-1"
              />
              {errors.printer_name && <div className="form-error">{errors.printer_name}</div>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Manufacturer</label>
              <input
                className={`form-input ${errors.manufacturer ? 'error' : ''}`}
                value={form.manufacturer}
                onChange={e => { set('manufacturer', e.target.value); setErrors(p => ({ ...p, manufacturer: null })); }}
                placeholder="UltiMaker"
              />
              {errors.manufacturer && <div className="form-error">{errors.manufacturer}</div>}
            </div>
            <div>
              <label className="form-label">Model Name</label>
              <input
                className={`form-input ${errors.model_name ? 'error' : ''}`}
                value={form.model_name}
                onChange={e => { set('model_name', e.target.value); setErrors(p => ({ ...p, model_name: null })); }}
                placeholder="S5"
              />
              {errors.model_name && <div className="form-error">{errors.model_name}</div>}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Deploy to Facility</label>
            <select className="form-input" value={form.facility_id} onChange={e => set('facility_id', e.target.value)} style={{ cursor: 'pointer' }}>
              <option value="">— Select Facility —</option>
              {facilities.map(f => <option key={f.id} value={f.id}>{f.facility_name} ({f.facility_type})</option>)}
            </select>
            {errors.facility_id && <div className="form-error">{errors.facility_id}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label className="form-label">Printer Type</label>
              <select className="form-input" value={form.printer_type} onChange={e => set('printer_type', e.target.value)} style={{ cursor: 'pointer' }}>
                {TYPES_LIST.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Current Status</label>
              <select className="form-input" value={form.status} onChange={e => set('status', e.target.value)} style={{ cursor: 'pointer' }}>
                {Object.keys(STATUS_CONFIG).map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button type="button" onClick={handleSubmit} disabled={saving} className="btn btn-primary" style={{ minWidth: 100, justifyContent: 'center' }}>
            {saving ? <div className="spinner" style={{ width: 14, height: 14 }}></div> : 'Save Printer'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function Printers() {
  const [printers, setPrinters] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [modalPrinter, setModalPrinter] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null); // ID of printer with open dropdown
  const { user } = useAuth();

  useEffect(() => {
    fetchPrinters();
    fetchFacilities();
  }, []);

  const fetchPrinters = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/printers`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setPrinters(await res.json());
      else {
        const d = await res.json();
        setToast({ msg: d.error || 'Failed to fetch printers', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error fetching printers', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchFacilities = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/facilities`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setFacilities(await res.json());
    } catch {}
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this printer from the fleet?')) return;
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/printers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setToast({ msg: 'Printer deleted successfully', type: 'success' });
        fetchPrinters();
      } else {
        const d = await res.json();
        setToast({ msg: d.error || 'Delete failed', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error during delete', type: 'error' });
    }
  };

  const updatePrinterStatus = async (id, currentPrinter, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/printers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          printer_code: currentPrinter.printer_code,
          printer_name: currentPrinter.printer_name,
          printer_type: currentPrinter.printer_type,
          manufacturer: currentPrinter.manufacturer,
          model_name: currentPrinter.model_name,
          facility_id: currentPrinter.facility_id,
          status: newStatus
        })
      });
      if (res.ok) {
        setToast({ msg: `Printer status updated to ${newStatus}`, type: 'success' });
        fetchPrinters();
      } else {
        const d = await res.json();
        setToast({ msg: d.error || 'Status update failed', type: 'error' });
      }
    } catch {
      setToast({ msg: 'Network error updating status', type: 'error' });
    }
  };

  const handleModalSuccess = (msg) => {
    setShowModal(false);
    setModalPrinter(null);
    setToast({ msg, type: 'success' });
    fetchPrinters();
  };

  const handleEditClick = (p) => {
    setModalPrinter(p);
    setShowModal(true);
  };

  const handleAddClick = () => {
    setModalPrinter(null);
    setShowModal(true);
  };

  const filtered = printers.filter(p => {
    const matchSearch = p.printer_name?.toLowerCase().includes(search.toLowerCase()) || p.printer_code?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || p.status === filter;
    return matchSearch && matchFilter;
  });

  const counts = Object.keys(STATUS_CONFIG).reduce((acc, k) => ({ ...acc, [k]: printers.filter(p => p.status === k).length }), {});

  return (
    <div onClick={() => setActiveDropdown(null)}>
      {/* Toast notifications */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Register/Edit Printer Modal */}
      {showModal && (
        <PrinterModal
          printerObj={modalPrinter}
          facilities={facilities}
          onClose={() => { setShowModal(false); setModalPrinter(null); }}
          onSuccess={handleModalSuccess}
        />
      )}

      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Printer Fleet</h1>
          <p className="page-subtitle">Monitor and manage your global printer infrastructure</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
          <button onClick={handleAddClick} className="btn btn-primary">
            <span style={{ width: 14, height: 14, display: 'flex' }}><IconPlus /></span>
            Add Printer
          </button>
        )}
      </div>

      {/* Status Filter Bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[{ key: 'ALL', label: `All (${printers.length})` },
          ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ key: k, label: `${v.label} (${counts[k] || 0})` }))
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}
          >
            {f.label}
          </button>
        ))}
        <div className="search-wrap" style={{ marginLeft: 'auto' }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: 'var(--muted)' }}><IconSearch /></span>
          <input className="search-input" placeholder="Search printers…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="spinner-page"><div className="spinner spinner-dark spinner-lg"></div></div>
      ) : filtered.length === 0 ? (
        <div className="card"><div className="empty-state">
          <span style={{ width: 48, height: 48, display: 'flex', color: 'var(--border)' }}><IconPrinter /></span>
          <h3>No printers found</h3>
          <p>{search || filter !== 'ALL' ? 'Try adjusting your filters' : 'No printers in your fleet yet'}</p>
        </div></div>
      ) : (
        <div className="grid-auto">
          {filtered.map(p => {
            const cfg = STATUS_CONFIG[p.status] || STATUS_CONFIG.OFFLINE;
            const util = parseInt(p.utilization_percentage) || 0;
            const barColor = util > 80 ? 'progress-red' : util > 50 ? 'progress-orange' : 'progress-green';
            const showMore = activeDropdown === p.id;

            return (
              <div key={p.id} className="printer-card card-hover" style={{ position: 'relative' }}>
                {/* Accent line */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: cfg.color, borderRadius: '12px 12px 0 0' }}></div>

                <div className="printer-card-header">
                  <div className="printer-icon">
                    <span style={{ width: 20, height: 20, display: 'flex', color: 'var(--blue)' }}><IconPrinter /></span>
                  </div>
                  <span className={`status-badge ${cfg.class}`}>{cfg.label}</span>
                </div>

                <div className="printer-name">{p.printer_name}</div>
                <div className="printer-code">{p.printer_code}</div>

                <div className="printer-meta">
                  <div className="printer-meta-row">
                    <span className="printer-meta-label">Type</span>
                    <span className="printer-meta-value">{p.printer_type}</span>
                  </div>
                  <div className="printer-meta-row">
                    <span className="printer-meta-label">Model</span>
                    <span className="printer-meta-value">{p.manufacturer} {p.model_name}</span>
                  </div>
                  <div className="printer-meta-row">
                    <span className="printer-meta-label">Facility</span>
                    <span className="printer-meta-value">{p.facility_name || '—'}</span>
                  </div>
                </div>

                <div style={{ marginTop: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 6 }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 500 }}>Utilization</span>
                    <span style={{ fontWeight: 700, color: util > 80 ? 'var(--danger)' : util > 50 ? 'var(--warning)' : 'var(--success)' }}>{util}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className={`progress-fill ${barColor}`} style={{ width: `${util}%` }}></div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 14, position: 'relative' }}>
                  <button
                    onClick={() => handleEditClick(p)}
                    className="btn btn-ghost btn-sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <span style={{ width: 13, height: 13, display: 'flex' }}><IconEdit /></span>
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveDropdown(showMore ? null : p.id);
                    }}
                    className="btn btn-ghost btn-sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <span style={{ width: 13, height: 13, display: 'flex' }}><IconDots /></span>
                    More
                  </button>

                  {/* Dropdown Options */}
                  {showMore && (
                    <div style={{
                      position: 'absolute', right: 0, bottom: '110%',
                      background: '#fff', border: '1px solid var(--border)',
                      borderRadius: 8, boxShadow: 'var(--shadow-lg)',
                      minWidth: 150, zIndex: 10, padding: '4px 0',
                    }}>
                      <div style={{ padding: '6px 12px', fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Set Status</div>
                      {Object.keys(STATUS_CONFIG).map(s => (
                        <button
                          key={s}
                          onClick={() => updatePrinterStatus(p.id, p, s)}
                          style={{
                            display: 'block', width: '100%', padding: '6px 12px',
                            textAlign: 'left', fontSize: '0.8rem', color: 'var(--text)',
                            background: p.status === s ? 'var(--bg)' : 'transparent',
                            cursor: 'pointer', border: 'none',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
                          onMouseLeave={e => e.currentTarget.style.background = p.status === s ? 'var(--bg)' : 'transparent'}
                        >
                          {STATUS_CONFIG[s].label}
                        </button>
                      ))}
                      {user?.role === 'ADMIN' && (
                        <>
                          <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }}></div>
                          <button
                            onClick={() => handleDelete(p.id)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 6,
                              width: '100%', padding: '8px 12px',
                              textAlign: 'left', fontSize: '0.8rem', color: 'var(--danger)',
                              background: 'transparent', cursor: 'pointer', border: 'none',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.05)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <span style={{ width: 12, height: 12, display: 'flex' }}><IconTrash /></span>
                            Delete Printer
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
