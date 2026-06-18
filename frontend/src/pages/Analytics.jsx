import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const IconDownload = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;

const COLORS = ['#2563eb', '#06b6d4', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444'];
const TT_STYLE = { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: '0.8rem', padding: '8px 12px' };

/* ─── Safe Custom Tooltip Components (prevents payload.map crash in Recharts v3) ─── */
const SafeBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !Array.isArray(payload) || payload.length === 0) return null;
  return (
    <div style={TT_STYLE}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: '#1e293b' }}>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} style={{ color: entry.color || entry.fill || '#2563eb' }}>
          {entry.name}: <strong>{entry.value}</strong>
        </div>
      ))}
    </div>
  );
};

const SafePieTooltip = ({ active, payload }) => {
  if (!active || !payload || !Array.isArray(payload) || payload.length === 0) return null;
  const item = payload[0];
  if (!item) return null;
  return (
    <div style={TT_STYLE}>
      <div style={{ fontWeight: 600, color: '#1e293b', textTransform: 'capitalize' }}>
        {item.name || item.dataKey}
      </div>
      <div style={{ color: item.fill || item.color || '#2563eb' }}>
        Value: <strong>{item.value}</strong>
      </div>
    </div>
  );
};

const SafePieCostTooltip = ({ active, payload }) => {
  if (!active || !payload || !Array.isArray(payload) || payload.length === 0) return null;
  const item = payload[0];
  if (!item) return null;
  return (
    <div style={TT_STYLE}>
      <div style={{ fontWeight: 600, color: '#1e293b' }}>{item.name || item.dataKey}</div>
      <div style={{ color: item.fill || item.color || '#22c55e' }}>
        Cost: <strong>${item.value}</strong>
      </div>
    </div>
  );
};

const SafeUtilTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !Array.isArray(payload) || payload.length === 0) return null;
  return (
    <div style={TT_STYLE}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: '#1e293b' }}>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} style={{ color: entry.fill || '#06b6d4' }}>
          {entry.name}: <strong>{entry.value}%</strong>
        </div>
      ))}
    </div>
  );
};

const SafeAreaTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !Array.isArray(payload) || payload.length === 0) return null;
  return (
    <div style={TT_STYLE}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: '#1e293b' }}>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} style={{ color: entry.stroke || '#2563eb' }}>
          {entry.name}: <strong>{entry.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
        const res = await fetch(`${apiUrl}/analytics`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          setData(await res.json());
        } else {
          const d = await res.json();
          setError(d.error || 'Failed to fetch analytics');
        }
      } catch {
        setError('Network error fetching analytics');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleReport = (type) => {
    const token = localStorage.getItem('token');
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    window.open(`${apiUrl}/analytics/report/${type}?token=${token}`, '_blank');
  };

  if (loading) return <div className="spinner-page"><div className="spinner spinner-dark spinner-lg"></div></div>;

  if (error) return (
    <div style={{ padding: 40, textAlign: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: 16 }}>⚠️</div>
      <h2 style={{ fontWeight: 700 }}>Analytics Load Failure</h2>
      <p style={{ color: 'var(--muted)', marginTop: 8 }}>{error}</p>
    </div>
  );

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Analytics & Reports</h1>
          <p className="page-subtitle">Deep-dive insights into your operations</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => handleReport('csv')} className="btn btn-secondary btn-sm">
            <span style={{ width: 13, height: 13, display: 'flex' }}><IconDownload /></span>
            CSV Export
          </button>
          <button onClick={() => handleReport('pdf')} className="btn btn-primary btn-sm">
            <span style={{ width: 13, height: 13, display: 'flex' }}><IconDownload /></span>
            PDF Report
          </button>
        </div>
      </div>

      {/* Row 1: Jobs by Region & Job Status Distribution */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Jobs by Region */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Jobs by Region</div>
              <div className="chart-subtitle">Production distribution across regions</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="99%" height={240}>
              <BarChart data={data?.jobsByRegion || []} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="region_name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<SafeBarTooltip />} cursor={{ fill: 'rgba(37,99,235,0.04)' }} />
                <Bar dataKey="count" name="Total Jobs" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Job Status Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Job Status Distribution</div>
              <div className="chart-subtitle">Breakdown by current status</div>
            </div>
          </div>
          <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
            <div style={{ flex: 1, height: 220 }}>
              <ResponsiveContainer width="99%" height={220}>
                <PieChart>
                  <Pie
                    data={data?.statusDistribution || []}
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={80}
                    dataKey="count" nameKey="status"
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {(data?.statusDistribution || []).map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<SafePieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 130 }}>
              {(data?.statusDistribution || []).map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }}></div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', textTransform: 'capitalize' }}>{item.status.toLowerCase()}</div>
                  <div style={{ marginLeft: 'auto', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)' }}>{item.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Printer Utilization & Infrastructure Cost Breakdown */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Printer Utilization */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Printer Utilization</div>
              <div className="chart-subtitle">Utilization percentages across printer fleet</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="99%" height={240}>
              <BarChart data={data?.printerUtilization || []} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="printer_name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                <Tooltip content={<SafeUtilTooltip />} />
                <Bar dataKey="utilization" name="Utilization" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Cost Breakdown</div>
              <div className="chart-subtitle">Monthly infrastructure costs by category</div>
            </div>
          </div>
          <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
            <div style={{ flex: 1, height: 220 }}>
              <ResponsiveContainer width="99%" height={220}>
                <PieChart>
                  <Pie
                    data={data?.costBreakdown || []}
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={80}
                    dataKey="cost" nameKey="category"
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {(data?.costBreakdown || []).map((_, i) => (
                      <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<SafePieCostTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 130 }}>
              {(data?.costBreakdown || []).map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[(i + 2) % COLORS.length], flexShrink: 0 }}></div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{item.category}</div>
                  <div style={{ marginLeft: 'auto', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)' }}>${item.cost}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Production Trend */}
      <div className="chart-card" style={{ marginBottom: 20 }}>
        <div className="chart-header">
          <div>
            <div className="chart-title">Production Trend</div>
            <div className="chart-subtitle">Print job outputs over time</div>
          </div>
        </div>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="99%" height={240}>
            <AreaChart data={data?.productionTrends || []}>
              <defs>
                <linearGradient id="gradTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<SafeAreaTooltip />} />
              <Area type="monotone" dataKey="count" name="Jobs Initiated" stroke="#2563eb" fill="url(#gradTrend)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}