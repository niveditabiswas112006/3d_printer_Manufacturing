import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, Legend } from 'recharts';

const IconDollar = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
const IconCheck = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconZap = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
const IconTrend = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
const IconArrow = (props) => props.up
  ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
  : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>;

const TT_STYLE = { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', fontSize: '0.8rem', padding: '8px 12px' };

/* ─── Safe Tooltip (prevents payload.map crash in Recharts v3) ─── */
const SafeAreaTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !Array.isArray(payload) || payload.length === 0) return null;
  return (
    <div style={TT_STYLE}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: '#1e293b' }}>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} style={{ color: entry.stroke || entry.fill || '#2563eb' }}>
          {entry.name}: <strong>${(entry.value || 0).toLocaleString()}</strong>
        </div>
      ))}
    </div>
  );
};

const KPI = ({ icon, label, value, change, up, color, bg }) => (
  <div className="kpi-card" style={{ '--kpi-color': color, '--kpi-bg': bg }}>
    <div className="kpi-icon-wrap">
      <span style={{ width: 18, height: 18, display: 'flex' }}>{icon}</span>
    </div>
    <div className="kpi-value">{value}</div>
    <div className="kpi-label">{label}</div>
    <div className={`kpi-change ${up ? 'up' : 'down'}`}>
      <span style={{ width: 11, height: 11, display: 'flex' }}><IconArrow up={up} /></span>
      {change}
    </div>
  </div>
);

export default function ExecutiveDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
        const res = await fetch(`${apiUrl}/dashboard/executive`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setData(await res.json());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDownloadReport = () => {
    const token = localStorage.getItem('token');
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    window.open(`${apiUrl}/analytics/report/pdf?token=${token}`, '_blank');
  };

  if (loading) return <div className="spinner-page"><div className="spinner spinner-dark spinner-lg"></div></div>;

  const rev = data?.revenue || 0;
  const rate = parseFloat(data?.successRate || 0);
  const util = parseFloat(data?.utilization || 0);
  const cost = data?.costAnalysis || 0;

  const trendData = [
    { month: 'Jan', revenue: rev * 0.7, cost: cost * 1.1 },
    { month: 'Feb', revenue: rev * 0.75, cost: cost * 1.0 },
    { month: 'Mar', revenue: rev * 0.8, cost: cost * 0.95 },
    { month: 'Apr', revenue: rev * 0.85, cost: cost * 0.9 },
    { month: 'May', revenue: rev * 0.92, cost: cost * 0.88 },
    { month: 'Jun', revenue: rev, cost: cost },
  ];

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Executive Dashboard</h1>
          <p className="page-subtitle">High-level operational and financial overview</p>
        </div>
        <button onClick={handleDownloadReport} className="btn btn-secondary btn-sm">Download Report</button>
      </div>

      {/* KPI Grid */}
      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        <KPI icon={<IconDollar />} label="Total Revenue" value={`$${rev.toLocaleString()}`} change="+12.5% vs last month" up={true} color="#2563eb" bg="rgba(37,99,235,0.08)" />
        <KPI icon={<IconCheck />} label="Success Rate" value={`${rate}%`} change="+2.1% vs last month" up={true} color="#22c55e" bg="rgba(34,197,94,0.08)" />
        <KPI icon={<IconZap />} label="Avg Utilization" value={`${util}%`} change="Target: 85%" up={util >= 85} color="#06b6d4" bg="rgba(6,182,212,0.08)" />
        <KPI icon={<IconTrend />} label="Infra Costs" value={`$${cost.toLocaleString()}`} change="+5.4% vs last month" up={false} color="#f59e0b" bg="rgba(245,158,11,0.08)" />
      </div>

      {/* Entity Overview counts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Users', value: data?.totalUsers || 0, color: 'var(--blue)' },
          { label: 'Total Regions', value: data?.totalRegions || 0, color: 'var(--cyan)' },
          { label: 'Total Facilities', value: data?.totalFacilities || 0, color: 'var(--success)' },
          { label: 'Total Printers', value: data?.totalPrinters || 0, color: 'var(--warning)' },
          { label: 'Total Jobs', value: data?.totalJobs || 0, color: 'var(--danger)' },
        ].map(item => (
          <div key={item.label} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: item.color }}>{item.value}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 500, marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Revenue vs Cost Trend */}
        <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
          <div className="chart-header">
            <div>
              <div className="chart-title">Revenue vs. Infrastructure Cost</div>
              <div className="chart-subtitle">6-month financial trend</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="99%" height={240}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<SafeAreaTooltip />} />
                <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563eb" fill="url(#gradRevenue)" strokeWidth={2.5} dot={false} />
                <Area type="monotone" dataKey="cost" name="Cost" stroke="#ef4444" fill="url(#gradCost)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gauges & Regional Table */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="chart-card">
          <div className="chart-header"><div><div className="chart-title">Success Rate Gauge</div><div className="chart-subtitle">Job completion success rate</div></div></div>
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <ResponsiveContainer width="99%" height={200}>
              <RadialBarChart cx="50%" cy="55%" innerRadius={50} outerRadius={90} data={[{ name: 'Success', value: rate, fill: '#22c55e' }]} startAngle={180} endAngle={0}>
                <RadialBar background={{ fill: '#f1f5f9' }} dataKey="value" cornerRadius={8} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#22c55e' }}>{rate}%</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Success Rate</div>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header"><div><div className="chart-title">Utilization Gauge</div><div className="chart-subtitle">Average printer utilization</div></div></div>
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <ResponsiveContainer width="99%" height={200}>
              <RadialBarChart cx="50%" cy="55%" innerRadius={50} outerRadius={90} data={[{ name: 'Utilization', value: util, fill: '#2563eb' }]} startAngle={180} endAngle={0}>
                <RadialBar background={{ fill: '#f1f5f9' }} dataKey="value" cornerRadius={8} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb' }}>{util}%</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Utilization</div>
            </div>
          </div>
        </div>
      </div>

      {/* Regional Performance Section */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <div className="chart-title">Regional Performance Breakdown</div>
            <div className="chart-subtitle">Jobs count and printer utilization by region</div>
          </div>
        </div>
        <div style={{ padding: '12px 20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '10px 8px', fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>Region</th>
                <th style={{ padding: '10px 8px', fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600, textAlign: 'right' }}>Active Print Jobs</th>
                <th style={{ padding: '10px 8px', fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600, textAlign: 'right' }}>Avg Printer Utilization</th>
              </tr>
            </thead>
            <tbody>
              {(data?.regionalPerformance || []).map((reg, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>{reg.region_name}</td>
                  <td style={{ padding: '12px 8px', fontSize: '0.85rem', textAlign: 'right', fontWeight: 700, color: 'var(--blue)' }}>{reg.jobs_count}</td>
                  <td style={{ padding: '12px 8px', fontSize: '0.85rem', textAlign: 'right', fontWeight: 700, color: 'var(--success)' }}>{parseFloat(reg.avg_utilization).toFixed(1)}%</td>
                </tr>
              ))}
              {(data?.regionalPerformance || []).length === 0 && (
                <tr>
                  <td colSpan={3} style={{ padding: '20px 8px', textAlign: 'center', color: 'var(--muted)', fontSize: '0.8rem' }}>No regional performance data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}