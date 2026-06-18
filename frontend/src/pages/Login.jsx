import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ─── Icons ─── */
const IconLayers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2"/>
    <polyline points="2 17 12 22 22 17"/>
    <polyline points="2 12 12 17 22 12"/>
  </svg>
);
const IconMail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);
const IconLock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const IconAlert = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

/* ─── Inline styles to avoid touching global CSS ─── */
const S = {
  /* Full layout */
  layout: {
    display: 'flex',
    height: '100vh',
    width: '100%',
    overflow: 'hidden',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },

  /* ── LEFT PANEL ── */
  left: {
    flex: '0 0 50%',
    background: 'linear-gradient(145deg, #06122b 0%, #0a1f5c 45%, #0d2878 70%, #0a1f5c 100%)',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '52px 56px',
  },
  leftGlow1: {
    position: 'absolute', top: '-15%', right: '-10%',
    width: 520, height: 520, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(37,99,235,0.22), transparent 68%)',
    pointerEvents: 'none',
  },
  leftGlow2: {
    position: 'absolute', bottom: '-12%', left: '-8%',
    width: 380, height: 380, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(6,182,212,0.16), transparent 68%)',
    pointerEvents: 'none',
  },
  leftGrid: {
    position: 'absolute', inset: 0, opacity: 0.035,
    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)',
    backgroundSize: '30px 30px',
    pointerEvents: 'none',
  },

  /* Brand */
  brand: {
    display: 'flex', alignItems: 'center', gap: 12,
    marginBottom: 64, position: 'relative', zIndex: 2,
  },
  brandIcon: {
    width: 42, height: 42, borderRadius: 11,
    background: 'linear-gradient(135deg, #2563eb, #06b6d4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 0 28px rgba(37,99,235,0.5)',
    color: '#fff', flexShrink: 0,
  },
  brandName: {
    fontSize: '1.05rem', fontWeight: 800, color: '#fff', lineHeight: 1.2,
  },
  brandTag: {
    fontSize: '0.6rem', color: 'rgba(255,255,255,0.38)',
    fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.12em',
  },

  /* Hero */
  heroH1: {
    fontSize: '2.4rem', fontWeight: 800, color: '#fff',
    lineHeight: 1.18, letterSpacing: '-0.03em',
    marginBottom: 18, position: 'relative', zIndex: 2,
  },
  heroHighlight: {
    background: 'linear-gradient(90deg, #22d3ee, #60a5fa)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  heroP: {
    fontSize: '0.9rem', color: 'rgba(255,255,255,0.48)',
    lineHeight: 1.75, maxWidth: 380,
    position: 'relative', zIndex: 2, marginBottom: 52,
  },

  /* Stats */
  statsRow: {
    display: 'flex', gap: 40, position: 'relative', zIndex: 2,
  },
  statValue: {
    fontSize: '1.6rem', fontWeight: 800, color: '#fff', lineHeight: 1,
  },
  statLabel: {
    fontSize: '0.7rem', color: 'rgba(255,255,255,0.38)',
    marginTop: 4, fontWeight: 500,
  },

  /* ── RIGHT PANEL ── */
  right: {
    flex: '0 0 50%',
    background: 'linear-gradient(155deg, #0d1f6e 0%, #112694 40%, #0f3298 70%, #0a1f5c 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden',
  },
  rightGrid: {
    position: 'absolute', inset: 0, opacity: 0.04,
    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
    backgroundSize: '24px 24px',
    pointerEvents: 'none',
  },
  rightGlow: {
    position: 'absolute', top: '-20%', left: '50%',
    transform: 'translateX(-50%)',
    width: 500, height: 500, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.18), transparent 65%)',
    pointerEvents: 'none',
  },
  rightGlow2: {
    position: 'absolute', bottom: '-15%', right: '-10%',
    width: 300, height: 300, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(6,182,212,0.12), transparent 65%)',
    pointerEvents: 'none',
  },

  /* Form container */
  formWrap: {
    width: '100%', maxWidth: 400,
    position: 'relative', zIndex: 2,
    padding: '0 32px',
  },

  /* Large logo at top of form */
  logoWrap: {
    display: 'flex', justifyContent: 'center', marginBottom: 28,
  },
  logoGlass: {
    width: 72, height: 72, borderRadius: 20,
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.14)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 0 40px rgba(37,99,235,0.35), 0 8px 32px rgba(0,0,0,0.25)',
    color: '#fff',
  },

  /* Headings */
  formTitle: {
    fontSize: '1.75rem', fontWeight: 800, color: '#fff',
    letterSpacing: '-0.03em', textAlign: 'center', marginBottom: 6,
  },
  formSubtitle: {
    fontSize: '0.85rem', color: 'rgba(255,255,255,0.45)',
    textAlign: 'center', marginBottom: 32, lineHeight: 1.5,
  },

  /* Error */
  errorBox: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: 'rgba(239,68,68,0.12)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 10, padding: '12px 14px',
    fontSize: '0.82rem', color: '#fca5a5', marginBottom: 20,
  },

  /* Field group */
  fieldLabel: {
    display: 'block', fontSize: '0.8rem', fontWeight: 600,
    color: 'rgba(255,255,255,0.7)', marginBottom: 8,
  },
  fieldWrap: { position: 'relative', marginBottom: 16 },
  fieldIcon: {
    position: 'absolute', left: 14, top: '50%',
    transform: 'translateY(-50%)',
    width: 16, height: 16, color: 'rgba(255,255,255,0.4)',
    pointerEvents: 'none',
  },
  fieldInput: {
    width: '100%', height: 50,
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: '0 16px 0 44px',
    fontSize: '0.9rem', color: '#fff',
    outline: 'none', transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  fieldInputFocus: {
    background: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(99,102,241,0.7)',
    boxShadow: '0 0 0 3px rgba(99,102,241,0.2)',
  },
  fieldInputError: {
    borderColor: 'rgba(239,68,68,0.5)',
    boxShadow: '0 0 0 3px rgba(239,68,68,0.15)',
  },

  /* Password row */
  pwdRow: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  forgotLink: {
    fontSize: '0.78rem', color: '#60a5fa',
    fontWeight: 600, textDecoration: 'none',
    background: 'none', border: 'none', cursor: 'pointer',
    fontFamily: 'inherit',
  },

  /* Submit button */
  submitBtn: {
    width: '100%', height: 54,
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e40af 100%)',
    border: 'none', borderRadius: 12, cursor: 'pointer',
    fontSize: '0.95rem', fontWeight: 700, color: '#fff',
    letterSpacing: '0.01em',
    boxShadow: '0 4px 24px rgba(37,99,235,0.45), 0 2px 8px rgba(0,0,0,0.2)',
    transition: 'all 0.2s ease',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: 8,
    fontFamily: 'inherit',
  },

  /* Divider */
  divider: {
    display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 20px',
  },
  dividerLine: {
    flex: 1, height: 1, background: 'rgba(255,255,255,0.1)',
  },
  dividerText: {
    fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)',
    whiteSpace: 'nowrap', fontWeight: 500,
  },

  /* Footer */
  footer: {
    marginTop: 0, textAlign: 'center',
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.22)',
    lineHeight: 1.6,
  },

  /* Spinner */
  spinner: {
    width: 20, height: 20,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
};

export default function Login() {
  /* ── All original logic preserved exactly ── */
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [emailFocus, setEmailFocus]   = useState(false);
  const [pwdFocus, setPwdFocus]       = useState(false);
  const [btnHover, setBtnHover]       = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
      const res = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed. Please check your credentials.');
      login(data.token, data.user);
      if (data.user.role === 'ADMIN') navigate('/users');
      else if (data.user.role === 'EXECUTIVE') navigate('/executive');
      else navigate('/jobs');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.layout}>

      {/* ════════════════════════════════════════
          LEFT PANEL — Branding
      ════════════════════════════════════════ */}
      <div style={S.left}>
        <div style={S.leftGlow1} />
        <div style={S.leftGlow2} />
        <div style={S.leftGrid} />

        {/* Brand mark */}
        <div style={S.brand}>
          <div style={{ ...S.brandIcon, width: 42, height: 42 }}>
            <span style={{ width: 22, height: 22, display: 'flex' }}><IconLayers /></span>
          </div>
          <div>
            <div style={S.brandName}>3DPrint Cloud</div>
            <div style={S.brandTag}>Additive Manufacturing Platform</div>
          </div>
        </div>

        {/* Hero heading */}
        <h1 style={S.heroH1}>
          The future of{' '}
          <span style={S.heroHighlight}>additive manufacturing</span>{' '}
          is here.
        </h1>

        {/* Description */}
        <p style={S.heroP}>
          Orchestrate global 3D printing operations, monitor real-time telemetry,
          manage printer fleets, and drive enterprise-scale production—all in one unified platform.
        </p>

        {/* Stats */}
        <div style={S.statsRow}>
          {[
            { value: '150+',  label: 'Facilities' },
            { value: '2.4K',  label: 'Printers'   },
            { value: '98.2%', label: 'Uptime SLA'  },
          ].map(s => (
            <div key={s.label}>
              <div style={S.statValue}>{s.value}</div>
              <div style={S.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════
          RIGHT PANEL — Login Form
      ════════════════════════════════════════ */}
      <div style={S.right}>
        <div style={S.rightGrid} />
        <div style={S.rightGlow} />
        <div style={S.rightGlow2} />

        <div style={S.formWrap}>

          {/* Glassmorphism logo */}
          <div style={S.logoWrap}>
            <div style={S.logoGlass}>
              <span style={{ width: 36, height: 36, display: 'flex', color: '#fff' }}>
                <IconLayers />
              </span>
            </div>
          </div>

          {/* Headings */}
          <h1 style={S.formTitle}>Welcome back</h1>
          <p style={S.formSubtitle}>Sign in to your workspace to continue</p>

          {/* Error */}
          {error && (
            <div style={S.errorBox}>
              <span style={{ width: 16, height: 16, flexShrink: 0, marginTop: 1 }}><IconAlert /></span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off">

            {/* Email */}
            <div>
              <label style={S.fieldLabel}>Email address</label>
              <div style={S.fieldWrap}>
                <span style={S.fieldIcon}><IconMail /></span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setEmailFocus(true)}
                  onBlur={() => setEmailFocus(false)}
                  placeholder="you@company.com"
                  autoFocus
                  style={{
                    ...S.fieldInput,
                    ...(emailFocus ? S.fieldInputFocus : {}),
                    ...(error ? S.fieldInputError : {}),
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div style={S.pwdRow}>
                <label style={{ ...S.fieldLabel, marginBottom: 0 }}>Password</label>
                <button type="button" style={S.forgotLink}>Forgot password?</button>
              </div>
              <div style={S.fieldWrap}>
                <span style={S.fieldIcon}><IconLock /></span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setPwdFocus(true)}
                  onBlur={() => setPwdFocus(false)}
                  placeholder="••••••••"
                  style={{
                    ...S.fieldInput,
                    ...(pwdFocus ? S.fieldInputFocus : {}),
                    ...(error ? S.fieldInputError : {}),
                  }}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setBtnHover(true)}
              onMouseLeave={() => setBtnHover(false)}
              style={{
                ...S.submitBtn,
                ...(btnHover && !loading ? {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 32px rgba(37,99,235,0.55), 0 4px 12px rgba(0,0,0,0.25)',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
                } : {}),
                ...(loading ? { opacity: 0.8, cursor: 'not-allowed', transform: 'none' } : {}),
              }}
            >
              {loading ? <div style={S.spinner} /> : 'Sign in to platform'}
            </button>
          </form>

          {/* Divider + Footer */}
          <div style={S.divider}>
            <div style={S.dividerLine} />
            <span style={S.dividerText}>or</span>
            <div style={S.dividerLine} />
          </div>

          <p style={S.footer}>
            Protected by enterprise SSO • © 2026 3DPrint Cloud Inc.
          </p>
        </div>
      </div>

      {/* Spin keyframe */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input:-webkit-autofill,
        input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px rgba(17,38,148,0.95) inset !important;
          -webkit-text-fill-color: #fff !important;
          caret-color: #fff;
        }
      `}</style>
    </div>
  );
}
